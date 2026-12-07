import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";

import { ServicesModule } from "@services/services.module.js";
import { BaseModule } from "@modules/base/base.module.js";
import { ServerManagementModule } from "@modules/server/server.module.js";
import { AuthModule } from "@modules/auth/auth.module.js";
import { DatabasesModule } from "@modules/databases/databases.module.js";

@Module({
	imports: [ServicesModule, BaseModule, ServerManagementModule, AuthModule, DatabasesModule, ScheduleModule.forRoot()],
})
export class AppModule {}
