# Web UI kit · Deck Builder

Recreation of the FASTR Deck Builder web app as redesigned in December 2026: a home page to start or reopen a workshop deck, and a workspace where the deck is built day by day.

**Source** — `web-app/client/` in the `FASTR-Analytics/fastr-resource-hub` repo (React + Vite + Tailwind). Theme in `web-app/client/tailwind.config.js`, component classes (`btn-primary`, `btn-secondary`) in `web-app/client/src/index.css`, screens in `web-app/client/src/features/` (`app-shell/`, `home/`, `workspace/`, `library/ModuleList.tsx`).

**Type** · Poppins (`font-display`) for page, day and panel titles and the deck name in the header; Inter for everything else. Sizes from the `fontSize` scale in `tailwind.config.js` (`body` 15px, `body-sm` 13px, `caption` 12px) plus the app's fixed title sizes (26px home section titles, 20px panel title, 17–18px day titles and header).

**Palette** · GFF 2026 colors only, from `colors_and_type.css` (`--fastr-web-*`):

| Role | Color |
|---|---|
| Header bar, headings, selected slide | deep green `#00413C` |
| Primary buttons, radio and checkbox fill | logo green `#0A544F` |
| Focus rings, current-session rail | teal `#1FA29C` |
| Links | blue `#21568C` |
| Page ground | GFF Tone `#FEF7F1` |
| Panels, tables, slide frame | white `#FFFFFF` |
| Selected and hover rows | pale teal `#E8F4F3` |
| 1px rules and panel borders | `#E6DDD3` |
| Input and secondary-button borders | `#C9BFB4` |
| Remove and delete text | `#C53030` |
| Text | slate `#0F172A`, `#1E293B`, `#475569`, `#64748B` |

**Shape** · Tailwind radii are overridden to 2–4px: `rounded-md` is 2px, `rounded-lg` 3px, `rounded-2xl` 4px. No shadows on panels or cards, only a 1px rule; menus and dialogs use `shadow-elevated`. No pills, no gradients, no all-caps labels, no lime. Sentence case for every label the app writes (module and session names keep the case they were given).

**Icons** · Lucide paths drawn inline (`ChevronLeft`, `ChevronDown`, `Plus`, `MoreHorizontal`, `PanelRightClose`, `X`), 16px, stroke 2. The app uses `lucide-react`.

## Files

| File | What it is |
|---|---|
| `index.html` | Loads Tailwind (CDN) with the app's theme, the `btn-primary` / `btn-secondary` classes, React 18 and Babel, then switches between the two views. |
| `components.jsx` | `AppHeader`, `Home`, `DeckCover`, `HandoutThumb`, `WorkspaceHeader`, `Outline`, `SlideStage`, `SessionPanel`, `AddContentPanel`, `ModuleList`, `Workspace`, shared through `Object.assign(window, …)`. |

## Views

- **Home** (`index.html#home`) — deep green header with Decks, Library and Settings; New workshop deck (four ways to start); Continue (the three decks edited last, with their covers); Slides and handouts (handout thumbnails); All decks (search and table).
- **Workspace** (`index.html#workspace`) — header with the deck name, Deck details, AI assistant, Check deck, Lock and Export; outline of days and sessions on the left; the current slide in the middle with Previous and Next; the session panel on the right (title, time and minutes, module, version, parts shown, presenter, handouts, remove session).

Open a deck from Continue or All decks to go to the workspace; Decks in the workspace header goes back. Add content in a day of the outline swaps the session panel for the Add to day panel (search, new slide, modules with Add / Add short version / Choose slides, breaks). Previous, Next and the slide list in the outline move between slides; Parts shown opens the checklist; Export opens its menu.

`components.jsx` is loaded by `src`, so open the kit through a local web server (for example `python3 -m http.server` from the design system folder), not as a `file://` page.

## What is not in the kit

- Library and Settings pages, the AI assistant panel, the deck details and new deck dialogs
- Real slides (the kit draws a cover and a placeholder content slide), real handout thumbnails, real export
- Drag and drop in the outline, the session menu (move, remove), locking
