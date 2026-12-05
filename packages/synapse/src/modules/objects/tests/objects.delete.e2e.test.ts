import { test, describe, afterAll, beforeAll, beforeEach, expect } from "vitest";

import { ObjectDto } from "@headbase-app/contracts";

import { TestHelper } from "@testing/test-helper.js";
import { testVault1 } from "@testing/data/vaults.js";
import { expectUnauthorized } from "@testing/common/expect-unauthorized.js";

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

describe("Delete Object - /v1/objects/:id [DELETE]", () => {
	// Testing success cases/happy paths work.
	describe("Success Cases", () => {
		test("Given admin token, When deleting object, Then deletedAt/deletedBy fields should be updated", async () => {
			const adminToken = testHelper.getAdminSecretToken();
			const testObject: ObjectDto = {
				spec: "TESTING",
				type: "test",
				id: "ed04402d-7f72-4b92-ac7e-28625160abe7",
				versionId: "7c8ada9f-869d-4b71-a9f5-c07411c1f2cc",
				previousVersionId: null,
				createdAt: "2026-01-06T21:03:34.000Z",
				createdBy: "test",
				updatedAt: "2026-01-06T21:03:34.000Z",
				updatedBy: "test",
				deletedAt: null,
				deletedBy: null,
				fields: {},
			};

			await testHelper.client.post(`/v1/vaults/${testVault1.id}/objects`).set("Authorization", `Bearer ${adminToken}`).send(testObject);
			await testHelper.client.delete(`/v1/objects/${testObject.versionId}`).set("Authorization", `Bearer ${adminToken}`).send(testObject);

			const { body: checkBody, statusCode: checkStatusCode } = await testHelper.client.get(`/v1/objects/${testObject.versionId}`).set("Authorization", `Bearer ${adminToken}`).send();
			expect(checkStatusCode).toEqual(200);
			expect(checkBody).toEqual(
				expect.objectContaining({
					...testObject,
					deletedAt: expect.any(String),
					deletedBy: "server",
				}),
			);
		});
	});

	// Testing auth & permissions work.
	describe("Invalid Authentication", () => {
		test("Given no admin token, When deleting object, Then response should be '401 - unauthorized'", async () => {
			const adminToken = testHelper.getAdminSecretToken();
			const testObject: ObjectDto = {
				spec: "TESTING",
				type: "test",
				id: "ed04402d-7f72-4b92-ac7e-28625160abe7",
				versionId: "7c8ada9f-869d-4b71-a9f5-c07411c1f2cc",
				previousVersionId: null,
				createdAt: "2026-01-06T21:03:34.000Z",
				createdBy: "test",
				updatedAt: "2026-01-06T21:03:34.000Z",
				updatedBy: "test",
				deletedAt: null,
				deletedBy: null,
				fields: {},
			};

			await testHelper.client.post(`/v1/vaults/${testVault1.id}/objects`).set("Authorization", `Bearer ${adminToken}`).send(testObject);
			const { body, statusCode } = await testHelper.client.delete(`/v1/objects/${testObject.versionId}`).send();
			expectUnauthorized(body, statusCode);
		});
	});

	// Testing all unique constraint work.
	describe.todo("None Unique Data", () => {});

	// Data validation .
	describe.todo("Data Validation", () => {});

	// Testing relationship validation works (fails on invalid foreign keys).
	describe.todo("Relationship Validation", () => {});

	// Testing internal/system fields are not user editable (timestamps, id, owner relationships etc).
	describe.todo("Forbidden Fields", () => {});

	// Testing invalid type validation works (pass number to sting field, malformed data etc).
	describe.todo("Invalid Data", () => {});
});
