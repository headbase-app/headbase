import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";

import { UpdateVaultDto, VaultsURLParams, VaultDto, ObjectDto } from "@headbase-app/contracts";

import { VaultsService } from "@modules/vaults/vaults.service.js";
import { AdminGuard } from "@modules/auth/admin.guard.js";
import { ObjectsService } from "@modules/objects/objects.service.js";

@Controller({
	path: "/vaults",
	version: "1",
})
@UseGuards(AdminGuard)
export class VaultsHttpController {
	constructor(
		private vaultsService: VaultsService,
		private objectsService: ObjectsService,
	) {}

	@Post()
	async createVault(@Body({schema: VaultDto}) vaultDto: VaultDto) {
		return this.vaultsService.create(vaultDto);
	}

	@Get(":vaultId")
	async getVault(@Param({schema: VaultsURLParams}) params: VaultsURLParams) {
		return this.vaultsService.get(params.vaultId);
	}

	@Get()
	async queryVaults() {
		return this.vaultsService.query();
	}

	@Patch(":vaultId")
	async updateVault(@Param({schema: VaultsURLParams}) params: VaultsURLParams, @Body({schema: UpdateVaultDto}) updateVaultDto: UpdateVaultDto) {
		return this.vaultsService.update(params.vaultId, updateVaultDto);
	}

	@Delete(":vaultId")
	async deleteVault(@Param({schema: VaultsURLParams}) params: VaultsURLParams) {
		return this.vaultsService.delete(params.vaultId);
	}

	@Post(":vaultId/objects")
	async createObject(@Param({schema: VaultsURLParams}) params: VaultsURLParams, @Body({schema: ObjectDto}) objectDto: ObjectDto) {
		return this.objectsService.create(params.vaultId, objectDto);
	}

	@Get(":vaultId/objects")
	async getObjectsSnapshot(@Param({schema: VaultsURLParams}) params: VaultsURLParams) {
		return this.objectsService.snapshot(params.vaultId);
	}
}
