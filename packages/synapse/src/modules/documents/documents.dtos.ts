import z from "zod";
import {DocumentWithDatabaseDto} from "@headbase-app/cells";

export const DocumentWithOwnership = DocumentWithDatabaseDto.extend({
	ownerId: z.uuid()
})
export type DocumentWithOwnership = z.infer<typeof DocumentWithOwnership>
