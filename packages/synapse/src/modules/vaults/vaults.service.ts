import { Injectable } from "@nestjs/common";
import postgres from "postgres";
import { DrizzleQueryError, eq, getTableColumns } from "drizzle-orm";
import { ErrorIdentifiers, UpdateVaultDto, VaultDto } from "@headbase-app/contracts";

import { EventsService } from "@services/events/events.service.js";
import { EventIdentifiers } from "@services/events/events.js";
import { DatabaseService } from "@services/database/database.service.js";
import { vaults } from "@services/database/schema/schema.js";
import { SystemError } from "@services/errors/base/system.error.js";
import { ResourceRelationshipError } from "@services/errors/resource/resource-relationship.error.js";
import { PG_UNIQUE_VIOLATION } from "@services/database/database-error-codes.js";
import { ResourceNotFoundError } from "@services/errors/resource/resource-not-found.error.js";
import { isoFormat } from "@services/database/schema/iso-format-date.js";

@Injectable()
export class VaultsService {
	constructor(
		private readonly databaseService: DatabaseService,
		private readonly eventsService: EventsService,
	) {}

	private static getContextualError(e: any) {
		if (e instanceof DrizzleQueryError && e.cause instanceof postgres.PostgresError) {
			if (e.cause.code === PG_UNIQUE_VIOLATION) {
				if (e.cause.constraint_name === "vaults_pk") {
					return new ResourceRelationshipError({
						identifier: ErrorIdentifiers.RESOURCE_NOT_UNIQUE,
						userMessage: "Vault with given id already exists.",
					});
				}
			}
		}

		return new SystemError({
			message: "Unexpected error while executing vault query",
			cause: e,
		});
	}

	async get(vaultId: string) {
		const db = this.databaseService.getDatabase();

		let result: VaultDto[];
		try {
			result = await db
				.select({
					...getTableColumns(vaults),
					createdAt: isoFormat(vaults.createdAt),
					updatedAt: isoFormat(vaults.updatedAt),
				})
				.from(vaults)
				.where(eq(vaults.id, vaultId));
		} catch (e) {
			throw VaultsService.getContextualError(e);
		}
		if (!result[0]) {
			throw new ResourceNotFoundError({
				identifier: ErrorIdentifiers.VAULT_NOT_FOUND,
				userMessage: "The requested vault could not be found.",
			});
		}

		return result[0];
	}

	/**
	 * Add a vault which was created on a local device to the server.
	 * Vaults are created on a local device before being pushed to the server, so there is no separate "CreateVaultDto" here.
	 *
	 * // todo: use separate verbs like "push" and "sync" rather than "create" and "update" to distinguish resources managed by the server vs local devices?
	 */
	async create(vaultDto: VaultDto): Promise<VaultDto> {
		const db = this.databaseService.getDatabase();

		let result: VaultDto[];
		try {
			result = await db
				.insert(vaults)
				.values(vaultDto)
				.returning({
					...getTableColumns(vaults),
					createdAt: isoFormat(vaults.createdAt),
					updatedAt: isoFormat(vaults.updatedAt),
				});
		} catch (e) {
			throw VaultsService.getContextualError(e);
		}
		if (!result[0]) {
			throw new SystemError({ identifier: ErrorIdentifiers.SYSTEM_UNEXPECTED, message: "Returning vault after creation failed" });
		}

		this.eventsService.dispatch({
			type: EventIdentifiers.VAULT_CREATE,
			detail: {
				vault: result[0],
			},
		});

		return result[0];
	}

	async update(vaultId: string, updateVaultDto: UpdateVaultDto): Promise<VaultDto> {
		// Fetching vault checks ownership permissions.
		await this.get(vaultId);

		const db = this.databaseService.getDatabase();

		let result: VaultDto[];
		try {
			result = await db
				.update(vaults)
				.set(updateVaultDto)
				.where(eq(vaults.id, vaultId))
				.returning({
					...getTableColumns(vaults),
					createdAt: isoFormat(vaults.createdAt),
					updatedAt: isoFormat(vaults.updatedAt),
				});
		} catch (e) {
			throw VaultsService.getContextualError(e);
		}
		if (!result[0]) {
			throw new SystemError({ identifier: ErrorIdentifiers.SYSTEM_UNEXPECTED, message: "Returning vault after update failed" });
		}

		this.eventsService.dispatch({
			type: EventIdentifiers.VAULT_UPDATE,
			detail: {
				vault: result[0],
			},
		});

		return result[0];
	}

	async delete(vaultId: string): Promise<void> {
		// Fetching vault checks ownership permissions.
		const currentVault = await this.get(vaultId);

		const db = this.databaseService.getDatabase();
		await db.delete(vaults).where(eq(vaults.id, vaultId));

		this.eventsService.dispatch({
			type: EventIdentifiers.VAULT_DELETE,
			detail: {
				vault: currentVault,
			},
		});
	}

	async query() {
		const db = this.databaseService.getDatabase();
		return db
			.select({
				...getTableColumns(vaults),
				createdAt: isoFormat(vaults.createdAt),
				updatedAt: isoFormat(vaults.updatedAt),
			})
			.from(vaults)
			.orderBy(vaults.updatedAt);
	}
}
