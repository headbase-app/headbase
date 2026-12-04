import { Module } from "@nestjs/common";
import { ConfigService } from "./config/config.service";
import { DatabaseService } from "@services/database/database.service";
import { EventsService } from "@services/events/events.service";

@Module({
	providers: [ConfigService, DatabaseService, EventsService],
	exports: [ConfigService, DatabaseService, EventsService],
})
export class ServicesModule {}
