import { describe, expect, test, beforeAll, beforeEach, afterAll } from "@jest/globals";

import { ErrorIdentifiers } from "@headbase-app/contracts";

import { TestHelper } from "@testing/test-helper";
import { expectForbidden } from "@testing/common/expect-forbidden";
import { expectBadRequest } from "@testing/common/expect-bad-request";
import { testMalformedData } from "@testing/common/test-malformed-data";
import { testInvalidDataTypes } from "@testing/common/test-invalid-data-types";
import { testMissingField } from "@testing/common/test-missing-field";
import { exampleVault1, testVault1 } from "@testing/data/vaults";
import { expectUnauthorized } from "@testing/common/expect-unauthorized";

const testHelper: TestHelper = new TestHelper();
beforeAll(async () => {
	await testHelper.beforeAll();
});
afterAll(async () => {
	await testHelper.afterAll();
});
beforeEach(async () => {
	await testHelper.beforeEach();
});

describe("Create Vaults - /v1/vaults [POST]", () => {
	describe("Success Cases", () => {
		test("When creating vault with admin token, Then vault should be created & returned", async () => {
			const adminToken = testHelper.getAdminSecretToken();

			const { body, statusCode } = await testHelper.client.post("/v1/vaults").set("Authorization", `Bearer ${adminToken}`).send(exampleVault1);

			expect(statusCode).toEqual(201);
			expect(body).toEqual(expect.objectContaining(exampleVault1));
		});

		test("When creating vault with null protectedData, Then vault should be created & returned", async () => {
			const adminToken = testHelper.getAdminSecretToken();

			const { body, statusCode } = await testHelper.client
				.post("/v1/vaults")
				.set("Authorization", `Bearer ${adminToken}`)
				.send({
					...exampleVault1,
					protectedData: null,
				});

			expect(statusCode).toEqual(201);
			expect(body).toEqual(
				expect.objectContaining({
					...exampleVault1,
					protectedData: null,
				}),
			);
		});
	});

	describe("Authentication & Permissions", () => {
		test("Given no admin token, When creating vault, Then request should be '401 - unauthorized'", async () => {
			const { body, statusCode } = await testHelper.client.post("/v1/vaults").send(exampleVault1);
			expectUnauthorized(body, statusCode);
		});
	});

	describe("Unique Validation", () => {
		test("When creating vault with existing id, Then response should be 'HTTP 400 - bad request'", async () => {
			const adminToken = testHelper.getAdminSecretToken();

			const { body, statusCode } = await testHelper.client
				.post("/v1/vaults")
				.set("Authorization", `Bearer ${adminToken}`)
				.send({
					...exampleVault1,
					id: testVault1.id,
				});

			expectBadRequest(body, statusCode, ErrorIdentifiers.RESOURCE_NOT_UNIQUE);
		});
	});

	describe("Required Field Validation", () => {
		test("When creating vault without an id, Then response should be 'HTTP 400 - bad request'", async () => {
			const adminToken = testHelper.getAdminSecretToken();

			await testMissingField({
				clientFunction: testHelper.client.post.bind(testHelper.client),
				adminToken: adminToken,
				endpoint: "/v1/vaults",
				data: exampleVault1,
				testFieldKey: "id",
			});
		});

		test("When creating vault without protectedEncryptionKey, Then response should be 'HTTP 400 - bad request'", async () => {
			const adminToken = testHelper.getAdminSecretToken();

			await testMissingField({
				clientFunction: testHelper.client.post.bind(testHelper.client),
				adminToken: adminToken,
				endpoint: "/v1/vaults",
				data: exampleVault1,
				testFieldKey: "protectedEncryptionKey",
			});
		});

		test("When creating vault without displayName, Then response should be 'HTTP 400 - bad request'", async () => {
			const adminToken = testHelper.getAdminSecretToken();

			await testMissingField({
				clientFunction: testHelper.client.post.bind(testHelper.client),
				adminToken: adminToken,
				endpoint: "/v1/vaults",
				data: exampleVault1,
				testFieldKey: "displayName",
			});
		});

		test("When creating vault without createdAt, Then response should be 'HTTP 400 - bad request'", async () => {
			const adminToken = testHelper.getAdminSecretToken();

			await testMissingField({
				clientFunction: testHelper.client.post.bind(testHelper.client),
				adminToken: adminToken,
				endpoint: "/v1/vaults",
				data: exampleVault1,
				testFieldKey: "createdAt",
			});
		});

		test("When creating vault without updatedAt, Then response should be 'HTTP 400 - bad request'", async () => {
			const adminToken = testHelper.getAdminSecretToken();

			await testMissingField({
				clientFunction: testHelper.client.post.bind(testHelper.client),
				adminToken: adminToken,
				endpoint: "/v1/vaults",
				data: exampleVault1,
				testFieldKey: "updatedAt",
			});
		});
	});

	describe("Relationship Validation", () => {});

	// describe("Forbidden Field Validation", () => {})

	// describe("Logical Validation", () => {})

	describe("Type Validation", () => {
		test("When creating vault with invalid JSON data, Then response should be 'HTTP 400 - bad request'", async () => {
			const adminToken = testHelper.getAdminSecretToken();

			await testMalformedData({
				clientFunction: testHelper.client.post.bind(testHelper.client),
				adminToken: adminToken,
				endpoint: "/v1/vaults",
			});
		});

		describe("When creating vault with id which is not a uuid, Then response should be 'HTTP 400 - bad request'", () => {
			testInvalidDataTypes({
				testFieldKey: "id",
				testCases: ["", "random-string", 1, 1.5, true, null, undefined, { hello: "world" }, [1, 2]],
				req: {
					clientMethod: "post",
					endpoint: "/v1/vaults",
					initialData: exampleVault1,
				},
				asAdmin: true,
				testHelper: testHelper,
			});
		});

		// todo: add boundary tests for 1, 100 etc
		describe("When creating vault with displayName which is not a string between 1-100, Then response should be 'HTTP 400 - bad request'", () => {
			testInvalidDataTypes({
				testFieldKey: "displayName",
				testCases: ["", 1, 1.5, true, null, undefined, { hello: "world" }, [1, 2], "a".repeat(101)],
				req: {
					clientMethod: "post",
					endpoint: "/v1/vaults",
					initialData: exampleVault1,
				},
				asAdmin: true,
				testHelper: testHelper,
			});
		});

		// todo: add boundary tests for 1, 255 etc
		describe("When creating vault with protectedEncryptionKey which is not a string, Then response should be 'HTTP 400 - bad request'", () => {
			testInvalidDataTypes({
				testFieldKey: "protectedEncryptionKey",
				testCases: ["", 1, 1.5, true, null, undefined, { hello: "world" }, [1, 2]],
				req: {
					clientMethod: "post",
					endpoint: "/v1/vaults",
					initialData: exampleVault1,
				},
				asAdmin: true,
				testHelper: testHelper,
			});
		});

		// todo: add boundary tests for 1, 100 etc
		describe("When creating vault with protectedData which is not a string of at least 1 char, Then response should be 'HTTP 400 - bad request'", () => {
			testInvalidDataTypes({
				testFieldKey: "ownerId",
				// protectedData id nullable field, so don't need to test undefined or null here
				testCases: ["", 1, 1.5, true, { hello: "world" }, [1, 2]],
				req: {
					clientMethod: "post",
					endpoint: "/v1/vaults",
					initialData: exampleVault1,
				},
				asAdmin: true,
				testHelper: testHelper,
			});
		});
	});
});
