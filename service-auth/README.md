# Service-Auth

This is a dedicated authentication microservice built with Express.js. It handles user authentication, session management, and the issuance of JWT tokens that are used to access the rest of the platform's services via the API Gateway.

## Key Features

-   **Local Authentication**: Standard email and password registration and login.
-   **Social Logins**: Integrated support for Google OAuth2, Auth0, and Firebase.
-   **Two-Factor Authentication (2FA)**: Time-based One-Time Password (TOTP) setup and verification.
-   **JWT Management**: Generates and refreshes JSON Web Tokens that are consumed by the API Gateway.
-   **Decoupled User Data**: This service uses mock user data for authentication purposes. The actual user records are managed by `service-system`.

## Architecture

This service is intentionally decoupled from the API Gateway for its primary authentication routes. Users authenticate directly with `service-auth`, and the resulting JWT is then used for all subsequent requests that go through the gateway.

## API Endpoints

-   `POST /auth/register`: Register with email & password.
-   `POST /auth/login`: Login and receive a JWT.
-   `POST /auth/refresh`: Refresh an existing JWT.
-   `GET /auth/google`: Initiate Google OAuth2 login.
-   `POST /auth/firebase`: Authenticate with a Firebase ID token.
-   `POST /auth/2fa/setup`: Set up two-factor authentication.
-   `POST /auth/2fa/verify`: Verify a 2FA token.

## Environment Variables

-   `JWT_SECRET`: The secret key used to sign JWTs. This **must** be identical to the secret used by the API Gateway for token validation.
-   `LOG_REQUESTS`: Set to `true` to enable detailed logging for all incoming requests. (Note: This service does not yet have the structured JSON logger).

## Running the Service

This service is managed via the root `docker-compose.yml` file.

```bash
# Run all services, including this one
docker compose up --build -d

# View logs
docker compose logs -f service-auth
```
