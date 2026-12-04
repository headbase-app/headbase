import { z } from "zod";

import { ObjectDto, VaultDto } from "@headbase-app/contracts";

export const ObjectWithVaultDto = ObjectDto.extend({
	vaultId: VaultDto.shape.id,
}).strict();
export type ObjectWithVaultDto = z.infer<typeof ObjectWithVaultDto>;
