import { ObjectDto, VaultDto } from "@headbase-app/contracts";

export const EventIdentifiers = {
	// Vaults Events
	VAULT_CREATE: "vault-create",
	VAULT_UPDATE: "vault-update",
	VAULT_DELETE: "vault-delete",
	// Object Events
	OBJECTS_CREATE: "objects-create",
	OBJECTS_DELETE: "objects-delete",
} as const;

export interface VaultCreateEvent {
	type: typeof EventIdentifiers.VAULT_CREATE;
	detail: {
		vault: VaultDto;
	};
}
export interface VaultUpdateEvent {
	type: typeof EventIdentifiers.VAULT_UPDATE;
	detail: {
		vault: VaultDto;
	};
}
export interface VaultDeleteEvent {
	type: typeof EventIdentifiers.VAULT_DELETE;
	detail: {
		vault: VaultDto;
	};
}

export interface ObjectCreateEvent {
	type: typeof EventIdentifiers.OBJECTS_CREATE;
	detail: {
		object: ObjectDto;
	};
}
export interface ObjectDeleteEvent {
	type: typeof EventIdentifiers.OBJECTS_DELETE;
	detail: {
		object: ObjectDto;
	};
}

export interface EventMap {
	// Vault events
	[EventIdentifiers.VAULT_CREATE]: VaultCreateEvent;
	[EventIdentifiers.VAULT_UPDATE]: VaultUpdateEvent;
	[EventIdentifiers.VAULT_DELETE]: VaultDeleteEvent;
	// Objects events
	[EventIdentifiers.OBJECTS_CREATE]: ObjectCreateEvent;
	[EventIdentifiers.OBJECTS_DELETE]: ObjectDeleteEvent;
}

export type ServerEvent = VaultCreateEvent | VaultUpdateEvent | VaultDeleteEvent | ObjectCreateEvent | ObjectDeleteEvent;
export type EventIdentifiers = keyof EventMap;
