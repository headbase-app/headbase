import { Injectable } from "@nestjs/common";
import { loadEnvFile } from 'node:process';

import { ConfigSchema } from "./config-schema.js";

loadEnvFile();

/**
 * A service containing configuration for use across the application.
 *
 * Although configuration is basically just a plain object, it's wrapped in this class to allow it to be used in the NestJS DI system.
 * The config uses a zod schema, so it will throw an error if the config doesn't follow the schema.
 */
@Injectable()
export class ConfigService {
	readonly vars: ConfigSchema = ConfigSchema.parse({
		general: {
			applicationName: process.env.APPLICATION_NAME,
			port: parseInt(process.env.PORT as string),
			allowedOrigins: process.env.ALLOWED_ORIGINS?.includes(",") ? process.env.ALLOWED_ORIGINS.split(",") : (process.env.ALLOWED_ORIGINS ?? []),
			logLevel: process.env.LOG_LEVEL ?? "minimal",
		},
		database: {
			url: process.env.DATABASE_URL,
		},
		auth: {
			issuer: process.env.AUTH_ISSUER ?? null,
			audience: process.env.AUTH_AUDIENCE ?? null,
			sessionToken: {
				expiry: "7 days",
			},
			emailVerification: {
				secret: process.env.AUTH_EMAIL_VERIFICATION_SECRET,
				url: process.env.AUTH_EMAIL_VERIFICATION_URL,
				expiry: "15 mins",
			},
			passwordReset: {
				secret: process.env.AUTH_PASSWORD_RESET_SECRET,
				url: process.env.AUTH_PASSWORD_RESET_URL,
				expiry: "15 mins",
			},
		},
		email: {
			sendMode: process.env.EMAIL_SEND_MODE ?? "smtp",
			sender: {
				name: process.env.EMAIL_SENDER_NAME,
				address: process.env.EMAIL_SENDER_ADDRESS,
			},
			smtp: {
				host: process.env.EMAIL_SMTP_HOST,
				port: parseInt(process.env.EMAIL_SMTP_PORT as string),
				username: process.env.EMAIL_SMTP_USERNAME,
				password: process.env.EMAIL_SMTP_PASSWORD,
			},
		}
	});
}
