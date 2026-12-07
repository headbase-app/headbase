import { describe, expect, test, beforeAll, beforeEach, afterAll } from "vitest";
import { HttpStatus } from "@nestjs/common";

import { ErrorIdentifiers } from "@headbase-app/cells";

import { TestHelper } from "@testing/test-helper.js";
import { expectUnauthorized } from "@testing/common/expect-unauthorized.js";
import { expectForbidden } from "@testing/common/expect-forbidden.js";
import { testAdminUser1, testUser1 } from "@testing/data/users.js";
import { testAdminUser1Database1, testUser1Database1 } from "@testing/data/databases.js";
import { expectBadRequest } from "@testing/common/expect-bad-request.js";
import { expectNotFound } from "@testing/common/expect-not-found.js";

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

describe("Delete Database - /v1/databases/:userId [DELETE]", () => {
	// Testing success cases/happy paths work.
	describe("Success Cases", () => {
		test("Given user with 'user' role, When deleting their own database, Then the database should be deleted", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			const { statusCode } = await testHelper.client.delete(`/v1/databases/${testUser1Database1.id}`).set("Authorization", `Bearer ${sessionToken}`).send();
			expect(statusCode).toEqual(HttpStatus.OK);

			const { statusCode: checkStatusCode } = await testHelper.client.get(`/v1/databases/${testUser1Database1.id}`).set("Authorization", `Bearer ${sessionToken}`).send();
			expect(checkStatusCode).toEqual(HttpStatus.NOT_FOUND);
		});

		test("Given user with 'admin' role, When deleting their own database, Then the database should be deleted", async () => {
			const sessionToken = await testHelper.getSessionToken(testAdminUser1.id);

			const { statusCode } = await testHelper.client.delete(`/v1/databases/${testAdminUser1Database1.id}`).set("Authorization", `Bearer ${sessionToken}`).send();
			expect(statusCode).toEqual(HttpStatus.OK);

			const { statusCode: checkStatusCode } = await testHelper.client.get(`/v1/databases/${testAdminUser1Database1.id}`).set("Authorization", `Bearer ${sessionToken}`).send();
			expect(checkStatusCode).toEqual(HttpStatus.NOT_FOUND);
		});

		test("Given user with 'admin' role, When deleting a different user database, Then the database should be deleted", async () => {
			const sessionToken = await testHelper.getSessionToken(testAdminUser1.id);

			const { statusCode } = await testHelper.client.delete(`/v1/databases/${testUser1Database1.id}`).set("Authorization", `Bearer ${sessionToken}`).send();
			expect(statusCode).toEqual(HttpStatus.OK);

			const { statusCode: checkStatusCode } = await testHelper.client.get(`/v1/databases/${testUser1Database1.id}`).set("Authorization", `Bearer ${sessionToken}`).send();
			expect(checkStatusCode).toEqual(HttpStatus.NOT_FOUND);
		});
	});

	// Testing auth & user permissions work.
	describe("Authentication & Permissions", () => {
		test("Given unauthenticated user, When deleting database, Then response should be '401 - unauthorised'", async () => {
			const { body, statusCode } = await testHelper.client.delete(`/v1/databases/${testUser1Database1.id}`).send();

			expectUnauthorized(body, statusCode);
		});

		test("Given user with 'user' role, When deleting a different users database, Then response should be '403 - forbidden'", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			const { statusCode, body } = await testHelper.client.delete(`/v1/databases/${testAdminUser1Database1.id}`).set("Authorization", `Bearer ${sessionToken}`).send();

			expectForbidden(body, statusCode);
		});
	});

	describe("Logical Validation", () => {
		test("When deleting database with invalid id, Then response should be '400 - bad request'", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			const { body, statusCode } = await testHelper.client.delete("/v1/databases/random").set("Authorization", `Bearer ${sessionToken}`).send();

			expectBadRequest(body, statusCode);
		});

		test("When attempting to delete a none existent database, Then response should be '404 - not found'", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);

			const { body, statusCode } = await testHelper.client.delete("/v1/databases/b283f9e5-f386-4503-abc3-a31729f333e1").set("Authorization", `Bearer ${sessionToken}`).send({});

			expectNotFound(body, statusCode, ErrorIdentifiers.RESOURCE_NOT_FOUND);
		});
	});
});
