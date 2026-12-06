# HTTP API Reference V2
An overview of the HTTP API.

## Errors
Any errors will be returned with the appropriate status code and the following JSON structure:

```json5
{
  "statusCode": 404, // a copy of the HTTP status code.
  "identifier": "resource-not-found", // an identifier for the specific error.
  "message": "An error occurred.", // a message explaining the error, for developers not users.
  "context": null // an optional property of any type which may contain extra information about why the error occurred.
}
```

## Authentication & Authorization
The server does not currently implement any authentication or authorisation, instead a static "server admin secret" is
used to grant access to all server actions and resources.

In future the plan is to support authentication by using public keys to identify bases and then public-private key encryption
for connecting devices to prove ownership of the given base.

## API Reference

### Root
- `/ [GET]`
- `/v1 [GET]`

### Server Management
- `/v1/server/info [GET]`
- `/v1/server/health [GET]`
- `/v1/server/settings [GET, PATCH]`

### Users
- `/v1/users [POST]`
- `/v1/users/:userId [GET, PATCH, DELETE]`

### Auth
- `/v1/auth/login [POST]`
- `/v1/auth/logout [POST]`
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
