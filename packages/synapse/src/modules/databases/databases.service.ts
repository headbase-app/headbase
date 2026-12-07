import { Injectable } from "@nestjs/common";
import postgres from "postgres";
import { DrizzleQueryError, eq, getTableColumns, inArray } from "drizzle-orm";

import { ErrorIdentifiers, UpdateDatabaseDto, DatabaseDto, DatabasesQueryParams } from "@headbase-app/cells";

import { UserContext } from "@common/request-context.js";
import { EventsService } from "@services/events/events.service.js";
import { EventIdentifiers } from "@services/events/events.js";
import { DatabaseService } from "@services/database/database.service.js";
import { databases } from "@services/database/schema/schema.js";
import { SystemError } from "@services/errors/base/system.error.js";
import { ResourceRelationshipError } from "@services/errors/resource/resource-relationship.error.js";
import { PG_FOREIGN_KEY_VIOLATION, PG_UNIQUE_VIOLATION } from "@services/database/database-error-codes.js";
import { ResourceNotFoundError } from "@services/errors/resource/resource-not-found.error.js";
import { isoFormat } from "@services/database/schema/iso-format-date.js";
import {PermissionsService} from "@modules/auth/permissions.service.js";

@Injectable()
export class DatabasesService {
	constructor(
		private readonly databaseService: DatabaseService,
		private readonly eventsService: EventsService,
		private readonly permissionsService: PermissionsService,
	) {}

	private static getContextualError(e: any) {
		if (e instanceof DrizzleQueryError && e.cause instanceof postgres.PostgresError) {
			if (e.cause.code === PG_FOREIGN_KEY_VIOLATION) {
				if (e.cause.constraint_name === "database_owner") {
					return new ResourceRelationshipError({
						identifier: ErrorIdentifiers.USER_NOT_FOUND,
						userMessage: "Attempted to add a database with owner that doesn't exist.",
					});
				}
			}
			if (e.cause.code === PG_UNIQUE_VIOLATION) {
				if (e.cause.constraint_name === "database_name_unique") {
					return new ResourceRelationshipError({
						identifier: ErrorIdentifiers.RESOURCE_NOT_UNIQUE,
						userMessage: "Database owner already has database with the given name.",
					});
				} else if (e.cause.constraint_name === "databases_pk") {
					return new ResourceRelationshipError({
						identifier: ErrorIdentifiers.RESOURCE_NOT_UNIQUE,
						userMessage: "Database with given id already exists.",
					});
				}
			}
		}

		return new SystemError({
			message: "Unexpected error while executing database query",
			cause: e,
		});
	}

	async get(userContext: UserContext, databaseId: string) {
		const db = this.databaseService.getDatabase();

		let result: DatabaseDto[];
		try {
			result = await db
				.select({
					...getTableColumns(databases),
					createdAt: isoFormat(databases.createdAt),
					updatedAt: isoFormat(databases.updatedAt),
				})
				.from(databases)
				.where(eq(databases.id, databaseId));
		} catch (e) {
			throw DatabasesService.getContextualError(e);
		}
		if (!result[0]) {
			throw new ResourceNotFoundError({
				identifier: ErrorIdentifiers.RESOURCE_NOT_FOUND,
				userMessage: "The requested database could not be found.",
			});
		}

		await this.permissionsService.guardOwnership({
			userContext,
			ownerId: result[0].ownerId,
			allowAdminBypass: true,
		});

		return result[0];
	}

	/**
	 * Add a database which was created on a local device to the server.
	 * Databases are created on a local device before being pushed to the server, so there is no separate "CreateDatabaseDto" here.
	 *
	 * // todo: use separate verbs like "push" and "sync" rather than "create" and "update" to distinguish resources managed by the server vs local devices?
	 */
	async create(userContext: UserContext, DatabaseDto: DatabaseDto): Promise<DatabaseDto> {
		await this.permissionsService.guardOwnership({
			userContext,
			ownerId: DatabaseDto.ownerId,
			allowAdminBypass: true,
		});

		const db = this.databaseService.getDatabase();

		let result: DatabaseDto[];
		try {
			result = await db
				.insert(databases)
				.values(DatabaseDto)
				.returning({
					...getTableColumns(databases),
					createdAt: isoFormat(databases.createdAt),
					updatedAt: isoFormat(databases.updatedAt),
				});
		} catch (e) {
			throw DatabasesService.getContextualError(e);
		}
		if (!result[0]) {
			throw new SystemError({ identifier: ErrorIdentifiers.SYSTEM_UNEXPECTED, message: "Returning database after creation failed" });
		}

		this.eventsService.dispatch({
			type: EventIdentifiers.DATABASE_CREATE,
			detail: {
				sessionId: userContext.sessionId,
				database: result[0],
			},
		});

		return result[0];
	}

	async update(userContext: UserContext, databaseId: string, updateDatabaseDto: UpdateDatabaseDto): Promise<DatabaseDto> {
		// Fetching database checks ownership permissions.
		await this.get(userContext, databaseId);

		const db = this.databaseService.getDatabase();

		let result: DatabaseDto[];
		try {
			result = await db
				.update(databases)
				.set(updateDatabaseDto)
				.where(eq(databases.id, databaseId))
				.returning({
					...getTableColumns(databases),
					createdAt: isoFormat(databases.createdAt),
					updatedAt: isoFormat(databases.updatedAt),
				});
		} catch (e) {
			throw DatabasesService.getContextualError(e);
		}
		if (!result[0]) {
			throw new SystemError({ identifier: ErrorIdentifiers.SYSTEM_UNEXPECTED, message: "Returning database after update failed" });
		}

		this.eventsService.dispatch({
			type: EventIdentifiers.DATABASE_UPDATE,
			detail: {
				sessionId: userContext.sessionId,
				database: result[0],
			},
		});

		return result[0];
	}

	async delete(userContext: UserContext, databaseId: string): Promise<void> {
		// Fetching database checks ownership permissions.
		const database = await this.get(userContext, databaseId);

		const db = this.databaseService.getDatabase();
		await db.delete(databases).where(eq(databases.id, databaseId));

		this.eventsService.dispatch({
			type: EventIdentifiers.DATABASE_DELETE,
			detail: {
				sessionId: userContext.sessionId,
				databaseId: databaseId,
				ownerId: database.ownerId,
			},
		});
	}

	async query(userContext: UserContext, query: DatabasesQueryParams) {
		const ownerIds = query.ownerIds || [userContext.id];

		for (const ownerId of ownerIds) {
			await this.permissionsService.guardOwnership({
				userContext,
				ownerId: ownerId,
				allowAdminBypass: true,
			});
		}

		const db = this.databaseService.getDatabase();

		return db
			.select({
				...getTableColumns(databases),
				createdAt: isoFormat(databases.createdAt),
				updatedAt: isoFormat(databases.updatedAt),
			})
			.from(databases)
			.where(inArray(databases.ownerId, ownerIds))
			.orderBy(databases.updatedAt);
	}
}
