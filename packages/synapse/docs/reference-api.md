# Synapse API Reference
An overview of the HTTP API and WebSocket events provided by the Synapse server.

**Contents**
- General
  - Errors
  - Authentication
- HTTP API Reference
  - Root
    - `/ [GET]`
    - `/v1 [GET]`
  - Server Management
    - `/v1/server/info [GET]`
    - `/v1/server/health [GET]`
    - `/v1/server/settings [GET]`
    - `/v1/server/settings [PATCH]`
  - Users
    - `/v1/users [POST]`
    - `/v1/users [GET]`
    - `/v1/users/:userId [GET]`
    - `/v1/users/:userId [PATCH]`
    - `/v1/users/:userId [DELETE]`
  - Auth
    - `/v1/auth/login [POST]`
    - `/v1/auth/logout [POST]`
    - `/v1/auth/check [GET]`
    - `/v1/auth/verify-email [GET]`
    - `/v1/auth/verify-email [POST]`
    - `/v1/auth/change-email [GET]` - NOT IMPLEMENTED YET
    - `/v1/auth/change-email [POST]` - NOT IMPLEMENTED YET
    - `/v1/auth/reset-password [GET]` - NOT IMPLEMENTED YET
    - `/v1/auth/reset-password [POST]` - NOT IMPLEMENTED YET
  - Databases
    - `/v1/databases [POST]`
    - `/v1/databases [GET]`
    - `/v1/databases/:databaseId [GET]`
    - `/v1/databases/:databaseId [PATCH]`
    - `/v1/databases/:databaseId [DELETE]`
  - Documents
    - `/v1/documents [POST]`
    - `/v1/documents [GET]`
    - `/v1/documents/:documentId [GET]`
    - `/v1/documents/:documentId [DELETE]`
- Websockets
  - `/v1/sync [WEBSOCKET]`

## General

### Errors
All errors will be returned with the appropriate HTTP status code and the following JSON structure:

```json5
{
  "statusCode": 404, // a copy of the HTTP status code.
  "identifier": "resource-not-found", // an identifier for the specific error.
  "message": "An error occurred.", // a message explaining the error, for developers not users.
  "context": null // an optional property of any type which may contain extra information about why the error occurred.
}
```

### Authentication
Most API requests require you to be authenticated (and of course authorised) to perform the action.
The server uses session tokens for this, which are fetched via `/v1/auth/login [POST]`.

The session token must then be included as a bearer token in the `Authorization` header of all requests:

```bash
curl https://example.com/v1/databases -H "Authorization: Bearer <session-token>"
```

## HTP API Reference

### Root

#### `/ [GET]`
A root endpoint which returns a welcome message.

This endpoint provides a basic way to check the server is running and perform a lightweight uptime/health check, however there is also the dedicated endpoint `/v1/server/health [GET]` designed for health checking too.

**Example Request**
```bash
curl "https://example.com"
```

**Example Response**
```json
{
	"message": "Welcome to the Headbase Synapse server. For more details, see https://github.com/headbase-app/headbase"
}
```


#### `/v1 [GET]`
Identical to `/ [GET]` described above.

### Server Management

#### `/v1/server/info [GET]`
Fetch information about the server such as if registration is enabled, configured user limits etc.

#### `/v1/server/health [GET]`
Fetch server health information. This includes checking service health such as database connections. For a more basic uptime check, consider polling the root endpoints `/ [GET]` or `/v1 [GET]` instead.

#### `/v1/server/settings [GET]`
**Requires authentication and admin role**

Fetch server settings.

#### `/v1/server/settings [PATCH]`
**Requires authentication and admin role**

Update server settings.

### Users
#### `/v1/users [POST]`
#### `/v1/users/:userId [GET, PATCH, DELETE]`

### Auth
#### `/v1/auth/login [POST]`
#### `/v1/auth/logout [POST]`
- `/v1/auth/check [GET]`
- `/v1/auth/verify-email [GET, POST]`
- `/v1/auth/change-email [GET, POST]` - NOT IMPLEMENTED YET
- `/v1/auth/reset-password [GET, POST]` - NOT IMPLEMENTED YET

### Databases
- `/v1/databases [GET, POST]`
- `/v1/databases/:databaseId [GET, PATCH, DELETE]`

### Document Versions
- `/v1/versions [GET, POST]`
- `/v1/versions/:vid [GET, DELETE]`

## Websockets

### `/v1/sync [WEBSOCKET]`
