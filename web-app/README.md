# web-app/ — FASTR Deck Builder

A web app for assembling FASTR workshop decks (HTML / PDF / PPTX) from the
shared slide library.

Live at [fastr-resource-hub.onrender.com](https://fastr-resource-hub.onrender.com);
Render deploys it from `main`.

> Longer docs next to this README:
> - **[ABOUT.md](ABOUT.md)**: what the app does and how to use it.
> - **[ARCHITECTURE.md](ARCHITECTURE.md)**: tech stack, data flow, routes, AI tools.
> - **[REDESIGN_PLAN.md](REDESIGN_PLAN.md)**: the December 2026 redesign, what was decided and what is left.
> - **[DEPLOY.md](DEPLOY.md)**: running it on your own server with Docker (`Dockerfile` and `docker-compose.yml` at the repo root).

## Quickstart

```bash
cd web-app
./dev.sh start      # frontend (Vite :5173) + backend (Express/tsx :3001)
./dev.sh restart    # use this after editing CSS — themes are cached at startup
./dev.sh stop
./dev.sh status
```

Tail logs:

```bash
tail -f .logs/backend.log
tail -f .logs/frontend.log
```

Build a single deck from the CLI (no UI):

```bash
npx tsx scripts/build_deck.mts <workshop-id> [pdf|html|md]
npx tsx scripts/build_deck.mts                    # list available workshop ids
```

## Layout

```
web-app/
├── client/         # React frontend (Vite)
│   └── src/features/   # one folder per screen: home, new-deck, workspace,
│                       #   diagram, library, settings, app-shell
├── server/         # Express + tsx (TypeScript)
│   ├── routes/     # API endpoints (workshops, content, export, ai, …)
│   ├── services/   # deckBuilder, pptxGenerator, pdfGenerator, marpService, …
│   ├── shared/     # code the client imports too (diagram model, layouts)
│   └── db/         # Turso in production, SQLite in development
├── scripts/        # one-off helpers (build_deck.mts, …)
├── data/           # local SQLite database (workshops.db)
├── outputs/        # generated decks (md/pdf/pptx)
└── dev.sh          # start/stop/restart/status wrapper
```

## How to add/edit

- **A new render path** (another export format, etc.) → add a service in
  `server/services/` and a route in `server/routes/`. Mirror the patterns in
  `pdfGenerator.ts` / `pptxGenerator.ts`.
- **A new building block** in Add content (a break, divider and so on) → add
  the slide to `templates/` and `templates_fr/`, list it in
  `TEMPLATE_CATEGORIES_BASE` in `server/routes/content.ts` (EN and FR), and
  add its id to `BLOCKS` in `client/src/features/workspace/useDeckLibrary.ts`. Modules come from
  `core_content/` + `_meta.yaml` and `modules.yaml`.
- **A new label on screen** → add it in English and French in
  `client/src/i18n/translations.ts`.
- **A new deck template** → add `server/data/deck-templates/<id>.en.json` and
  `.fr.json`.
- **Theme/CSS changes** → edit `fastr-theme.css` at the repo root (and
  `server/services/deckBrand.css` for the brand layer) and **restart the
  backend** (`./dev.sh restart`); both are read once at process start.

## Gotchas

- The backend caches `fastr-theme.css` at startup. `tsx watch` reloads `.ts`
  changes but **not** CSS — restart after CSS edits.
- `deckBuilder.ts` resolves slide filenames against `core_content/` and
  `core_content_fr/`; both must be in sync (regenerate from `methodology/`
  via `tools/00_extract_slides.py`).
- PPTX layout is computed in code (`pptxGenerator.ts`), independent of the CSS
  theme — chrome/title math lives there too. Update both when changing visual
  conventions.
- The compact auto-tier (overflow rescue) reads `tools/overflow_map.json`.
  After editing slide content or the theme, re-run
  `node tools/measure_overflow.mjs`.
- Decks live in Turso in production and in `data/workshops.db` locally. Use
  the CLI or the UI to change them; don't edit the database by hand. Test on a
  copy of the data, never on the live database.
- Run `npm run build` before pushing: the client's type check is stricter than
  the server's, and a failed build stops the Render deploy.
