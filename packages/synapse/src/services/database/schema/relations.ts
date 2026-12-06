import { relations } from "drizzle-orm/relations";
import { users, vaults } from "./schema.js";

export const vaultsRelations = relations(vaults, ({ one, many }) => ({
	user: one(users, {
		fields: [vaults.ownerId],
		references: [users.id],
	})
}));

export const usersRelations = relations(users, ({ many }) => ({
	vaults: many(vaults),
}));
