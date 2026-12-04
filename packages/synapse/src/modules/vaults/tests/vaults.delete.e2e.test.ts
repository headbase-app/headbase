import { describe, expect, test, beforeAll, beforeEach, afterAll } from "@jest/globals";
import { HttpStatus } from "@nestjs/common";

import { ErrorIdentifiers } from "@headbase-app/contracts";

import { TestHelper } from "@testing/test-helper";
import { expectUnauthorized } from "@testing/common/expect-unauthorized";
import { expectForbidden } from "@testing/common/expect-forbidden";
import { testVault3, testVault1 } from "@testing/data/vaults";
import { expectBadRequest } from "@testing/common/expect-bad-request";
import { expectNotFound } from "@testing/common/expect-not-found";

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

describe("Delete Profile - /v1/vaults/:userId [DELETE]", () => {
	// Testing success cases/happy paths work.
	describe("Success Cases", () => {
		test("Given user with admin token, When deleting their own vault, Then the vault should be deleted", async () => {
			const adminToken = testHelper.getAdminSecretToken();

			const { statusCode } = await testHelper.client.delete(`/v1/vaults/${testVault1.id}`).set("Authorization", `Bearer ${adminToken}`).send();
			expect(statusCode).toEqual(HttpStatus.OK);

			const { statusCode: checkStatusCode } = await testHelper.client.get(`/v1/vaults/${testVault1.id}`).set("Authorization", `Bearer ${adminToken}`).send();
			expect(checkStatusCode).toEqual(HttpStatus.NOT_FOUND);
		});
	});

	// Testing auth & user permissions work.
	describe("Authentication & Permissions", () => {
		test("Given unauthenticated user, When deleting vault, Then response should be '401 - unauthorised'", async () => {
			const { body, statusCode } = await testHelper.client.delete(`/v1/vaults/${testVault1.id}`).send();
			expectUnauthorized(body, statusCode);
		});
	});

	describe("Logical Validation", () => {
		test("When deleting vault with invalid id, Then response should be '400 - bad request'", async () => {
			const adminToken = testHelper.getAdminSecretToken();
			const { body, statusCode } = await testHelper.client.delete("/v1/vaults/random").set("Authorization", `Bearer ${adminToken}`).send();
			expectBadRequest(body, statusCode);
		});

		test("When attempting to delete a none existent vault, Then response should be '404 - not found'", async () => {
			const adminToken = testHelper.getAdminSecretToken();
			const { body, statusCode } = await testHelper.client.delete("/v1/vaults/b283f9e5-f386-4503-abc3-a31729f333e1").set("Authorization", `Bearer ${adminToken}`).send({});
			expectNotFound(body, statusCode, ErrorIdentifiers.VAULT_NOT_FOUND);
		});
	});
});
