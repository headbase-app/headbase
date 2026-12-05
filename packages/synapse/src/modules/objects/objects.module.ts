import { forwardRef, Module } from "@nestjs/common";

import { ObjectsHttpController } from "./objects.controller.js";
import { ObjectsService } from "@modules/objects/objects.service.js";
import { ServicesModule } from "@services/services.module.js";
import { AuthModule } from "@modules/auth/auth.module.js";
import { VaultsModule } from "@modules/vaults/vaults.module.js";

@Module({
	imports: [ServicesModule, AuthModule, forwardRef(() => VaultsModule)],
	controllers: [ObjectsHttpController],
	providers: [ObjectsService],
	exports: [ObjectsService],
})
export class ObjectsModule {}
