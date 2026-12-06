import { Injectable } from "@nestjs/common";

import { ErrorIdentifiers } from "@headbase-app/cells";

import { AccessForbiddenError } from "@services/errors/access/access-forbidden.error.js";
import { UserContext } from "@common/request-context.js";

export interface OwnershipGuardOptions {
	userContext: UserContext;
	ownerId: string;
	allowAdminBypass?: boolean;
	allowUnverifiedUser?: boolean;
}

/**
 * A service layer service for checking user permissions (authorization) to perform actions.
 * Authentication is handled before this in the controller layer, see AuthenticationGuard.
 */
@Injectable()
export class PermissionsService {
	async guardOwnership({ userContext, ownerId, allowAdminBypass, allowUnverifiedUser }: OwnershipGuardOptions): Promise<void> {
		// If allowed, admin users bypass all checks and can access everything.
		if (allowAdminBypass && userContext.role === "admin" && userContext.verifiedAt) return;

		// Unverified users should not be allowed to perform any actions (unless bypassed)
		if (!allowUnverifiedUser && !userContext.verifiedAt) {
			throw new AccessForbiddenError({
				identifier: ErrorIdentifiers.AUTH_NOT_VERIFIED,
				userMessage: "You are unverified and unable to perform this action.",
			});
		}

		// Users should only be able to access resources they own.
		if (userContext.id == ownerId) return;

		throw new AccessForbiddenError({
			userMessage: "You do not have the permissions required to perform this action.",
		});
	}

	async guardAdminAction(userContext: UserContext): Promise<void> {
		if (userContext.role !== "admin") {
			throw new AccessForbiddenError({
				userMessage: "You do not have the permissions required to perform this action.",
			});
		}
	}
}
