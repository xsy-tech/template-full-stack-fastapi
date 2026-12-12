#! /usr/bin/env bash

set -e
set -x

cd backend
# OpenAPI generation imports settings and does not open a database connection.
DATABASE_URL="${DATABASE_URL:-postgresql://schema.invalid/app}" FASTAPI_ENV=development uv run python -c "import app.main; import json; print(json.dumps(app.main.app.openapi()))" > ../openapi.json
cd ..
mv openapi.json frontend/
bun run --filter frontend generate-client
bun run lint
