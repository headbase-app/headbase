import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";

import { AccessUnauthorizedError } from "@services/errors/access/access-unauthorized.error.js";
import { RequestWithContext } from "@common/request-context.js";
import { ConfigService } from "@services/config/config.service.js";

/**
 * An "admin" authentication guard which sits at the controller layer.
 * It ensures users are authenticated as an administrator using a static "admin secret" supplied as a bearer token.
 */
@Injectable()
export class AdminGuard implements CanActivate {
	constructor(private configService: ConfigService) {}

	canActivate(context: ExecutionContext): boolean {
		const request = context.switchToHttp().getRequest<RequestWithContext>();

		const authorizationHeader = request.header("authorization");
		const bearerToken = authorizationHeader?.split(" ")[1];
		if (bearerToken && bearerToken === this.configService.vars.auth.adminSecret) {
			return true;
		}

		throw new AccessUnauthorizedError({
			message: "You are not authenticated to perform that action.",
		});
	}
}
