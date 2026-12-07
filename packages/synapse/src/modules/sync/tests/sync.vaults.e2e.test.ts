import { describe, test, beforeAll, beforeEach, afterAll, expect, afterEach } from "vitest";
import { Server } from "node:http";
import testSocket from "superwstest";

import { TestHelper } from "@testing/test-helper.js";
import { testUser1 } from "@testing/data/users.js";
import { exampleDatabase1 } from "@testing/data/databases.js";

let server: Server;
const testHelper = new TestHelper();
beforeAll(async () => {
	await testHelper.beforeAll();
});
afterAll(async () => {
	await testHelper.afterAll();
});
beforeEach(async () => {
	await testHelper.beforeEach();
	server = testHelper.server.listen(42100);
});
afterEach(() => {
	server.close();
});

describe.todo("Sync Module - Vault Events", () => {
	describe("/v1/sync [WEBSOCKET]", () => {
		test("When a vault is created by the same user with different sessions, an event should be received", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);
			const sessionToken2 = await testHelper.getSessionToken(testUser1.id);

			const { body } = await testHelper.client.get("/v1/sync/ticket").set("Authorization", `Bearer ${sessionToken}`).send();

			const protocol = `headbase.ticket.${body.ticket}`;

			await testSocket(server)
				.ws("/v1/sync", [protocol])
				.set("Origin", "http://localhost:42101") // todo: flaky on hardcoded values
				.expectJson({ type: "welcome" })
				.exec(async () => {
					// Create example vault
					await testHelper.client
						.post("/v1/vaults")
						.set("Authorization", `Bearer ${sessionToken2}`)
						.send({ ...exampleDatabase1, ownerId: testUser1.id });
				})
				.expectJson((event) => {
					expect(event).toEqual(
						expect.objectContaining({
							type: "vault-create",
							detail: {
								// todo: session id should be removed before emitting to clients?
								sessionId: expect.any(String),
								vault: {
									...exampleDatabase1,
									ownerId: testUser1.id,
								},
							},
						}),
					);
				});
		});

		test("When a vault is created by the same user using the same session, no event should be received", async () => {
			const sessionToken = await testHelper.getSessionToken(testUser1.id);
			const { body } = await testHelper.client.get("/v1/sync/ticket").set("Authorization", `Bearer ${sessionToken}`).send();

			const protocol = `headbase.ticket.${body.ticket}`;
			await testSocket(server)
				.ws("/v1/sync", [protocol])
				.set("Origin", "http://localhost:42101") // todo: flaky on hardcoded values
				.expectJson({ type: "welcome" })
				.exec((ws) => {
					ws.addEventListener("message", () => {
						throw new Error("Unexpectedly received message");
					});
				})
				// No event should be received after the next request, so add a listener now to fail the test if that occurs.
				.exec((ws) => {
					ws.on("message", () => {
						throw new Error("Unexpectedly received message");
					});
				})
				.exec(async () => {
					// Create example vault
					await testHelper.client
						.post("/v1/vaults")
						.set("Authorization", `Bearer ${sessionToken}`)
						.send({ ...exampleDatabase1, ownerId: testUser1.id });
				})
				// We wait just to make sure that the event is not going to be returned
				.wait(2000);
		});
	});
});
