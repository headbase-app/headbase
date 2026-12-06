import { z } from "zod";
import { Injectable } from "@nestjs/common";

import { ServerInfoDto } from "@headbase-app/cells";

import { DatabaseService } from "@services/database/database.service.js";
import { UserContext } from "@common/request-context.js";
import { SystemError } from "@services/errors/base/system.error.js";
import { settings } from "@services/database/schema/schema.js";
import {PermissionsService} from "@modules/auth/permissions.service.js";

export type HealthStatus = "ok" | "degraded" | "error";

// todo: should be in contracts package?
export interface HealthCheckResult {
	status: HealthStatus;
	services: {
		database: HealthStatus;
	};
}

export const ServerSettingsDto = z
	.object({
		registrationEnabled: z.boolean(),
		createdAt: z.string().datetime(),
	})
	.strict();
export type ServerSettingsDto = z.infer<typeof ServerSettingsDto>;

export const UpdateServerSettingsDto = ServerSettingsDto.omit({ createdAt: true });
export type UpdateServerSettingsDto = z.infer<typeof UpdateServerSettingsDto>;

@Injectable()
export class ServerManagementService {
	constructor(
		private readonly databaseService: DatabaseService,
		private readonly permissionsService: PermissionsService,
	) {}

	async runHealthCheck(): Promise<HealthCheckResult> {
		const databaseStatus = await this.databaseService.healthCheck();
		const allStatuses = [databaseStatus];

		let overallStatus: HealthStatus;
		if (allStatuses.includes("error")) {
			overallStatus = "error";
		} else if (allStatuses.includes("degraded")) {
			overallStatus = "degraded";
		} else {
			overallStatus = "ok";
		}

		return {
			status: overallStatus,
			services: {
				database: databaseStatus
			},
		};
	}

	async getInfo(): Promise<ServerInfoDto> {
		const settings = await this._UNSAFE_getSettings();

		return {
			version: "v1",
			registrationEnabled: settings.registrationEnabled,
			limits: {
				// todo: review if/how to implement these size limits.
				usersMaxDatabases: 10
			},
		};
	}

	async _UNSAFE_getSettings(): Promise<ServerSettingsDto> {
		const db = this.databaseService.getDatabase();

		let result: ServerSettingsDto[] = [];
		try {
			result = await db.select().from(settings).orderBy(settings?.createdAt).limit(1);
		} catch (e: any) {
			throw ServerManagementService.getContextualError(e);
		}
		if (result[0]) {
			return result[0];
		}

		return this._UNSAFE_updateSettings({ registrationEnabled: false });
	}

	async _UNSAFE_updateSettings(updateDto: UpdateServerSettingsDto): Promise<ServerSettingsDto> {
		const db = this.databaseService.getDatabase();

		let result: ServerSettingsDto[] = [];
		try {
			result = await db.insert(settings).values(updateDto).returning();
		} catch (e: any) {
			throw ServerManagementService.getContextualError(e);
		}
		if (!result[0]) {
			throw new SystemError({ message: "Unexpected error returning settings after update" });
		}

		return result[0];
	}

	async getSettings(userContext: UserContext): Promise<ServerSettingsDto> {
		await this.permissionsService.guardAdminAction(userContext);

		return this._UNSAFE_getSettings();
	}

	async updateSettings(userContext: UserContext, updateDto: UpdateServerSettingsDto): Promise<ServerSettingsDto> {
		await this.permissionsService.guardAdminAction(userContext);

		return this._UNSAFE_updateSettings(updateDto);
	}

	private static getContextualError(e: any) {
		return new SystemError({
			message: "Unexpected error while creating server settings",
			cause: e,
		});
	}
}
