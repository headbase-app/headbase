import {z} from "zod";
import {ResourceListingParams} from "../common/listings.js";

export const UsersURLParams = z.object({
  userId: z.uuid("userId must be a uuid"),
}).strict();
export type UsersURLParams = z.infer<typeof UsersURLParams>;

export const UsersListingParams = ResourceListingParams
export type UsersListingParams = z.infer<typeof UsersListingParams>
