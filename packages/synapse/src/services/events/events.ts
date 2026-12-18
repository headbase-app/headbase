import {DatabaseDto, DocumentDto, UserDto} from "@headbase-app/cells";

export const EventIdentifiers = {
	// Auth Events
	AUTH_LOGIN: "auth-login",
	AUTH_LOGOUT: "auth-logout",
	// User Events
	USER_CREATE: "user-create",
	USER_UPDATE: "user-update",
	USER_DELETE: "user-delete",
	// Database Events
	DATABASE_CREATE: "database-create",
	DATABASE_UPDATE: "database-update",
	DATABASE_DELETE: "database-delete",
	// Database Events
	DOCUMENT_CREATE: "document-create",
	DOCUMENT_DELETE: "document-delete",
	DOCUMENT_PURGE: "document-purge",
} as const;

export interface AuthLoginEvent {
	type: typeof EventIdentifiers.AUTH_LOGIN;
	detail: {
		userId: string;
		sessionId: string;
	};
}
export interface AuthLogoutEvent {
	type: typeof EventIdentifiers.AUTH_LOGOUT;
	detail: {
		userId: string;
		sessionId: string;
	};
}

export interface UserCreateEvent {
	type: typeof EventIdentifiers.USER_CREATE;
	detail: {
		user: UserDto;
	};
}
export interface UserUpdateEvent {
	type: typeof EventIdentifiers.USER_UPDATE;
	detail: {
		sessionId: string;
		user: UserDto;
	};
}
export interface UserDeleteEvent {
	type: typeof EventIdentifiers.USER_DELETE;
	detail: {
		sessionId: string;
		userId: string;
	};
}

export interface DatabaseCreateEvent {
	type: typeof EventIdentifiers.DATABASE_CREATE;
	detail: {
		sessionId: string;
		database: DatabaseDto;
	};
}
export interface DatabaseUpdateEvent {
	type: typeof EventIdentifiers.DATABASE_UPDATE;
	detail: {
		sessionId: string;
		database: DatabaseDto;
	};
}
export interface DatabaseDeleteEvent {
	type: typeof EventIdentifiers.DATABASE_DELETE;
	detail: {
		sessionId: string;
		databaseId: string;
		ownerId: string; // This is required to allow consumers to know what users to inform of this action
	};
}


export interface DocumentCreateEvent {
	type: typeof EventIdentifiers.DOCUMENT_CREATE;
	detail: {
		sessionId: string;
		databaseId: string;
		document: DocumentDto;
	};
}
export interface DocumentDeleteEvent {
	type: typeof EventIdentifiers.DOCUMENT_DELETE;
	detail: {
		sessionId: string;
		databaseId: string;
		document: DocumentDto;
	};
}
export interface DocumentPurgeEvent {
	type: typeof EventIdentifiers.DOCUMENT_PURGE;
	detail: {
		sessionId: string;
		databaseId: string;
		documentId: string;
	};
}

export interface EventMap {
	// Auth events
	[EventIdentifiers.AUTH_LOGIN]: AuthLoginEvent;
	[EventIdentifiers.AUTH_LOGOUT]: AuthLogoutEvent;
	// User events
	[EventIdentifiers.USER_CREATE]: UserCreateEvent;
	[EventIdentifiers.USER_UPDATE]: UserUpdateEvent;
	[EventIdentifiers.USER_UPDATE]: UserUpdateEvent;
	// Database events
	[EventIdentifiers.DATABASE_CREATE]: DatabaseCreateEvent;
	[EventIdentifiers.DATABASE_UPDATE]: DatabaseUpdateEvent;
	[EventIdentifiers.DATABASE_DELETE]: DatabaseDeleteEvent;
	// Document events
	[EventIdentifiers.DOCUMENT_CREATE]: DocumentCreateEvent;
	[EventIdentifiers.DOCUMENT_DELETE]: DocumentDeleteEvent;
	[EventIdentifiers.DOCUMENT_PURGE]: DocumentPurgeEvent;
}

export type ServerEvent =
	| AuthLoginEvent
	| AuthLogoutEvent
	| UserCreateEvent
	| UserUpdateEvent
	| UserDeleteEvent
	| DatabaseCreateEvent
	| DatabaseUpdateEvent
	| DatabaseDeleteEvent
	| DocumentCreateEvent
	| DocumentDeleteEvent
	| DocumentPurgeEvent
export type EventIdentifiers = keyof EventMap;

export type ExternalServerEvent = UserUpdateEvent | UserDeleteEvent | DatabaseCreateEvent | DatabaseUpdateEvent | DatabaseDeleteEvent | DocumentCreateEvent |  DocumentDeleteEvent | DocumentPurgeEvent;
