import { describe, expect, test, beforeAll, beforeEach, afterAll } from "vitest";

import { ErrorIdentifiers } from "@headbase-app/cells";

import { TestHelper } from "@testing/test-helper.js";
import { expectForbidden } from "@testing/common/expect-forbidden.js";
import { expectBadRequest } from "@testing/common/expect-bad-request.js";
import { testMalformedData } from "@testing/common/test-malformed-data.js";
import { testInvalidDataTypes } from "@testing/common/test-invalid-data-types.js";
import { testMissingField } from "@testing/common/test-missing-field.js";
import { testAdminUser1, testAdminUser2Unverified, testUser1, testUser2Unverified } from "@testing/data/users.js";
import { exampleDatabase1, testAdminUser1Database1, testUser1Database1 } from "@testing/data/databases.js";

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

describe("Create Database - /v1/databases [POST]", () => {
	describe("Success Cases", () => {
		test("Given user with `user` role, When creating database with matching ownerId, Then database should be created & returned", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			const { body, statusCode } = await testHelper.client
				.post("/v1/databases")
				.set("Authorization", `Bearer ${sessionToken}`)
				.send({ ...exampleDatabase1, ownerId: testUser1.id });

			expect(statusCode).toEqual(201);
			expect(body).toEqual(
				expect.objectContaining({
					...exampleDatabase1,
					ownerId: testUser1.id,
				}),
			);
		});

		test("Given user with `admin` role, When creating database with matching ownerId, Then database should be created & returned", async () => {
			const sessionToken = await testHelper.getSessionToken(testAdminUser1.id);

			const { body, statusCode } = await testHelper.client
				.post("/v1/databases")
				.set("Authorization", `Bearer ${sessionToken}`)
				.send({ ...exampleDatabase1, ownerId: testAdminUser1.id });

			expect(statusCode).toEqual(201);
			expect(body).toEqual(expect.objectContaining({ ...exampleDatabase1, ownerId: testAdminUser1.id }));
		});

		test("Given user with `admin` role, When creating database with different ownerId, Then database should be created & returned", async () => {
			const sessionToken = await testHelper.getSessionToken(testAdminUser1.id);

			const { body, statusCode } = await testHelper.client
				.post("/v1/databases")
				.set("Authorization", `Bearer ${sessionToken}`)
				.send({ ...exampleDatabase1, ownerId: testUser1.id });

			expect(statusCode).toEqual(201);
			expect(body).toEqual(expect.objectContaining({ ...exampleDatabase1, ownerId: testUser1.id }));
		});

		test("When creating database with null protectedData, Then database should be created & returned", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			const { body, statusCode } = await testHelper.client
				.post("/v1/databases")
				.set("Authorization", `Bearer ${sessionToken}`)
				.send({
					...exampleDatabase1,
					ownerId: testUser1.id,
					protectedData: null,
				});

			expect(statusCode).toEqual(201);
			expect(body).toEqual(
				expect.objectContaining({
					...exampleDatabase1,
					protectedData: null,
				}),
			);
		});

		test("Given user A with existing database, When user B creates database with matching name, Then database should be created & returned", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			const { body, statusCode } = await testHelper.client
				.post("/v1/databases")
				.set("Authorization", `Bearer ${sessionToken}`)
				.send({
					...testAdminUser1Database1,
					ownerId: testUser1.id,
					id: "561b9baa-0e9f-4354-8f93-931437169c24",
				});

			expect(statusCode).toEqual(201);
			expect(body).toEqual(
				expect.objectContaining({
					...testAdminUser1Database1,
					ownerId: testUser1.id,
					id: "561b9baa-0e9f-4354-8f93-931437169c24",
				}),
			);
		});
	});

	describe("Authentication & Permissions", () => {
		test("Given user with `user` role, When creating database with different ownerId, Then request should be '403 - forbidden'", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			const { body, statusCode } = await testHelper.client
				.post("/v1/databases")
				.set("Authorization", `Bearer ${sessionToken}`)
				.send({
					...exampleDatabase1,
					ownerId: testUser2Unverified.id,
				});

			expectForbidden(body, statusCode);
		});

		test("Given unverified user with `user` role, When creating database, Then request should be '403 - forbidden'", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser2Unverified.id);

			const { body, statusCode } = await testHelper.client
				.post("/v1/databases")
				.set("Authorization", `Bearer ${sessionToken}`)
				.send({
					...exampleDatabase1,
					ownerId: testUser2Unverified.id,
				});

			expectForbidden(body, statusCode, ErrorIdentifiers.AUTH_NOT_VERIFIED);
		});

		test("Given unverified user with `admin` role, When creating database, Then request should be '403 - forbidden'", async () => {
			const sessionToken = await testHelper.getSessionToken(testAdminUser2Unverified.id);

			const { body, statusCode } = await testHelper.client
				.post("/v1/databases")
				.set("Authorization", `Bearer ${sessionToken}`)
				.send({
					...exampleDatabase1,
					ownerId: testAdminUser2Unverified.id,
				});

			expectForbidden(body, statusCode, ErrorIdentifiers.AUTH_NOT_VERIFIED);
		});

		test("Given unverified user with `admin` role, When creating database with different ownerId, Then request should be '403 - forbidden", async () => {
			const sessionToken = await testHelper.getSessionToken(testAdminUser2Unverified.id);

			const { body, statusCode } = await testHelper.client
				.post("/v1/databases")
				.set("Authorization", `Bearer ${sessionToken}`)
				.send({ ...exampleDatabase1, ownerId: testUser1.id });

			expectForbidden(body, statusCode, ErrorIdentifiers.AUTH_NOT_VERIFIED);
		});

		// todo: should admin be able to add database to user that isn't verified.
	});

	describe("Unique Validation", () => {
		// todo: add test that name constraint should only apply at a user level
		test("Given user with existing database and `user` role, When creating database with matching name, Then response should be 'HTTP 400 - bad request'", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			const { body, statusCode } = await testHelper.client
				.post("/v1/databases")
				.set("Authorization", `Bearer ${sessionToken}`)
				.send({
					...testUser1Database1,
					id: "561b9baa-0e9f-4354-8f93-931437169c24",
				});

			expectBadRequest(body, statusCode, ErrorIdentifiers.RESOURCE_NOT_UNIQUE);
		});

		test("Given user with existing database and `user` role, When creating database with matching id, Then response should be 'HTTP 400 - bad request'", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			const { body, statusCode } = await testHelper.client
				.post("/v1/databases")
				.set("Authorization", `Bearer ${sessionToken}`)
				.send({
					...testUser1Database1,
					name: "uniqueName1",
				});

			expectBadRequest(body, statusCode, ErrorIdentifiers.RESOURCE_NOT_UNIQUE);
		});

		test("Given user A with existing database and user B with `admin` role, When user B creates database for user A with matching name, Then response should be 'HTTP 400 - bad request'", async () => {
			const sessionToken = await testHelper.getSessionToken(testAdminUser1.id);

			const { body, statusCode } = await testHelper.client
				.post("/v1/databases")
				.set("Authorization", `Bearer ${sessionToken}`)
				.send({
					...testUser1Database1,
					id: "561b9baa-0e9f-4354-8f93-931437169c24",
				});

			expectBadRequest(body, statusCode, ErrorIdentifiers.RESOURCE_NOT_UNIQUE);
		});

		test("Given user A with existing database and user B with `admin` role, When user B creates database for user A with matching id, Then response should be 'HTTP 400 - bad request'", async () => {
			const sessionToken = await testHelper.getSessionToken(testAdminUser1.id);

			const { body, statusCode } = await testHelper.client
				.post("/v1/databases")
				.set("Authorization", `Bearer ${sessionToken}`)
				.send({
					...testUser1Database1,
					name: "uniqueName1",
				});

			expectBadRequest(body, statusCode, ErrorIdentifiers.RESOURCE_NOT_UNIQUE);
		});
	});

	describe("Required Field Validation", () => {
		test("When creating database without an id, Then response should be 'HTTP 400 - bad request'", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			await testMissingField({
				clientFunction: testHelper.client.post.bind(testHelper.client),
				sessionToken: sessionToken,
				endpoint: "/v1/databases",
				data: exampleDatabase1,
				testFieldKey: "id",
			});
		});

		test("When creating database without ownerId, Then response should be 'HTTP 400 - bad request'", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			await testMissingField({
				clientFunction: testHelper.client.post.bind(testHelper.client),
				sessionToken: sessionToken,
				endpoint: "/v1/databases",
				data: exampleDatabase1,
				testFieldKey: "ownerId",
			});
		});

		test("When creating database without protectedEncryptionKey, Then response should be 'HTTP 400 - bad request'", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			await testMissingField({
				clientFunction: testHelper.client.post.bind(testHelper.client),
				sessionToken: sessionToken,
				endpoint: "/v1/databases",
				data: exampleDatabase1,
				testFieldKey: "protectedEncryptionKey",
			});
		});

		test("When creating database without protectedData, Then response should be 'HTTP 400 - bad request'", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			await testMissingField({
				clientFunction: testHelper.client.post.bind(testHelper.client),
				sessionToken: sessionToken,
				endpoint: "/v1/databases",
				data: exampleDatabase1,
				testFieldKey: "protectedData",
			});
		});

		test("When creating database without name, Then response should be 'HTTP 400 - bad request'", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			await testMissingField({
				clientFunction: testHelper.client.post.bind(testHelper.client),
				sessionToken: sessionToken,
				endpoint: "/v1/databases",
				data: exampleDatabase1,
				testFieldKey: "name",
			});
		});

		test("When creating database without createdAt, Then response should be 'HTTP 400 - bad request'", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			await testMissingField({
				clientFunction: testHelper.client.post.bind(testHelper.client),
				sessionToken: sessionToken,
				endpoint: "/v1/databases",
				data: exampleDatabase1,
				testFieldKey: "createdAt",
			});
		});

		test("When creating database without updatedAt, Then response should be 'HTTP 400 - bad request'", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			await testMissingField({
				clientFunction: testHelper.client.post.bind(testHelper.client),
				sessionToken: sessionToken,
				endpoint: "/v1/databases",
				data: exampleDatabase1,
				testFieldKey: "updatedAt",
			});
		});
	});

	describe("Relationship Validation", () => {
		test("Given user with `admin` role, When creating database with ownerId for none existent user, Then request should be '400 - bad request'", async () => {
			const sessionToken = await testHelper.getSessionToken(testAdminUser1.id);

			const { body, statusCode } = await testHelper.client
				.post("/v1/databases")
				.set("Authorization", `Bearer ${sessionToken}`)
				.send({
					...exampleDatabase1,
					ownerId: "40244ffe-8920-4014-86a8-2205b2104184",
				});

			expectBadRequest(body, statusCode, ErrorIdentifiers.USER_NOT_FOUND);
		});
	});

	// describe("Forbidden Field Validation", () => {})

	// describe("Logical Validation", () => {})

	describe("Type Validation", () => {
		test("When creating database with invalid JSON data, Then response should be 'HTTP 400 - bad request'", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			await testMalformedData({
				clientFunction: testHelper.client.post.bind(testHelper.client),
				sessionToken: sessionToken,
				endpoint: "/v1/databases",
			});
		});

		describe("When creating database with ownerId which is not a uuid, Then response should be 'HTTP 400 - bad request'", () => {
			testInvalidDataTypes({
				testFieldKey: "ownerId",
				testCases: ["", "random-string", 1, 1.5, true, null, undefined, { hello: "world" }, [1, 2]],
				req: {
					clientMethod: "post",
					endpoint: "/v1/databases",
					initialData: exampleDatabase1,
				},
				auth: {
					userId: testUser1.id,
				},
				testHelper: testHelper,
			});
		});

		// todo: add boundary tests for 1, 100 etc
		describe("When creating database with name which is not a string between 1-100, Then response should be 'HTTP 400 - bad request'", () => {
			testInvalidDataTypes({
				testFieldKey: "ownerId",
				testCases: ["", 1, 1.5, true, null, undefined, { hello: "world" }, [1, 2], "a".repeat(101)],
				req: {
					clientMethod: "post",
					endpoint: "/v1/databases",
					initialData: exampleDatabase1,
				},
				auth: {
					userId: testUser1.id,
				},
				testHelper: testHelper,
			});
		});

		// todo: add boundary tests for 1, 255 etc
		describe("When creating database with protectedEncryptionKey which is not a string between 1-255, Then response should be 'HTTP 400 - bad request'", () => {
			testInvalidDataTypes({
				testFieldKey: "ownerId",
				testCases: ["", 1, 1.5, true, null, undefined, { hello: "world" }, [1, 2], "a".repeat(256)],
				req: {
					clientMethod: "post",
					endpoint: "/v1/databases",
					initialData: exampleDatabase1,
				},
				auth: {
					userId: testUser1.id,
				},
				testHelper: testHelper,
			});
		});

		// todo: add boundary tests for 1, 100 etc
		describe("When creating database with protectedData which is not a string of at least 1 char, Then response should be 'HTTP 400 - bad request'", () => {
			testInvalidDataTypes({
				testFieldKey: "ownerId",
				// protectedData id nullable field, so don't need to test undefined or null here
				testCases: ["", 1, 1.5, true, { hello: "world" }, [1, 2]],
				req: {
					clientMethod: "post",
					endpoint: "/v1/databases",
					initialData: exampleDatabase1,
				},
				auth: {
					userId: testUser1.id,
				},
				testHelper: testHelper,
			});
		});
	});
});
