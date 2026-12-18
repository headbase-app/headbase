import { Injectable } from "@nestjs/common";
import { DrizzleQueryError, eq, getTableColumns } from "drizzle-orm";
import postgres from "postgres";
import { Cron } from "@nestjs/schedule";

import {DocumentDto, DocumentWithDatabaseDto, ErrorIdentifiers} from "@headbase-app/cells";

import { PG_FOREIGN_KEY_VIOLATION, PG_UNIQUE_VIOLATION } from "@services/database/database-error-codes.js";
import { ResourceRelationshipError } from "@services/errors/resource/resource-relationship.error.js";
import { SystemError } from "@services/errors/base/system.error.js";
import { DatabaseService } from "@services/database/database.service.js";
import { EventsService } from "@services/events/events.service.js";
import {databases, documents} from "@services/database/schema/schema.js";
import { isoFormat } from "@services/database/schema/iso-format-date.js";
import { ResourceNotFoundError } from "@services/errors/resource/resource-not-found.error.js";
import { EventIdentifiers } from "@services/events/events.js";
import {UserContext} from "@common/request-context.js";
import {DatabasesService} from "@modules/databases/databases.service.js";
import {DocumentWithOwnership} from "@modules/documents/documents.dtos.js";
import {PermissionsService} from "@modules/auth/permissions.service.js";

@Injectable()
export class DocumentsService {
	constructor(
		private readonly databaseService: DatabaseService,
		private readonly eventsService: EventsService,
		private readonly databasesService: DatabasesService,
		private readonly permissionsService: PermissionsService,
	) {}

	private static getContextualError(e: any) {
		if (e instanceof DrizzleQueryError && e.cause instanceof postgres.PostgresError) {
			if (e.cause.code === PG_FOREIGN_KEY_VIOLATION) {
				if (e.cause.constraint_name === "document_database") {
					return new ResourceRelationshipError({
						identifier: ErrorIdentifiers.RESOURCE_NOT_FOUND,
						userMessage: "Attempted to add document to database that doesn't exist.",
					});
				}
			}
			if (e.cause.code === PG_UNIQUE_VIOLATION) {
				if (e.cause.constraint_name === "documents_pk") {
					return new ResourceRelationshipError({
						identifier: ErrorIdentifiers.RESOURCE_NOT_UNIQUE,
						userMessage: "Document with given vid already exists.",
					});
				}
			}
		}

		return new SystemError({
			message: "Unexpected error while executing document query",
			cause: e,
		});
	}

	convertDocumentWithOwnership(documentWithOwnership: DocumentWithOwnership): DocumentDto {
		const {
			databaseId: _databaseId,
			ownerId: _ownerId,
			...documentDto
		} = documentWithOwnership;

		return documentDto;
	}

	/**
	 * Fetch a given document with the databaseId and ownerId for use cases such as authorization checks.
	 * @param vid
	 */
	async _UNSAFE_getWithOwnership(vid: string) {
		const db = this.databaseService.getDatabase();

		let result: DocumentWithOwnership[];
		try {
			result = (await db
				.select({
					...getTableColumns(documents),
					createdAt: isoFormat(documents.createdAt),
					updatedAt: isoFormat(documents.updatedAt),
					databaseId: databases.id,
					ownerId: databases.ownerId
				})
				.from(documents)
				.innerJoin(databases, eq(documents.databaseId, databases.id))
				.where(eq(documents.vid, vid))) as unknown as DocumentWithOwnership[];
		} catch (e) {
			throw DocumentsService.getContextualError(e);
		}
		if (!result[0]) {
			throw new ResourceNotFoundError({
				identifier: ErrorIdentifiers.RESOURCE_NOT_FOUND,
				userMessage: "The requested document could not be found.",
			});
		}

		return result[0]
	}

	async get(userContext: UserContext, vid: string): Promise<DocumentDto> {
		const documentWithOwnership = await this._UNSAFE_getWithOwnership(vid);

		await this.permissionsService.guardOwnership({
			userContext,
			ownerId: documentWithOwnership.ownerId
		})

		return this.convertDocumentWithOwnership(documentWithOwnership);
	}

	async create(userContext: UserContext, documentWithDatabaseDto: DocumentWithDatabaseDto) {
		const db = this.databaseService.getDatabase();

		// Fetching database to validate access permissions
		await this.databasesService.get(userContext, documentWithDatabaseDto.databaseId);

		try {
			await db.insert(documents).values(documentWithDatabaseDto);
		} catch (e) {
			throw DocumentsService.getContextualError(e);
		}

		const { databaseId: _databaseId, ...documentDto } = documentWithDatabaseDto
		this.eventsService.dispatch({
			type: EventIdentifiers.DOCUMENT_CREATE,
			detail: {
				sessionId: userContext.sessionId,
				databaseId: documentWithDatabaseDto.databaseId,
				document: documentDto,
			},
		});
	}

	async delete(userContext: UserContext, vid: string) {
		// Check the document exists and check ownership.
		const documentWithOwnership = await this._UNSAFE_getWithOwnership(vid);
		await this.permissionsService.guardOwnership({
			userContext,
			ownerId: documentWithOwnership.ownerId
		})

		const db = this.databaseService.getDatabase();
		try {
			await db.update(documents).set({ deleted: true }).where(eq(documents.vid, vid));
		} catch (e) {
			throw DocumentsService.getContextualError(e);
		}

		const { databaseId, ownerId: _ownerId, ...documentDto } = documentWithOwnership
		this.eventsService.dispatch({
			type: EventIdentifiers.DOCUMENT_DELETE,
			detail: {
				sessionId: userContext.sessionId,
				databaseId,
				document: documentDto,
			},
		});
	}

	async purge(userContext: UserContext, vid: string) {
		// Check the document exists and check ownership.
		const documentWithOwnership = await this._UNSAFE_getWithOwnership(vid);
		await this.permissionsService.guardOwnership({
			userContext,
			ownerId: documentWithOwnership.ownerId
		})

		const db = this.databaseService.getDatabase();
		try {
			await db.delete(documents).where(eq(documents.vid, vid));
		} catch (e) {
			throw DocumentsService.getContextualError(e);
		}

		const { databaseId, ownerId: _ownerId, ...documentDto } = documentWithOwnership
		this.eventsService.dispatch({
			type: EventIdentifiers.DOCUMENT_DELETE,
			detail: {
				sessionId: userContext.sessionId,
				databaseId,
				document: documentDto,
			},
		});
	}

	// async snapshot(databaseId: string) {
	// 	const db = this.databaseService.getDatabase();
	//
	// 	const results = await db
	// 		.select({
	// 			vid: documents.vid,
	// 			deletedAt: isoFormat(documents.deletedAt),
	// 		})
	// 		.from(documents)
	// 		.where(eq(documents.databaseId, databaseId))
	// 		.orderBy(documents.updatedAt);
	//
	// 	return Document.fromEntries(results.map((result) => [result.vid, !!result.deletedAt]));
	// }

	// todo: dynamically schedule via SchedulerRegistry so can be adjusted via ConfigService?
	@Cron("@daily")
	async purgeDeletedDocuments() {}
}
