# Service-Store

This service is responsible for managing all e-commerce-related data, including products, categories, carts, and orders. It enforces a strict, store-scoped multi-tenancy model for all of its resources.

## Key Features

- **Product Management**: CRUD operations for products and product categories.
- **Store-Scoped Access**: All data is partitioned by store code (`sc`). Access is controlled via a combination of public (`pb=true`) and authenticated owner modes.
- **Permission-Based Authorization**: For owner-mode requests, the service authorizes users based on permissions and store ownership, communicating with `service-system` to resolve necessary information.
- **Dynamic Authorization**: It can fetch user permissions and resolve store codes to IDs by making service-to-service calls, reducing the amount of data the API Gateway needs to send.

For a detailed explanation of the access control pattern, see **`/docs/techniques/service-store-store-code-access.md`**.

## Environment Variables

- `MONGODB_URI_STORE`: The connection string for the store-specific MongoDB database.
  - Default: `mongodb://localhost:27017/ecommerce`
- `SERVICE_SYSTEM_URL`: The URL for the `service-system`, used for authorization lookups.
  - Default: `http://service-system:3000`
- `LOG_REQUESTS`: Set to `true` to enable detailed JSON logging for all incoming requests. Useful for debugging.

## Dependencies

- **`service-system`**: Required for authorizing owner-mode requests by resolving store IDs and user permissions.
- **MongoDB**: The primary data store for all e-commerce resources.

## Running the Service

This service is managed via the root `docker-compose.yml` file.

```bash
# Run all services, including this one
docker compose up --build -d

# View logs (with LOG_REQUESTS=true for detailed output)
docker compose logs -f service-store
```
