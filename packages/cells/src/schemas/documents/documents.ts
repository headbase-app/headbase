import {z} from "zod";

export const DocumentData = z.record(z.string(), z.json())
export type DocumentData = z.infer<typeof DocumentData>

export const DocumentDto = z.object({
	id: z.uuid(),
	vid: z.uuid(),
	type: z.string(),
	data: DocumentData.nullish(),
	blob: z.string().nullish(), // todo: not valid?
	createdAt: z.iso.datetime(),
	updatedAt: z.iso.datetime(),
	deleted: z.boolean().nullish(),
})
export type DocumentDto = z.infer<typeof DocumentDto>;

export const DocumentWithDatabaseDto = DocumentDto.extend({
	databaseId: z.uuid(),
})
export type DocumentWithDatabaseDto = z.infer<typeof DocumentWithDatabaseDto>;
