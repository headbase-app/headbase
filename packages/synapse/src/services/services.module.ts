import { Module } from "@nestjs/common";

import { DatabaseService } from "@services/database/database.service.js";
import { EventsService } from "@services/events/events.service.js";
import { ConfigService } from "./config/config.service.js";

@Module({
	providers: [ConfigService, DatabaseService, EventsService],
	exports: [ConfigService, DatabaseService, EventsService],
})
export class ServicesModule {}
