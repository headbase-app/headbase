import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";

import { ServicesModule } from "@services/services.module.js";
import { BaseModule } from "@modules/base/base.module.js";
import { ServerManagementModule } from "@modules/server/server.module.js";
import { AuthModule } from "@modules/auth/auth.module.js";
import { VaultsModule } from "@modules/vaults/vaults.module.js";
import { ObjectsModule } from "@modules/objects/objects.module.js";

@Module({
	imports: [ServicesModule, BaseModule, ServerManagementModule, AuthModule, VaultsModule, ObjectsModule, ScheduleModule.forRoot()],
})
export class AppModule {}
