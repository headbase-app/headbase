import { forwardRef, Module } from "@nestjs/common";

import { AuthModule } from "@modules/auth/auth.module.js";
import { ServicesModule } from "@services/services.module.js";
import { DatabasesService } from "@modules/databases/databases.service.js";
import { DatabasesHttpController } from "@modules/databases/databases.controller.js";

@Module({
	imports: [ServicesModule, forwardRef(() => AuthModule)],
	controllers: [DatabasesHttpController],
	providers: [DatabasesService],
	exports: [DatabasesService],
})
export class DatabasesModule {}
