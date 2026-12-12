# Repository Guidelines

## Project Structure

- `backend/app/` contains the FastAPI app. Add endpoints under `api/routes/`, SQLModel models in `models.py`, CRUD helpers in `crud.py`, and Alembic revisions under `alembic/versions/`.
- `frontend/src/` contains the React and TypeScript app, including TanStack Router routes, shared components, and the generated API client in `client/`. Put static assets in `frontend/public/`.
- Edit email templates in `packages/react-email/emails/` and regenerate backend HTML with `bun run email:export`.

## External PostgreSQL

Use an externally provisioned PostgreSQL instance for development, tests, migrations, and production. Set `DATABASE_URL` at runtime using `postgresql://USER:PASSWORD@HOST:PORT/DBNAME`. Never start a local database with Compose, shell commands, or project scripts. Use a dedicated external database for tests because the suite deletes its test data. Keep credentials out of source control and the Docker build context.

## Local Development and Build

- Bind all service listeners and published ports to `0.0.0.0`. Use a hostname or an interface address to connect to the service.
- Start Mailpit from the root with `docker compose up -d --no-deps mailpit`.
- With Python 3.14, run `uv sync`, `uv run bash scripts/prestart.sh` (migrate and seed), and `uv run fastapi dev --host 0.0.0.0` (port 8000) from `backend/`.
- From the root, run `bun install` and `bun run dev` (Vite on port 5173). In `frontend/`, run `bun run build` to type-check and build into `backend/app/frontend/`.
- After OpenAPI changes, run `bash scripts/generate-client.sh` from the root and commit the generated client.

## Deployment

- Keep the default production build in the root `Dockerfile`. The image selects production mode, runs as a non-root user, and checks `/api/v1/utils/health-check/`. Build the frontend in the image and copy it to `backend/app/frontend/`.
- Use `compose.yml` for shared services, `compose.override.yml` for development reload and tools, and `compose.deploy.yml` for production HTTPS and runtime configuration. Keep local defaults in `.env` and deployment placeholders in `.env.production.example`.
- Use runtime configuration to supply production credentials and the external database URL. Run migrations and seeding through `backend/scripts/prestart.sh` before starting the application. Verify development startup, production image health, and the frontend served at `/` when deployment settings change.
- Keep runnable development, production build, container startup, and health commands in the README.

## Coding Style

Use four spaces and snake_case for Python functions, and two spaces and PascalCase component names for React. Ruff formats and lints Python, mypy and ty check types, and Biome checks the frontend. Run `uv run prek run --all-files` from the root.

## Testing

- Add pytest cases in `backend/tests/**/test_*.py`. With the external test database prepared, run `uv run bash scripts/test.sh` from `backend/`. CI requires 90% backend coverage.
- Put Playwright specs in `frontend/tests/*.spec.ts`. With the local API and Mailpit running, run `bun run test` from `frontend/`.

## Website Language

Default to Simplified Chinese (`zh-CN`). Localize interface text, validation, and user-facing errors. Set HTML `lang="zh-CN"`.

## Commits and Pull Requests

Use short, descriptive subjects. Git history contains the initial commit and automated dependency bumps. Keep PRs focused, summarize changes and test results, and reference related issues. Open a GitHub Discussion before major changes. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Agent Instructions

Use codebase-memory-mcp first for code discovery. Index the repository if needed and start with `search_graph`. For business concurrency, use conditional updates, version checks, unique constraints, or leases with increasing fencing tokens. Never use `SELECT ... FOR UPDATE` or its variants. Check affected row counts and handle conflicts explicitly. Test idempotency, stale worker rejection, failure without watermark advancement, and tenant isolation.
