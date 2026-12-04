import { z } from "zod";

/**
 * The schema of the env variable object for the application.
 */
export const ConfigSchema = z.object({
	general: z.object({
		port: z.number(),
		allowedOrigins: z.union([z.string(), z.array(z.string())]),
		logLevel: z.union([z.literal("debug"), z.literal("minimal")]),
	}),
	database: z.object({
		url: z.string(),
	}),
	auth: z.object({
		adminSecret: z.string(),
	}),
});
export type ConfigSchema = z.infer<typeof ConfigSchema>;
