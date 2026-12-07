import {z} from "zod";
import {createIdField, createDateField, ProtectedDataField} from "../common/fields.js";

export const DatabaseDto = z.object({
	id: createIdField(),
	name: z.string()
		.min(1, "name must be at least 1 character.")
		.max(100, "name can't be over 100 characters."),
	protectedEncryptionKey: z.string()
		.min(1, "protectedEncryptionKey must be at least 1 character.")
		.max(500, "protectedEncryptionKey can't be over 500 characters."), // todo: should there be a max length at all?
	protectedData: ProtectedDataField.nullable(),
	ownerId: createIdField('ownerId'),
	createdAt: createDateField('createdAt'),
	updatedAt: createDateField('updatedAt'),
	deletedAt: createDateField('deletedAt').nullable(),
}).strict()
export type DatabaseDto = z.infer<typeof DatabaseDto>;

export const UpdateDatabaseDto = DatabaseDto
	.pick({name: true, protectedEncryptionKey: true, protectedData: true})
	.partial();
export type UpdateDatabaseDto = z.infer<typeof UpdateDatabaseDto>;

export const CreateLocalDatabaseDto = DatabaseDto
	.pick({name: true, protectedEncryptionKey: true, protectedData: true})
	.partial();
export type CreateLocalDatabaseDto = z.infer<typeof CreateLocalDatabaseDto>;
