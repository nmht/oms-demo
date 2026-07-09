# API Gateway (OpenResty/NGINX)

This API Gateway acts as the central entry point for the microservices architecture. It uses OpenResty (a superset of NGINX with Lua scripting capabilities) to handle routing, JWT-based authentication, CORS, rate limiting, and WebSocket proxying.

## Key Features

-   **Service Routing**: Dynamically routes requests to the appropriate backend microservice based on the URL path.
-   **JWT Authentication**: Protects endpoints using JWT validation handled via Lua scripting, centralizing authentication logic.
-   **Header Injection**: Injects user context headers (e.g., `x-user-id`, `x-user-permissions`) for downstream services to consume.
-   **CORS Handling**: Provides a centralized and consistent CORS policy for all services.
-   **WebSocket Proxying**: Proxies WebSocket connections (e.g., for `service-booth`) while maintaining header-based authentication.
-   **Rate Limiting**: Protects backend services from traffic spikes.

## Configuration

-   **`nginx.conf`**: The main configuration file. It defines global settings, server blocks, and includes location-specific configurations.
-   **`locations/*.conf`**: Each backend service has its own configuration file in this directory, defining its upstream and routing rules.
-   **`lua/jwt_auth.lua`**: The Lua script responsible for JWT validation and injecting user headers.

## Logging

The gateway's logs are configured to output directly to the console, making them easily accessible through Docker.

-   **Access Log**: Redirected to `/dev/stdout`.
-   **Error Log**: Redirected to `/dev/stderr`.

To view the live logs, run the following command from the project root:

```bash
docker compose logs -f api-gateway
```

## Running the Gateway

This service is managed via the root `docker-compose.yml` file and is included in the default profile.

```bash
# Run all services, including the gateway
docker compose up --build -d

# To run only the gateway and its direct dependencies
docker compose --profile gateway-only up --build -d
```
