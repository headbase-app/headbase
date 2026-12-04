import { Sql } from "postgres";
import { testVault1, testVault2, testVault3, exampleVault1 } from "./data/vaults";

export interface ScriptOptions {
	logging: boolean;
	seedItems?: boolean;
}

/**
 * Reset the database to match the predefined test content
 */
export async function resetTestData(sql: Sql<any>, options?: ScriptOptions) {
	if (options?.logging) {
		console.log("Running database reset");
	}

	await clearTestData(sql, options);
	await seedTestData(sql, options);
}

/**
 * Clear the given database of all test data
 */
export async function clearTestData(sql: Sql<any>, options?: ScriptOptions) {
	if (options?.logging) {
		console.log("Running database clear");
	}

	for (const testVault of [testVault1, testVault2, testVault3, exampleVault1]) {
		await sql`delete from vaults where id = ${testVault.id}`;
	}

	if (options?.logging) {
		console.log("Database clear completed");
	}
}

/**
 * Seed the given database with the predefined test content
 */
export async function seedTestData(sql: Sql<any>, options?: ScriptOptions) {
	if (options?.logging) {
		console.log("Running database seed");
	}
	for (const vault of [testVault1, testVault2, testVault3]) {
		await sql`insert into vaults ${sql([vault])}`;
	}

	if (options?.logging) {
		console.log("Database seed completed");
	}
}
