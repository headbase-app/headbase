import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";

import { UpdateDatabaseDto, DatabasesURLParams, DatabasesQueryParams, DatabaseDto } from "@headbase-app/cells";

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
	async createVault(@RequestContext() requestContext: RequestContext, @Body({schema: DatabaseDto}) DatabaseDto: DatabaseDto) {
		return this.vaultsService.create(requestContext.user, DatabaseDto);
	}

	@Get(":databaseId")
	async getVault(@RequestContext() requestContext: RequestContext, @Param({schema: DatabasesURLParams}) params: DatabasesURLParams) {
		return this.vaultsService.get(requestContext.user, params.databaseId);
	}

	@Get()
	async queryVaults(@RequestContext() requestContext: RequestContext, @Query({schema: DatabasesQueryParams}) query: DatabasesQueryParams) {
		return this.vaultsService.query(requestContext.user, query);
	}

	@Patch(":databaseId")
	async updateVault(
		@RequestContext() requestContext: RequestContext,
		@Param({schema: DatabasesURLParams}) params: DatabasesURLParams,
		@Body({schema: UpdateDatabaseDto}) updateDatabaseDto: UpdateDatabaseDto,
	) {
		return this.vaultsService.update(requestContext.user, params.databaseId, updateDatabaseDto);
	}

	@Delete(":databaseId")
	async deleteVault(@RequestContext() requestContext: RequestContext, @Param({schema: DatabasesURLParams}) params: DatabasesURLParams) {
		return this.vaultsService.delete(requestContext.user, params.databaseId);
	}
}
