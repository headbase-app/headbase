import { describe, expect, test, beforeAll, beforeEach, afterAll } from "vitest";
import { HttpStatus } from "@nestjs/common";

import { TestHelper } from "@testing/test-helper.js";
import { expectUnauthorized } from "@testing/common/expect-unauthorized.js";
import { testVault1 } from "@testing/data/vaults.js";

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

describe("Update Vaults - /v1/vaults [PATCH]", () => {
	// Testing success cases/happy paths work.
	describe("Success Cases", () => {
		test("Given user with admin token, When updating vault, Then the vault should be updated", async () => {
			const displayName = "updatedName";
			const protectedEncryptionKey = "updatedProtectedEncryptionKey";
			const protectedData = "updatedProtectedData";
			const adminToken = testHelper.getAdminSecretToken();

			const response = await testHelper.client.patch(`/v1/vaults/${testVault1.id}`).set("Authorization", `Bearer ${adminToken}`).send({
				displayName,
				protectedEncryptionKey,
				protectedData,
			});
			expect(response.statusCode).toEqual(HttpStatus.OK);

			const { statusCode: checkStatusCode, body: checkBody } = await testHelper.client.get(`/v1/vaults/${testVault1.id}`).set("Authorization", `Bearer ${adminToken}`).send();

			expect(checkStatusCode).toEqual(HttpStatus.OK);
			expect(checkBody).toEqual(
				expect.objectContaining({
					...testVault1,
					displayName,
					protectedEncryptionKey,
					protectedData,
					// todo: add test for timestamp showing today's date after updating?
					updatedAt: expect.any(String),
				}),
			);
		});
	});

	// Testing auth & user permissions work.
	describe("Authentication & Permissions", () => {
		test("Given unauthenticated user, When updating a vault, Then response should be '401 - unauthorized'", async () => {
			const { statusCode, body } = await testHelper.client.patch(`/v1/vaults/${testVault1.id}`).send({
				name: "updatedName",
			});

			expectUnauthorized(body, statusCode);
		});
	});
	//
	//   // Testing all unique constraint work.
	//   describe("Unique Validation", () => {})
	//
	//   // Testing all required field work.
	//   describe("Required Field Validation", () => {})
	//
	// Testing internal/system fields are not user editable (timestamps, id, owner relationships etc).
	describe.todo("Forbidden Field Validation", () => {});
	//
	//   // Testing logical validation works (string formats like email, number ranges, etc)
	//   describe("Logical Validation", () => {})
	//
	//   // Testing relationship validation works (fails on invalid foreign keys).
	//   describe("Relationship Validation", () => {})
	//
	//   // Testing invalid type validation works (pass number to sting field, malformed data etc).
	//   describe("Type Validation", () => {})
});
