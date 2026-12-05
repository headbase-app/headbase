import { describe, expect, test, beforeAll, beforeEach, afterAll } from "vitest";

import { TestHelper } from "@testing/test-helper.js";
import { expectUnauthorized } from "@testing/common/expect-unauthorized.js";
import { ConfigService } from "@services/config/config.service.js";

const testHelper = new TestHelper();
beforeAll(async () => {
	await testHelper.beforeAll();
});
afterAll(async () => {
	await testHelper.afterAll();
});
beforeEach(async () => {
	await testHelper.beforeEach();
});

// todo: remove direct use of DI container?

describe("Check Admin Guard", () => {
	test("authenticated request with admin secret succeeds", async () => {
		const configService = testHelper.getAppDependency<ConfigService>(ConfigService);
		const adminSecret = configService.vars.auth.adminSecret;

		const { statusCode } = await testHelper.client.get("/v1/auth/check-admin").set("Authorization", `Bearer ${adminSecret}`);
		expect(statusCode).toEqual(200);
	});

	test("unauthenticated request is unauthorized", async () => {
		const { body, statusCode } = await testHelper.client.get("/v1/auth/check-admin");
		expectUnauthorized(body, statusCode);
	});

	test("invalid admin secret is unauthorized", async () => {
		const { body, statusCode } = await testHelper.client.get("/v1/auth/check-admin").set("Authorization", "Bearer bubjwowweubawgrldnideineinierkx");
		expectUnauthorized(body, statusCode);
	});
});
