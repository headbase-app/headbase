import {z} from "zod";

export const ServerInfoDto = z.object({
  version: z.string(),
  registrationEnabled: z.boolean(),
  limits: z.object({
    usersMaxDatabases: z.number().int(),
  })
}).strict()
export type ServerInfoDto = z.infer<typeof ServerInfoDto>;
