import { describe, expect, test, beforeAll, beforeEach, afterAll } from "vitest";
import { HttpStatus } from "@nestjs/common";

import { ErrorIdentifiers } from "@headbase-app/cells";

import { TestHelper } from "@testing/test-helper.js";
import { expectUnauthorized } from "@testing/common/expect-unauthorized.js";
import { expectForbidden } from "@testing/common/expect-forbidden.js";
import { expectNotFound } from "@testing/common/expect-not-found.js";
import { testAdminUser1, testAdminUser2Unverified, testUser1 } from "@testing/data/users.js";
import { testAdminUser1Database1, testUser1Database1 } from "@testing/data/databases.js";
import { expectBadRequest } from "@testing/common/expect-bad-request.js";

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

describe("Retrieve Database - /v1/databases/:databaseId [GET]", () => {
	// Testing success cases/happy paths work.
	describe("Success Cases", () => {
		test("Given user with `user` role, When retrieving their own database, Then the database should be returned", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			const { body, statusCode } = await testHelper.client.get(`/v1/databases/${testUser1Database1.id}`).set("Authorization", `Bearer ${sessionToken}`).send();

			expect(statusCode).toEqual(HttpStatus.OK);
			expect(body).toEqual(
				expect.objectContaining({
					...testUser1Database1,
				}),
			);
		});

		// todo: should be moved to different test section?
		test("Given user with `user` role, When retrieving database that doesn't exist, Then response should be '404 - not found'", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			const { body, statusCode } = await testHelper.client.get("/v1/databases/99b8ffa1-411e-4cbc-bda0-ce5cb0749459").set("Authorization", `Bearer ${sessionToken}`).send();

			expectNotFound(body, statusCode, ErrorIdentifiers.RESOURCE_NOT_FOUND);
		});

		test("Given user with 'admin' role, When retrieving their own database, Then the database should be returned", async () => {
			const sessionToken = await testHelper.getSessionToken(testAdminUser1.id);

			const { body, statusCode } = await testHelper.client.get(`/v1/databases/${testAdminUser1Database1.id}`).set("Authorization", `Bearer ${sessionToken}`).send();

			expect(statusCode).toEqual(HttpStatus.OK);
			expect(body).toEqual(
				expect.objectContaining({
					...testAdminUser1Database1,
				}),
			);
		});

		test("Given user with 'admin' role, When retrieving database owned by different user, Then the database should be returned", async () => {
			const sessionToken = await testHelper.getSessionToken(testAdminUser1.id);

			const { body, statusCode } = await testHelper.client.get(`/v1/databases/${testUser1Database1.id}`).set("Authorization", `Bearer ${sessionToken}`).send();

			expect(statusCode).toEqual(HttpStatus.OK);
			expect(body).toEqual(
				expect.objectContaining({
					...testUser1Database1,
				}),
			);
		});
	});

	// Testing auth & user permissions work.
	describe("Authentication & Permissions", () => {
		test("Given user that isn't authenticated, When retrieving a database, Then response should be '401 - unauthorised'", async () => {
			const { body, statusCode } = await testHelper.client.get(`/v1/databases/${testUser1Database1.id}`).send();

			expectUnauthorized(body, statusCode);
		});

		test("Given user with 'user' role, When retrieving database owned by different user, Then response should be '403 - forbidden'", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			const { body, statusCode } = await testHelper.client.get(`/v1/databases/${testAdminUser1Database1.id}`).set("Authorization", `Bearer ${sessionToken}`).send();

			expectForbidden(body, statusCode);
		});

		test("Given unverified admin, When retrieving a database, Then response should be '403 - forbidden'", async () => {
			const sessionToken = await testHelper.getSessionToken(testAdminUser2Unverified.id);

			const { body, statusCode } = await testHelper.client.get(`/v1/databases/${testUser1Database1.id}`).set("Authorization", `Bearer ${sessionToken}`).send();

			expectForbidden(body, statusCode, ErrorIdentifiers.AUTH_NOT_VERIFIED);
		});
	});

	describe("Logical Validation", () => {
		test("When retrieving database with invalid id, Then response should be '400 - bad request'", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			const { body, statusCode } = await testHelper.client.get("/v1/databases/random").set("Authorization", `Bearer ${sessionToken}`).send({});

			expectBadRequest(body, statusCode);
		});
	});
});
