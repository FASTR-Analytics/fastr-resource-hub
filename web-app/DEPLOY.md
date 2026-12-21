# Running the Deck Builder on your own server

The Deck Builder runs as one Docker container. The image holds the app, the
slide library, Chromium (for PDF export), LibreOffice (so PowerPoint opens
exported files without a repair prompt) and the Poppins and Inter fonts.
Everything the app writes goes to one folder, `/data`, which must be kept
between restarts.

## What the server needs

- Docker with the Compose plugin.
- 2 GB of memory and 1 CPU. Exports start a browser; 1 GB is too tight.
- About 3 GB of disk for the image, plus room for `/data` (uploaded pictures,
  imported slides, built exports; a few hundred MB is plenty to start).
- A web address with HTTPS in front of the container (a reverse proxy such as
  Caddy or nginx, or a DigitalOcean load balancer), forwarding to port 3001.
  Sign-in only works over HTTPS: the proxy must pass `X-Forwarded-Proto`.

## First start

```bash
git clone https://github.com/FASTR-Analytics/fastr-resource-hub.git
cd fastr-resource-hub
cp deploy.env.example .env      # fill in the settings (below)
docker compose up -d --build
```

The app answers on port 3001; `/api/health` returns 200 when it is up.

## Settings (`.env`)

| Setting | |
|---|---|
| `TEAM_PASSWORD` | The shared sign-in password. Required. |
| `SESSION_SECRET` | A long random string (`openssl rand -hex 32`). Required. |
| `ANTHROPIC_API_KEY` | Turns on the AI assistant. Optional. |
| `ALLOWED_ORIGINS` | The site's web address, for example `https://decks.example.org`. |
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | Leave empty to keep the database as a file in `/data` (fastest). Fill both to use the Turso database the current site uses. |

The image already sets `STORAGE_DIR=/data` and `DATABASE_PATH=/data/workshops.db`.

## Updating

```bash
git pull
docker compose up -d --build
```

Decks, pictures and exports stay in the `deck-data` volume.

## Backups

Back up the `deck-data` volume (it holds the database file when Turso is not
used, and every uploaded picture and imported slide). For example, nightly:

```bash
docker run --rm -v fastr-resource-hub_deck-data:/data -v "$PWD":/backup \
  debian tar czf /backup/deck-data-$(date +%F).tgz -C /data .
```

## Moving from the Render site

The Render site keeps decks in Turso. Either point the new server at the same
Turso database (fill the two Turso settings), or copy the decks into a database
file once and leave Turso empty. Pictures uploaded on Render are not kept there
between restarts, so there is nothing else to copy.
