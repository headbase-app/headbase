import {z} from "zod";

export const VerifyEmailDto = z.object({
    token: z.jwt("token must be a jwt")
}).strict();
export type VerifyEmailDto = z.infer<typeof VerifyEmailDto>;
