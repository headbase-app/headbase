import { Module } from "@nestjs/common";
import { RootHttpController } from "./root.controller.js";

@Module({
	controllers: [RootHttpController],
	providers: [],
})
export class RootModule {}
