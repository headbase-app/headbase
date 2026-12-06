import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";

import { UpdateVaultDto, VaultsURLParams, VaultsQueryParams, VaultDto } from "@headbase-app/cells";

import { VaultsService } from "@modules/vaults/vaults.service.js";
import { AuthenticationGuard } from "@modules/auth/auth.guard.js";
import { RequestContext } from "@common/request-context.js";

@Controller({
	path: "/vaults",
	version: "1",
})
@UseGuards(AuthenticationGuard)
export class VaultsHttpController {
	constructor(private vaultsService: VaultsService) {}

	@Post()
	async createVault(@RequestContext() requestContext: RequestContext, @Body({schema: VaultDto}) vaultDto: VaultDto) {
		return this.vaultsService.create(requestContext.user, vaultDto);
	}

	@Get(":vaultId")
	async getVault(@RequestContext() requestContext: RequestContext, @Param({schema: VaultsURLParams}) params: VaultsURLParams) {
		return this.vaultsService.get(requestContext.user, params.vaultId);
	}

	@Get()
	async queryVaults(@RequestContext() requestContext: RequestContext, @Query({schema: VaultsQueryParams}) query: VaultsQueryParams) {
		return this.vaultsService.query(requestContext.user, query);
	}

	@Patch(":vaultId")
	async updateVault(
		@RequestContext() requestContext: RequestContext,
		@Param({schema: VaultsURLParams}) params: VaultsURLParams,
		@Body({schema: UpdateVaultDto}) updateVaultDto: UpdateVaultDto,
	) {
		return this.vaultsService.update(requestContext.user, params.vaultId, updateVaultDto);
	}

	@Delete(":vaultId")
	async deleteVault(@RequestContext() requestContext: RequestContext, @Param({schema: VaultsURLParams}) params: VaultsURLParams) {
		return this.vaultsService.delete(requestContext.user, params.vaultId);
	}
}
