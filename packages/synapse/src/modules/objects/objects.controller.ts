import { Body, Controller, Delete, Get, Param, UseGuards } from "@nestjs/common";

import { ObjectsURLParams } from "@headbase-app/contracts";
import { ObjectsService } from "@modules/objects/objects.service";
import { ZodValidationPipe } from "@common/zod-validator.pipe";
import { AdminGuard } from "@modules/auth/admin.guard";

@Controller({
	path: "/objects",
	version: "1",
})
@UseGuards(AdminGuard)
export class ObjectsHttpController {
	constructor(private readonly objectsService: ObjectsService) {}

	@Get(":objectId")
	get(@Param(new ZodValidationPipe(ObjectsURLParams)) params: ObjectsURLParams) {
		return this.objectsService.get(params.objectId);
	}

	@Delete(":objectId")
	delete(@Param(new ZodValidationPipe(ObjectsURLParams)) params: ObjectsURLParams) {
		return this.objectsService.delete(params.objectId);
	}
}
