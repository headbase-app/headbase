import { VaultDto } from "@headbase-app/contracts";

/**
 * Test vaults.
 * These can be used to for testing, and will be seeded before every test run.
 */
export const testVault1: VaultDto = {
	id: "ad5a85d1-86db-477e-af04-19033ef9c53e",
	displayName: "testVault1",
	protectedEncryptionKey: "protectedEncryptionKey",
	protectedData: "protectedData",
	createdAt: "2022-07-11T18:17:43.784Z",
	updatedAt: "2022-07-11T18:20:32.482Z",
	deletedAt: null,
};

export const testVault2: VaultDto = {
	id: "c5367e62-ce94-4a14-950e-297a68bbf73b",
	displayName: "testVault2",
	protectedEncryptionKey: "protectedEncryptionKey",
	protectedData: null,
	createdAt: "2022-07-11T18:17:43.784Z",
	updatedAt: "2022-07-11T18:20:32.482Z",
	deletedAt: null,
};

export const testVault3: VaultDto = {
	id: "41eecc22-a0b6-4734-96be-e4003ea7132d",
	displayName: "testVault3",
	protectedEncryptionKey: "protectedEncryptionKey",
	protectedData: "protectedData",
	createdAt: "2022-07-11T18:17:43.784Z",
	updatedAt: "2022-07-11T18:20:32.482Z",
	deletedAt: null,
};

/**
 * Example vaults.
 * These can be used for vault creation tests etc.
 * They will not be seeded before every test, but will be removed during clean up if found.
 */
export const exampleVault1: Omit<VaultDto, "ownerId"> = {
	id: "1391d9d5-831b-4f79-93bd-eaf049993162",
	displayName: "exampleVault1",
	protectedEncryptionKey: "protectedEncryptionKey",
	protectedData: "protectedData",
	createdAt: "2022-07-11T18:17:43.784Z",
	updatedAt: "2022-07-11T18:20:32.482Z",
	deletedAt: null,
};
