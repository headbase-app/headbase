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

describe("Get Objects - /v1/vaults/:vaultId/objects [GET]", () => {
	// Testing success cases/happy paths work.
	describe("Success Cases", () => {
		test("Given admin token, When fetching vault objects, Then objects should be returned", async () => {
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
			const testObject2 = { ...testObject, versionId: "b33fe9d5-d3be-4ac9-801d-4c117ff45b53" };
			const deletedObject = { ...testObject, versionId: "04997048-05d9-4bba-a7f0-df3c5506c1df", deletedAt: "2026-01-06T21:15:12.000Z", deletedBy: "test" };

			await testHelper.client.post(`/v1/vaults/${testVault1.id}/objects`).set("Authorization", `Bearer ${adminToken}`).send(testObject);
			await testHelper.client.post(`/v1/vaults/${testVault1.id}/objects`).set("Authorization", `Bearer ${adminToken}`).send(testObject2);
			await testHelper.client.post(`/v1/vaults/${testVault1.id}/objects`).set("Authorization", `Bearer ${adminToken}`).send(deletedObject);

			const { body: checkBody, statusCode: checkStatusCode } = await testHelper.client.get(`/v1/vaults/${testVault1.id}/objects`).set("Authorization", `Bearer ${adminToken}`).send();
			expect(checkStatusCode).toEqual(200);
			expect(checkBody).toMatchObject({
				[testObject.versionId]: false,
				[testObject2.versionId]: false,
				[deletedObject.versionId]: true,
			});
		});
	});

	// Testing auth & permissions work.
	describe("Invalid Authentication", () => {
		test("Given no admin token, When fetching vault objects, Then response should be '401 - unauthorised'", async () => {
			const { body, statusCode } = await testHelper.client.get(`/v1/vaults/${testVault1.id}/objects`).send();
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
