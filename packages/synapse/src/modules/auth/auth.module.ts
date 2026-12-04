import { Module } from "@nestjs/common";
import { AuthHttpController } from "@modules/auth/auth.controller";
import { ServicesModule } from "@services/services.module";

@Module({
	imports: [ServicesModule],
	controllers: [AuthHttpController],
})
export class AuthModule {}
