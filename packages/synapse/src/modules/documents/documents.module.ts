import { Module } from "@nestjs/common";

import { DocumentsHttpController } from "./documents.controller.js";
import { DocumentsService } from "@modules/documents/documents.service.js";
import { ServicesModule } from "@services/services.module.js";
import { AuthModule } from "@modules/auth/auth.module.js";

@Module({
	imports: [ServicesModule, AuthModule],
	controllers: [DocumentsHttpController],
	providers: [DocumentsService],
	exports: [DocumentsService],
})
export class DocumentsModule {}
