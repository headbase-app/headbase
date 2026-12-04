import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";

import { ServicesModule } from "@services/services.module";
import { BaseModule } from "@modules/base/base.module";
import { ServerManagementModule } from "@modules/server/server.module";
import { AuthModule } from "@modules/auth/auth.module";
import { VaultsModule } from "@modules/vaults/vaults.module";
import { ObjectsModule } from "@modules/objects/objects.module";

@Module({
	imports: [ServicesModule, BaseModule, ServerManagementModule, AuthModule, VaultsModule, ObjectsModule, ScheduleModule.forRoot()],
})
export class AppModule {}
