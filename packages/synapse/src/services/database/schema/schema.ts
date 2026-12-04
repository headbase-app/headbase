import { pgTable, uuid, boolean, timestamp, varchar, foreignKey, text, json } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { relations } from "drizzle-orm/relations";

export const settings = pgTable("settings", {
	id: uuid()
		.primaryKey()
		.default(sql`uuid_generate_v4()`),
	registrationEnabled: boolean().notNull(),
	createdAt: timestamp({ withTimezone: true, mode: "string" }).defaultNow().notNull(),
});

export const vaults = pgTable("vaults", {
	id: uuid().primaryKey(),
	displayName: varchar({ length: 100 }).notNull(),
	protectedEncryptionKey: varchar({ length: 500 }).notNull(),
	protectedData: text(),
	createdAt: timestamp({ withTimezone: true, mode: "string" }).defaultNow().notNull(),
	updatedAt: timestamp({ withTimezone: true, mode: "string" }).defaultNow().notNull(),
	deletedAt: timestamp({ withTimezone: true, mode: "string" }),
});

export const objects = pgTable(
	"objects",
	{
		vaultId: uuid().notNull(),
		spec: text().notNull(),
		type: text().notNull(),
		id: uuid().notNull(),
		versionId: uuid().primaryKey(),
		previousVersionId: uuid(),
		fields: json().notNull(),
		// todo: bytea not defined in package but should exists according to https://orm.drizzle.team/docs/column-types/pg#bytea?
		//blob: bytea().notNull(),
		createdAt: timestamp({ withTimezone: true, mode: "string" }).notNull(),
		createdBy: varchar({ length: 100 }).notNull(),
		updatedAt: timestamp({ withTimezone: true, mode: "string" }).notNull(),
		updatedBy: varchar({ length: 100 }).notNull(),
		deletedAt: timestamp({ withTimezone: true, mode: "string" }),
		deletedBy: varchar({ length: 100 }),
	},
	(table) => [
		foreignKey({
			columns: [table.vaultId],
			foreignColumns: [vaults.id],
			name: "objects_vault",
		}).onDelete("cascade"),
	],
);

export const objectsRelations = relations(objects, ({ one }) => ({
	vault: one(vaults, {
		fields: [objects.vaultId],
		references: [vaults.id],
	}),
}));

export const schema = {
	settings,
	vaults,
	objects,
} as const;
