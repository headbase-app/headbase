import { forwardRef, Module } from "@nestjs/common";
import { ServicesModule } from "@services/services.module";
import { VaultsService } from "@modules/vaults/vaults.service";
import { VaultsHttpController } from "@modules/vaults/vaults.controller";
import { ObjectsModule } from "@modules/objects/objects.module";

@Module({
	imports: [ServicesModule, forwardRef(() => ObjectsModule)],
	controllers: [VaultsHttpController],
	providers: [VaultsService],
	exports: [VaultsService],
})
export class VaultsModule {}
