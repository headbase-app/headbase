import { Controller, Get, HttpStatus, UseGuards } from "@nestjs/common";

import { AdminGuard } from "@modules/auth/admin.guard.js";

@Controller({
	path: "/auth",
	version: "1",
})
export class AuthHttpController {
	@Get("/check-admin")
	@UseGuards(AdminGuard)
	check() {
		return { statusCode: HttpStatus.OK };
	}
}
