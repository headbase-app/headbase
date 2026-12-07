import {z} from "zod";

import {ResourceListingParams} from "../common/listings.js";
import {DatabaseDto} from "./databases.js";

export const DatabasesURLParams = z.object({
  databaseId: z.uuid("databaseId must be a uuid"),
}).strict();
export type DatabasesURLParams = z.infer<typeof DatabasesURLParams>;

export const DatabasesParams = ResourceListingParams
export type DatabasesParams = z.infer<typeof DatabasesParams>

export const DatabasesQueryParams = ResourceListingParams.extend({
  ownerIds: z.array(DatabaseDto.shape.ownerId).optional()
}).strict()
export type DatabasesQueryParams = z.infer<typeof DatabasesQueryParams>;
