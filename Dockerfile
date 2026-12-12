FROM oven/bun:1 AS frontend-build

WORKDIR /app
COPY package.json bun.lock ./
COPY frontend/package.json frontend/
COPY packages/react-email/package.json packages/react-email/
RUN bun ci

COPY frontend/ frontend/
ARG VITE_API_URL=
ENV VITE_API_URL=${VITE_API_URL}
RUN bun run --filter frontend build \
    && test -s backend/app/frontend/index.html

FROM python:3.14-slim AS backend-build

WORKDIR /app
COPY --from=ghcr.io/astral-sh/uv:0.9.26 /uv /bin/
COPY .python-version pyproject.toml uv.lock ./
COPY backend/pyproject.toml backend/
RUN --mount=type=cache,target=/root/.cache/uv \
    UV_LINK_MODE=copy uv sync --frozen --package app --no-dev --no-install-project

FROM python:3.14-slim AS production

ENV FASTAPI_ENV=production \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONPATH=/app/backend \
    PATH="/app/.venv/bin:${PATH}"

RUN groupadd --system app && useradd --system --gid app app

WORKDIR /app/backend
COPY --from=backend-build /app/.venv /app/.venv
COPY backend/pyproject.toml backend/alembic.ini ./
COPY backend/scripts/prestart.sh scripts/prestart.sh
COPY backend/app/ app/
COPY --from=frontend-build /app/backend/app/frontend/ app/frontend/

USER app
EXPOSE 8000
HEALTHCHECK --interval=10s --timeout=5s --start-period=15s --retries=5 \
    CMD ["python", "-c", "from urllib.request import urlopen; urlopen('http://127.0.0.1:8000/api/v1/utils/health-check/', timeout=3).close()"]
CMD ["fastapi", "run", "--host", "0.0.0.0", "--workers", "4"]
