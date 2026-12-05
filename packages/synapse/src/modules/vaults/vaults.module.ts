import { forwardRef, Module } from "@nestjs/common";

import { ServicesModule } from "@services/services.module.js";
import { VaultsService } from "@modules/vaults/vaults.service.js";
import { VaultsHttpController } from "@modules/vaults/vaults.controller.js";
import { ObjectsModule } from "@modules/objects/objects.module.js";

@Module({
	imports: [ServicesModule, forwardRef(() => ObjectsModule)],
	controllers: [VaultsHttpController],
	providers: [VaultsService],
	exports: [VaultsService],
})
export class VaultsModule {}
