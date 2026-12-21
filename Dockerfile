# FASTR Deck Builder — one container with everything the app needs.
#
#   docker build -t fastr-deck-builder .
#   docker compose up -d          (see docker-compose.yml and web-app/DEPLOY.md)
#
# The image keeps the repository layout (/app/web-app, /app/core_content, …)
# because the server finds the slide library relative to its own folder.
# Everything the app writes goes to /data (a volume): database, uploaded
# pictures, imported slides, exports.

# ── Build ────────────────────────────────────────────────────────────────────
FROM node:20-bookworm-slim AS build
WORKDIR /app/web-app

# No lock files are kept in git; install as Render does.
COPY web-app/package.json ./
RUN npm install --no-audit --no-fund
COPY web-app/client/package.json ./client/
RUN cd client && npm install --no-audit --no-fund

COPY web-app/ ./
RUN npm run build && npm prune --omit=dev

# ── Run ──────────────────────────────────────────────────────────────────────
FROM node:20-bookworm-slim

# Chromium renders PDFs (Marp); LibreOffice re-saves PowerPoint files so
# PowerPoint opens them without a repair prompt; curl is for the health check.
RUN apt-get update && apt-get install -y --no-install-recommends \
      chromium libreoffice-impress fonts-liberation fontconfig curl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Slide fonts (GFF brand): Poppins and Inter, from Google Fonts, pinned.
ARG GFONTS=https://raw.githubusercontent.com/google/fonts/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/ofl
RUN mkdir -p /usr/share/fonts/truetype/fastr && cd /usr/share/fonts/truetype/fastr \
    && for w in Regular Italic Medium SemiBold Bold BoldItalic; do \
         curl -fsSLo "Poppins-$w.ttf" "$GFONTS/poppins/Poppins-$w.ttf"; done \
    && curl -fsSLo Inter.ttf "$GFONTS/inter/Inter%5Bopsz,wght%5D.ttf" \
    && curl -fsSLo Inter-Italic.ttf "$GFONTS/inter/Inter-Italic%5Bopsz,wght%5D.ttf" \
    && fc-cache -f

ENV NODE_ENV=production \
    PORT=3001 \
    STORAGE_DIR=/data \
    DATABASE_PATH=/data/workshops.db \
    CHROME_PATH=/usr/bin/chromium \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium \
    PUPPETEER_SKIP_DOWNLOAD=true

WORKDIR /app
# Slide library, templates, pictures, handouts and the app's own source files
# (the server reads deck templates and brand CSS from there).
# Owned by the app's user, so files kept private on the build machine are still readable.
COPY --chown=node:node . .
COPY --from=build --chown=node:node /app/web-app/dist ./web-app/dist
COPY --from=build --chown=node:node /app/web-app/node_modules ./web-app/node_modules

RUN mkdir -p /data && chown node:node /data
USER node
VOLUME /data
EXPOSE 3001
HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
  CMD curl -fs http://localhost:3001/api/health || exit 1

WORKDIR /app/web-app
CMD ["node", "dist/server/index.js"]
