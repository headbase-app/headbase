import {Body, Controller, Delete, Get, Param, Post, UseGuards} from "@nestjs/common";

import {DocumentsURLParams, DocumentWithDatabaseDto} from "@headbase-app/cells";

import { DocumentsService } from "@modules/documents/documents.service.js";
import { AuthenticationGuard } from "@modules/auth/auth.guard.js";
import {RequestContext} from "@common/request-context.js";

@Controller({
	path: "/documents",
	version: "1",
})
@UseGuards(AuthenticationGuard)
export class DocumentsHttpController {
	constructor(private readonly documentsService: DocumentsService) {}

	@Post()
	create(@RequestContext() requestContext: RequestContext, @Body({schema: DocumentWithDatabaseDto}) documentWithDatabaseDto: DocumentWithDatabaseDto) {
		return this.documentsService.create(requestContext.user, documentWithDatabaseDto);
	}

	@Get(":documentId")
	get(@RequestContext() requestContext: RequestContext, @Param({schema: DocumentsURLParams}) params: DocumentsURLParams) {
		return this.documentsService.get(requestContext.user, params.documentId);
	}

	@Delete(":documentId")
	purge(@RequestContext() requestContext: RequestContext, @Param({schema: DocumentsURLParams}) params: DocumentsURLParams) {
		return this.documentsService.purge(requestContext.user, params.documentId);
	}
}
