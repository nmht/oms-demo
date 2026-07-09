# Tegasus Backend Services

A comprehensive, cloud-native microservices backend platform featuring a suite of services with centralized authentication, dedicated databases, and a complete observability stack.

> **📝 Note**: This project contains only backend services and infrastructure. All frontend applications have been moved to a separate project for better separation of concerns and independent deployment.

---

## 🚀 Quick Start

This project uses Docker and Docker Compose with profiles to manage its services. Ensure you have Docker and Docker Compose v2.0+ installed.

### 1. Environment Setup

The system relies on the `STAGE` environment variable. By default, the `docker-compose.yml` uses `${STAGE:-dev}`, so if you don't set it, it automatically runs in the `dev` environment.

If you need to run a different environment (like `production`), set it explicitly:

**PowerShell (Windows):**

```powershell
$env:STAGE="dev"
```

**Bash (Linux/macOS):**

```bash
export STAGE=dev
```

### 2. Run the Full Stack

With the `STAGE` variable set, use the following command to build and run all services. This command uses the required `.env.docker` file for Docker-specific settings.

```bash
docker compose --env-file .env.docker up --build -d
```

### 2. Run Specific Profiles

Use the `--profile` flag to run specific configurations defined in `docker-compose.profiles.yml`.

**Example: Run only the API Gateway**

```bash
docker compose --profile gateway-only up --build -d
```

**Example: Run with Centralized Authentication**

```bash
docker compose --profile centralized-auth up --build -d
```

---

## 📚 Documentation

For detailed information on architecture, deployment, and configuration, please refer to the documents in the `/docs` directory. Key documents include:

-   **[`/docs/project-context.md`](./docs/project-context.md)**: A comprehensive overview of the entire Tegaverse.
-   **`/docs/techniques/service-store-store-code-access.md`**: A deep dive into the store-scoped access and authorization pattern.
-   **`/docs/erds`**: Entity-Relationship Diagrams for the various service databases.

---

## 🛠️ Service Management

All commands should be run from the root of the project.

-   **View service status**: `docker compose ps`
-   **View logs**: `docker compose logs -f [service-name]`
-   **Stop services**: `docker compose down`
-   **Stop and remove data**: `docker compose down --volumes`

_Remember to add the `--profile <profile-name>` flag to these commands if you are running a specific profile._

---

## 🐛 Debugging

### Service Request Logging

To see detailed, structured JSON logs for incoming requests to `service-store`, `service-system`, and `service-booth`, set the following environment variable in your `docker-compose.yml` or `.env` file:

```yaml
LOG_REQUESTS=true
```

With this enabled, you can view the logs for a specific service:

```bash
docker compose logs -f service-store
```

### API Gateway Logging

The API Gateway logs are automatically directed to the console. To view them, run:

```bash
docker compose logs -f api-gateway
```

### Database Inspection

To connect to the MongoDB databases from your host (using MongoDB Compass or similar), you need to expose the ports. Use the `docker-compose.debug.yml` override:

```bash
docker compose -f docker-compose.yml -f docker-compose.profiles.yml --profile base-str -f docker-compose.debug.yml up -d
```

**Port Mappings:**
- **Auth DB**: `localhost:27017`
- **System DB**: `localhost:27018`
- **Store DB**: `localhost:27019`
- **Booth DB**: `localhost:27020`
- ... (Check `docker-compose.db-expose.yml` for more)

Use the credentials: `root` / `example` (auth source: `admin`).

## License

MIT
