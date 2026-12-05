import { Body, Controller, Get, Patch, UseGuards } from "@nestjs/common";

import { ServerManagementService, UpdateServerSettingsDto } from "@modules/server/server.service.js";
import { AdminGuard } from "@modules/auth/admin.guard.js";

@Controller({
	path: "/server",
	version: "1",
})
export class ServerManagementHttpController {
	constructor(private readonly serverManagementService: ServerManagementService) {}

	@Get("/health")
	async requestHealthCheck() {
		return this.serverManagementService.runHealthCheck();
	}

	@Get("/info")
	async getInfo() {
		return this.serverManagementService.getInfo();
	}

	@Get("/settings")
	@UseGuards(AdminGuard)
	async getSettings() {
		return this.serverManagementService.getSettings();
	}

	@Patch("/settings")
	@UseGuards(AdminGuard)
	async updateSettings(@Body({schema: UpdateServerSettingsDto}) updateDto: UpdateServerSettingsDto) {
		return this.serverManagementService.updateSettings(updateDto);
	}
}
