import * as dotenv from "dotenv";
import { Injectable } from "@nestjs/common";

import { ConfigSchema } from "./config-schema.js";

dotenv.config({ quiet: true });

/**
 * A service containing configuration for use across the application.
 *
 * Although configuration is basically just a plain object its wrapped in this class to allow it
 * to be used in the NestJS DI system.
 * The config uses a zod schema, so it will throw an error if the config doesn't follow the schema.
 */
@Injectable()
export class ConfigService {
	readonly vars: ConfigSchema = ConfigSchema.parse({
		general: {
			port: parseInt(process.env.PORT as string),
			allowedOrigins: process.env.ALLOWED_ORIGINS?.includes(",") ? process.env.ALLOWED_ORIGINS.split(",") : (process.env.ALLOWED_ORIGINS ?? []),
			logLevel: process.env.LOG_LEVEL ?? "minimal",
		},
		database: {
			url: process.env.DATABASE_URL,
		},
		auth: {
			adminSecret: process.env.AUTH_ADMIN_SECRET,
		},
	});
}
