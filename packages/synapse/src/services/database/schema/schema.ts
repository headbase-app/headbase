import { pgTable, uuid, boolean, timestamp, varchar, foreignKey, text, pgEnum } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { relations } from "drizzle-orm/relations";

export const userRoles = pgEnum("user_roles", ["user", "admin"]);

export const settings = pgTable("settings", {
	id: uuid()
		.primaryKey()
		.default(sql`uuid_generate_v4()`),
	registrationEnabled: boolean("registration_enabled").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
});

export const users = pgTable("users", {
	id: uuid()
		.primaryKey()
		.default(sql`uuid_generate_v4()`),
	email: varchar({ length: 100 }).notNull(),
	displayName: varchar("display_name", { length: 50 }).notNull(),
	passwordHash: varchar("password_hash", { length: 100 }).notNull(),
	verifiedAt: timestamp("verified_at", { withTimezone: true, mode: "string" }),
	firstVerifiedAt: timestamp("first_verified_at", { withTimezone: true, mode: "string" }),
	role: userRoles().default("user").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
	databases: many(databases),
}));

export const sessions = pgTable(
	"sessions",
	{
		token: varchar({ length: 64 }).primaryKey(),
		id: uuid()
			.notNull()
			.default(sql`uuid_generate_v4()`),
		userId: uuid("user_id").notNull(),
		expiresAt: timestamp("expires_at", { withTimezone: true, mode: "string" }).notNull(),
	},
	(table) => [
		foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "sessions_user",
		}).onDelete("cascade"),
	],
);

export const sessionsRelations = relations(sessions, ({ one }) => ({
	user: one(users, {
		fields: [sessions.userId],
		references: [users.id],
	}),
}));

export const databases = pgTable(
	"databases",
	{
		ownerId: uuid("owner_id").notNull(),
		id: uuid().primaryKey(),
		name: varchar({ length: 100 }).notNull(),
		protectedEncryptionKey: varchar("protected_encryption_key", { length: 500 }).notNull(),
		protectedData: text("protected_data"),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
		deletedAt: timestamp("deleted_at", { withTimezone: true, mode: "string" }),
	},
	(table) => [
		foreignKey({
			columns: [table.ownerId],
			foreignColumns: [users.id],
			name: "database_owner",
		}).onDelete("cascade"),
	],
);

export const databasesRelations = relations(databases, ({ one, many }) => ({
	user: one(users, {
		fields: [databases.ownerId],
		references: [users.id],
	}),
}));

export const schema = {
	settings,
	users,
	databases
} as const;
