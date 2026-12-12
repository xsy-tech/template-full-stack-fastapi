# Full Stack FastAPI Template

[![Test Docker Compose](../../actions/workflows/test-docker-compose.yml/badge.svg)](../../actions/workflows/test-docker-compose.yml)
[![Test Backend](../../actions/workflows/test-backend.yml/badge.svg)](../../actions/workflows/test-backend.yml)

## Technology Stack and Features

- ⚡ [**FastAPI**](https://fastapi.tiangolo.com) for the Python backend API.
  - 🧰 [SQLModel](https://sqlmodel.tiangolo.com) for the Python SQL database interactions (ORM).
  - 🔍 [Pydantic](https://docs.pydantic.dev), used by FastAPI, for the data validation and settings management.
  - 💾 [PostgreSQL](https://www.postgresql.org) as the SQL database.
- 🚀 [React](https://react.dev) for the frontend.
  - 🧩 Built into the backend application and served by FastAPI on the same domain as the API.
  - 💃 Using TypeScript, hooks, [Vite](https://vitejs.dev), and other parts of a modern frontend stack.
  - 🎨 [Tailwind CSS](https://tailwindcss.com) and [shadcn/ui](https://ui.shadcn.com) for the frontend components.
  - 🤖 An automatically generated frontend client.
  - 🧪 [Playwright](https://playwright.dev) for end-to-end testing.
  - 🦇 Dark mode support.
- ☁️ [FastAPI Cloud](https://fastapicloud.com) for deployment.
- 🐋 [Docker Compose](https://www.docker.com) for local services and self-hosted deployment.
  - 📞 [Traefik](https://traefik.io) as a reverse proxy with automatic HTTPS.
- 🔒 Secure password hashing by default.
- 🔑 JWT (JSON Web Token) authentication.
- 📫 Email-based password recovery.
- ✉️ [React Email](https://react.email) for email templates.
- 📬 [Mailpit](https://mailpit.axllent.org) for local email testing during development.
- ✅ Tests with [Pytest](https://pytest.org).
- 🏭 CI (continuous integration) and CD (continuous deployment) based on GitHub Actions.

### Dashboard Login

![Dashboard login screenshot](img/login.png)

### Dashboard - Admin

![Admin dashboard screenshot](img/dashboard.png)

### Dashboard - Items

![Items dashboard screenshot](img/dashboard-items.png)

### Dashboard - Dark Mode

![Dark mode dashboard screenshot](img/dashboard-dark.png)

### React Email Templates

![Email templates screenshot](img/react-email.png)

### Mailpit - Local Email Testing

![Mailpit screenshot](img/mailpit.png)

### Interactive API Documentation

![API docs](img/docs.png)

## How to Use It

Click the **Use this template** button at the top of this page to create a new repository.

## Backend Development

Backend docs: [backend/README.md](./backend/README.md).

## Frontend Development

Frontend docs: [frontend/README.md](./frontend/README.md).

## Deployment

Use a PostgreSQL instance reachable from the deployment environment. Copy the
production environment example to a private file, then replace the database
URL, signing key, bootstrap credentials, and public frontend URL. The image
builds and serves the React frontend on the same origin as the API.
[Production environment example](./.env.production.example)

From the repository root, build the image and prepare the external database.
Set `FRONTEND_HOST=http://localhost:8000` in the private file for this local
container check.

```bash
docker build -t full-stack-fastapi:production .
docker run --rm --env-file /path/to/fastapi-production.env \
  full-stack-fastapi:production bash scripts/prestart.sh
docker run -d --name fastapi-production --env-file /path/to/fastapi-production.env \
  -p 127.0.0.1:8000:8000 full-stack-fastapi:production
curl --fail --show-error --retry 10 --retry-connrefused http://localhost:8000/api/v1/utils/health-check/
curl --fail --show-error http://localhost:8000/
docker inspect --format '{{.State.Health.Status}}' fastapi-production
```

The health endpoint returns `true`. The root URL serves the built frontend.
The image health check probes HTTP liveness. The preparation command applies
Alembic migrations and creates the first superuser.

FastAPI Cloud deployment. [FastAPI Cloud guide](./deployment.md)

Self-hosted deployment with Traefik and HTTPS. [Docker Compose guide](./deployment-docker-compose.md)

## Development

本模板启动的服务和 Docker 发布端口统一监听 `0.0.0.0`，禁止将 `127.0.0.1` 用作监听地址。浏览器使用 `localhost`、宿主机 IP 或部署域名访问。

Export the URL of an external development database as `DATABASE_URL` before
running the backend. From the repository root, start Mailpit and prepare the database.

```bash
docker compose up -d --no-deps mailpit
(cd backend && uv sync && uv run bash scripts/prestart.sh && uv run fastapi dev --host 0.0.0.0)
```

In a second terminal, run `bun install && bun run dev` from the repository root.
Open <http://localhost:5173>. [Development guide](./development.md)

## Release Notes

Check the file [release-notes.md](./release-notes.md).

## License

The Full Stack FastAPI Template is licensed under the terms of the MIT license.
