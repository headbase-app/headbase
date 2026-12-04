import { forwardRef, Module } from "@nestjs/common";
import { ObjectsHttpController } from "./objects.controller";
import { ObjectsService } from "@modules/objects/objects.service";
import { ServicesModule } from "@services/services.module";
import { AuthModule } from "@modules/auth/auth.module";
import { VaultsModule } from "@modules/vaults/vaults.module";

@Module({
	imports: [ServicesModule, AuthModule, forwardRef(() => VaultsModule)],
	controllers: [ObjectsHttpController],
	providers: [ObjectsService],
	exports: [ObjectsService],
})
export class ObjectsModule {}
