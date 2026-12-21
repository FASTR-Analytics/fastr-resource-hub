# Self-hosting with Docker

Single container: Node 20 (Express API + built React client), Chromium for
Marp PDF export, LibreOffice for the PPTX round trip, Poppins/Inter installed
system-wide. All writable state is under `/data`.

## Requirements

- Docker + Compose plugin
- 2 GB RAM, 1 vCPU (exports peak ~500 MB; Chromium makes 1 GB tight)
- ~3 GB disk for the image (2.6 GB, arm64/amd64), plus `/data`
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
| `ANTHROPIC_API_KEY` | Optional; AI features off without it |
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
matter; without Turso it also holds the SQLite file.

## Migrating from Render

Production currently uses Turso (Tokyo) with no persistent disk, so there are
no uploads to carry over. Either reuse the Turso credentials or dump to a local
SQLite file and leave them unset.
