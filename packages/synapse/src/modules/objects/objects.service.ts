import { Injectable } from "@nestjs/common";
import { DrizzleQueryError, eq, getTableColumns } from "drizzle-orm";
import postgres from "postgres";
import { Cron } from "@nestjs/schedule";

import { ObjectDto, ErrorIdentifiers } from "@headbase-app/contracts";

import { PG_FOREIGN_KEY_VIOLATION, PG_UNIQUE_VIOLATION } from "@services/database/database-error-codes.js";
import { ResourceRelationshipError } from "@services/errors/resource/resource-relationship.error.js";
import { SystemError } from "@services/errors/base/system.error.js";
import { DatabaseService } from "@services/database/database.service.js";
import { EventsService } from "@services/events/events.service.js";
import { objects } from "@services/database/schema/schema.js";
import { isoFormat } from "@services/database/schema/iso-format-date.js";
import { ResourceNotFoundError } from "@services/errors/resource/resource-not-found.error.js";
import { VaultsService } from "@modules/vaults/vaults.service.js";
import { EventIdentifiers } from "@services/events/events.js";
import { ObjectWithVaultDto } from "@modules/objects/object-with-vault.js";

@Injectable()
export class ObjectsService {
	constructor(
		private readonly databaseService: DatabaseService,
		private readonly eventsService: EventsService,
		private readonly vaultsService: VaultsService,
	) {}

	private static getContextualError(e: any) {
		if (e instanceof DrizzleQueryError && e.cause instanceof postgres.PostgresError) {
			if (e.cause.code === PG_FOREIGN_KEY_VIOLATION) {
				if (e.cause.constraint_name === "objects_vault") {
					return new ResourceRelationshipError({
						identifier: ErrorIdentifiers.VAULT_NOT_FOUND,
						userMessage: "Attempted to add object to vault that doesn't exist.",
					});
				}
			}
			if (e.cause.code === PG_UNIQUE_VIOLATION) {
				if (e.cause.constraint_name === "objects_pk") {
					return new ResourceRelationshipError({
						identifier: ErrorIdentifiers.RESOURCE_NOT_UNIQUE,
						userMessage: "Object with given versionId already exists.",
					});
				}
			}
		}

		return new SystemError({
			message: "Unexpected error while executing object query",
			cause: e,
		});
	}

	convertObjectWithVault(objectWithVaultDto: ObjectWithVaultDto): ObjectDto {
		const { vaultId: _vaultId, ...objectDto } = objectWithVaultDto;
		return objectDto;
	}

	async get(versionId: string): Promise<ObjectDto> {
		const db = this.databaseService.getDatabase();

		let result: ObjectWithVaultDto[];
		try {
			result = (await db
				.select({
					...getTableColumns(objects),
					createdAt: isoFormat(objects.createdAt),
					updatedAt: isoFormat(objects.updatedAt),
					deletedAt: isoFormat(objects.deletedAt),
				})
				.from(objects)
				.where(eq(objects.versionId, versionId))) as unknown as ObjectWithVaultDto[];
		} catch (e) {
			throw ObjectsService.getContextualError(e);
		}
		if (!result[0]) {
			throw new ResourceNotFoundError({
				identifier: ErrorIdentifiers.RESOURCE_NOT_FOUND,
				userMessage: "The requested object could not be found.",
			});
		}

		return this.convertObjectWithVault(result[0]);
	}

	async create(vaultId: string, objectDto: ObjectDto) {
		const db = this.databaseService.getDatabase();

		try {
			await db.insert(objects).values({
				...objectDto,
				vaultId,
			});
		} catch (e) {
			throw ObjectsService.getContextualError(e);
		}

		this.eventsService.dispatch({
			type: EventIdentifiers.OBJECTS_CREATE,
			detail: {
				object: objectDto,
			},
		});
	}

	// todo: server delete would be PUT to replace object with version with deletedAt/deletedBy.
	async delete(versionId: string) {
		// Fetch to check object exists.
		const existingObject = await this.get(versionId);

		const db = this.databaseService.getDatabase();
		try {
			const timestamp = new Date().toISOString();
			await db.update(objects).set({ deletedAt: timestamp, deletedBy: "server" });
		} catch (e) {
			throw ObjectsService.getContextualError(e);
		}

		this.eventsService.dispatch({
			type: EventIdentifiers.OBJECTS_DELETE,
			detail: {
				object: existingObject,
			},
		});
	}

	async snapshot(vaultId: string) {
		const db = this.databaseService.getDatabase();

		const results = await db
			.select({
				versionId: objects.versionId,
				deletedAt: isoFormat(objects.deletedAt),
			})
			.from(objects)
			.where(eq(objects.vaultId, vaultId))
			.orderBy(objects.updatedAt);

		return Object.fromEntries(results.map((result) => [result.versionId, !!result.deletedAt]));
	}

	// todo: dynamically schedule via SchedulerRegistry so can be adjusted via ConfigService?
	@Cron("@daily")
	async purgeDeletedObjects() {}
}
