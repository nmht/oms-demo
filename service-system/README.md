# Service-System

This is the central administrative and authorization service for the entire platform. It manages core system resources like stores, users, roles, and permissions, and acts as the source of truth for other microservices that need to make authorization decisions.

## Key Features

- **Resource Management**: Provides CRUD operations for core entities like stores, users, roles, and permissions.
- **Centralized RBAC**: Manages the relationships between users, roles, and permissions.
- **Authorization Provider**: Exposes endpoints for other services (like `service-store`) to query for authorization data, such as resolving a user's permissions or a store's ID.
- **System-Wide Operations**: Handles administrative tasks that affect the entire platform.

## API Endpoints for Inter-Service Communication

This service provides critical data to other microservices. Key endpoints used for this purpose include:

- **Resolve Store ID by Code**:
  - `GET /stores?filter[code]=^<store_code>$&limit=1`
  - Used by `service-store` to convert a human-readable store code into its `ObjectId` for ownership checks.
- **Fetch User Permissions**:
  - `GET /rbac/users/:userId/permissions`
  - Used by `service-store` to get a user's complete list of permissions if they are not provided in the request headers.

## Environment Variables

- `MONGODB_URI_SYSTEM`: The connection string for the system's MongoDB database.
  - Default: `mongodb://root:example@mongodb-system:27017/system_db?authSource=admin`
- `LOG_REQUESTS`: Set to `true` to enable detailed JSON logging for all incoming requests. This is useful for debugging inter-service communication.

## Dependencies

- **Other Microservices**: Services like `service-store` depend on this service to be available for their authorization flows.
- **MongoDB**: The primary data store for all system-level resources.

## Running the Service

This service is managed via the root `docker-compose.yml` file.

```bash
# Run all services, including this one
docker compose up --build -d

# View logs (with LOG_REQUESTS=true for detailed output)
docker compose logs -f service-system
```
