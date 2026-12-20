import { Module } from "@nestjs/common";
import { RootHttpController } from "./root.http.js";

@Module({
	controllers: [RootHttpController],
	providers: [],
})
export class RootModule {}
