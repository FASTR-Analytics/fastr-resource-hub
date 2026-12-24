# Self-hosting with Docker

Single container: Node 20 (Express API + built React client), Chromium for
Marp PDF export, LibreOffice for the PPTX round trip, Poppins/Inter installed
system-wide. All writable state is under `/data`.

## Requirements

- Docker + Compose plugin
- 2 GB RAM, 1 vCPU. Measured peak during PPTX/PDF export: 1.4-1.7 GB. With a
  1 GB limit the LibreOffice round trip is OOM-killed and PPTX files ship
  without it (PowerPoint may then offer to repair them).
- ~2.5 GB disk for the image (0.7 GB download; built and tested on amd64 and
  arm64), plus `/data`
- TLS-terminating reverse proxy to `:3001`. Session cookies are `secure` in
  production and the app sets `trust proxy 1`, so the proxy must send
  `X-Forwarded-Proto: https`.

## Run

```bash
cp deploy.env.example .env
docker compose up -d --build
```

Health check: `GET /api/health`.

## Environment

| Variable | |
|---|---|
| `TEAM_PASSWORD` | Required |
| `SESSION_SECRET` | Required |
| `ALLOWED_ORIGINS` | Public origin(s), comma-separated (CORS) |
| `ANTHROPIC_API_KEY` | Optional; without it the AI endpoints return 500 |
| `AI_MODEL` | Optional; Claude model for every AI route (default `claude-sonnet-4-6`) |
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | Optional; unset = libsql file at `DATABASE_PATH` |

Set in the image: `NODE_ENV=production`, `PORT=3001`, `STORAGE_DIR=/data`,
`DATABASE_PATH=/data/workshops.db`.

`/data` layout: `workshops.db`, `workshops/<id>/assets/` (uploads),
`external/` and `imports/` (imported PDFs/PPTX), `outputs/` (build artifacts,
disposable). Paths are defined in `server/services/storagePaths.ts`.

## Update

```bash
git pull && docker compose up -d --build
```

## Backup

Snapshot the `deck-data` volume. With Turso, only the uploads/imports in it
matter; without Turso it also holds the SQLite file. Compose prefixes the
volume with the project name (the checkout's directory name by default):

```bash
docker run --rm -v fastr-resource-hub_deck-data:/data -v "$PWD":/backup \
  debian tar czf /backup/deck-data-$(date +%F).tgz -C /data .
```

## Migrating from Render

The Render service is on the free plan. Render's free web services have an
ephemeral filesystem and cannot attach a disk (Render docs; `render.yaml`
declares one anyway), and even with a disk the server does not set `STORAGE_DIR`, so uploaded
pictures and imported slides do not survive a restart or spin-down. Decks
persist only if the service has the Turso variables set; the repo docs say it
does (database in Tokyo), but this has not been checked against the Render
dashboard. Either reuse those Turso credentials or dump to a local SQLite file
and leave them unset.
