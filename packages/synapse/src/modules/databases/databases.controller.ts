import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";

import { UpdateDatabaseDto, DatabasesURLParams, DatabasesQueryParams, DatabaseDto } from "@headbase-app/cells";

import { DatabasesService } from "@modules/databases/databases.service.js";
import { AuthenticationGuard } from "@modules/auth/auth.guard.js";
import { RequestContext } from "@common/request-context.js";

@Controller({
	path: "/databases",
	version: "1",
})
@UseGuards(AuthenticationGuard)
export class DatabasesHttpController {
	constructor(private databasesService: DatabasesService) {}

	@Post()
	async create(@RequestContext() requestContext: RequestContext, @Body({schema: DatabaseDto}) DatabaseDto: DatabaseDto) {
		return this.databasesService.create(requestContext.user, DatabaseDto);
	}

	@Get(":databaseId")
	async get(@RequestContext() requestContext: RequestContext, @Param({schema: DatabasesURLParams}) params: DatabasesURLParams) {
		return this.databasesService.get(requestContext.user, params.databaseId);
	}

	@Get()
	async query(@RequestContext() requestContext: RequestContext, @Query({schema: DatabasesQueryParams}) query: DatabasesQueryParams) {
		return this.databasesService.query(requestContext.user, query);
	}

	@Patch(":databaseId")
	async update(
		@RequestContext() requestContext: RequestContext,
		@Param({schema: DatabasesURLParams}) params: DatabasesURLParams,
		@Body({schema: UpdateDatabaseDto}) updateDatabaseDto: UpdateDatabaseDto,
	) {
		return this.databasesService.update(requestContext.user, params.databaseId, updateDatabaseDto);
	}

	@Delete(":databaseId")
	async delete(@RequestContext() requestContext: RequestContext, @Param({schema: DatabasesURLParams}) params: DatabasesURLParams) {
		return this.databasesService.delete(requestContext.user, params.databaseId);
	}
}
