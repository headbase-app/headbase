import { DatabaseDto } from "@headbase-app/cells";
import { testAdminUser1, testUser1 } from "./users.js";

/**
 * Test databases.
 * These can be used to for any testing, and will be seeded before every test run.
 */

export const testUser1Database1: DatabaseDto = {
	id: "ad5a85d1-86db-477e-af04-19033ef9c53e",
	ownerId: testUser1.id,
	name: "testUser1Database1",
	protectedEncryptionKey: "protectedEncryptionKey",
	protectedData: "protectedData",
	createdAt: "2022-07-11T18:17:43.784Z",
	updatedAt: "2022-07-11T18:20:32.482Z",
	deletedAt: null,
};

export const testUser1Database2: DatabaseDto = {
	id: "c5367e62-ce94-4a14-950e-297a68bbf73b",
	ownerId: testUser1.id,
	name: "testUser1Database2",
	protectedEncryptionKey: "protectedEncryptionKey",
	protectedData: null,
	createdAt: "2022-07-11T18:17:43.784Z",
	updatedAt: "2022-07-11T18:20:32.482Z",
	deletedAt: null,
};

export const testAdminUser1Database1: DatabaseDto = {
	id: "41eecc22-a0b6-4734-96be-e4003ea7132d",
	ownerId: testAdminUser1.id,
	name: "testAdminUser1Database1",
	protectedEncryptionKey: "protectedEncryptionKey",
	protectedData: "protectedData",
	createdAt: "2022-07-11T18:17:43.784Z",
	updatedAt: "2022-07-11T18:20:32.482Z",
	deletedAt: null,
};

/**
 * Example databases.
 * These can be used for database creation tests etc.
 * They will not be seeded before every test, but will be cleaned up if found.
 */

export const exampleDatabase1: Omit<DatabaseDto, "ownerId"> = {
	id: "1391d9d5-831b-4f79-93bd-eaf049993162",
	name: "exampleDatabase1",
	protectedEncryptionKey: "protectedEncryptionKey",
	protectedData: "protectedData",
	createdAt: "2022-07-11T18:17:43.784Z",
	updatedAt: "2022-07-11T18:20:32.482Z",
	deletedAt: null,
};
