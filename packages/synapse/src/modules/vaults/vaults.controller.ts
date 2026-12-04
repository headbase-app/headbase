import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";

import { UpdateVaultDto, VaultsURLParams, VaultDto, ObjectDto } from "@headbase-app/contracts";
import { VaultsService } from "@modules/vaults/vaults.service";
import { ZodValidationPipe } from "@common/zod-validator.pipe";
import { AdminGuard } from "@modules/auth/admin.guard";
import { ObjectsService } from "@modules/objects/objects.service";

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
	async createVault(@Body(new ZodValidationPipe(VaultDto)) vaultDto: VaultDto) {
		return this.vaultsService.create(vaultDto);
	}

	@Get(":vaultId")
	async getVault(@Param(new ZodValidationPipe(VaultsURLParams)) params: VaultsURLParams) {
		return this.vaultsService.get(params.vaultId);
	}

	@Get()
	async queryVaults() {
		return this.vaultsService.query();
	}

	@Patch(":vaultId")
	async updateVault(@Param(new ZodValidationPipe(VaultsURLParams)) params: VaultsURLParams, @Body(new ZodValidationPipe(UpdateVaultDto)) updateVaultDto: UpdateVaultDto) {
		return this.vaultsService.update(params.vaultId, updateVaultDto);
	}

	@Delete(":vaultId")
	async deleteVault(@Param(new ZodValidationPipe(VaultsURLParams)) params: VaultsURLParams) {
		return this.vaultsService.delete(params.vaultId);
	}

	@Post(":vaultId/objects")
	async createObject(@Param(new ZodValidationPipe(VaultsURLParams)) params: VaultsURLParams, @Body(new ZodValidationPipe(ObjectDto)) objectDto: ObjectDto) {
		return this.objectsService.create(params.vaultId, objectDto);
	}

	@Get(":vaultId/objects")
	async getObjectsSnapshot(@Param(new ZodValidationPipe(VaultsURLParams)) params: VaultsURLParams) {
		return this.objectsService.snapshot(params.vaultId);
	}
}
