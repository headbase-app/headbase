import {z} from "zod";
import {ResourceListingParams} from "../common/listings.js";

export const DocumentsURLParams = z.object({
  documentId: z.uuid("documentId must be a uuid"),
}).strict();
export type DocumentsURLParams = z.infer<typeof DocumentsURLParams>;

export const DocumentsListingParams = ResourceListingParams
export type DocumentsListingParams = z.infer<typeof DocumentsListingParams>
