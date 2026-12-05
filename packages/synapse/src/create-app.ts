import { NestFactory } from "@nestjs/core";
import {NestApplicationOptions, StandardSchemaValidationPipe, VersioningType} from "@nestjs/common";
import helmet from "helmet";
import { NextFunction, Request, Response } from "express";
import { NestExpressApplication } from "@nestjs/platform-express";

import { ErrorFilter } from "@services/errors/error.filter.js";
import { ConfigService } from "@services/config/config.service.js";
import { queryParser } from "@common/qs-query-parser.js";
import { AppModule } from "./app.module.js";

export async function createApp(options?: NestApplicationOptions) {
	const appOptions: NestApplicationOptions = {
		// Set to 'false' to thrown rather than use Nestjs default process.exit(1) which squashes errors.
		abortOnError: false,
		...(options ? options : {}),
	};

	const app = await NestFactory.create<NestExpressApplication>(AppModule, appOptions);
	const configService = app.get(ConfigService);

	app.enableCors({
		origin: configService.vars.general.allowedOrigins,
	});

	app.set("query parser", queryParser);

	app.enableVersioning({
		type: VersioningType.URI,
	});

	app.use(helmet());

	// GNU Terry Pratchett (http://www.gnuterrypratchett.com/)
	app.use((req: Request, res: Response, next: NextFunction) => {
		res.set("x-clacks-overhead", "GNU Terry Pratchett");
		next();
	});

	app.useGlobalFilters(new ErrorFilter());

	// Enable using Zod schemas for validation
	app.useGlobalPipes(new StandardSchemaValidationPipe());

	return app;
}
