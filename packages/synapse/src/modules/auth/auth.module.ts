import { Module } from "@nestjs/common";

import { AuthHttpController } from "@modules/auth/auth.controller.js";
import { ServicesModule } from "@services/services.module.js";

@Module({
	imports: [ServicesModule],
	controllers: [AuthHttpController],
})
export class AuthModule {}
