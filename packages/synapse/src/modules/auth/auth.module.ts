import { forwardRef, Module } from "@nestjs/common";

import { AuthHttpController } from "@modules/auth/auth.controller.js";
import { AuthService } from "@modules/auth/auth.service.js";
import { UsersModule } from "@modules/users/users.module.js";
import { ServicesModule } from "@services/services.module.js";
import {PermissionsService} from "@modules/auth/permissions.service.js";

@Module({
	imports: [ServicesModule, forwardRef(() => UsersModule)],
	controllers: [AuthHttpController],
	providers: [AuthService, PermissionsService],
	exports: [AuthService, PermissionsService],
})
export class AuthModule {}
