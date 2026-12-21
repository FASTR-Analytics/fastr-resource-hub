# FASTR Deck Builder - Architecture

A web application for building custom FASTR workshop presentations.

## Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         Browser (React)                         │
├─────────────────────────────────────────────────────────────────┤
│                      Express.js Server                          │
├──────────────────┬──────────────────┬──────────────────────────┤
│  Turso Database  │  File System     │  External APIs           │
│  (workshops)     │  (content)       │  (Anthropic AI)          │
└──────────────────┴──────────────────┴──────────────────────────┘
```

---

## Tech Stack Explained

### React

**What:** A JavaScript library for building user interfaces

**The idea:** Break your UI into reusable "components" - small pieces that manage their own logic and appearance.

```
┌─────────────────────────────────────┐
│ App                                 │
│  ┌─────────────┐  ┌──────────────┐  │
│  │ Sidebar     │  │ MainPanel    │  │
│  │  ┌───────┐  │  │  ┌────────┐  │  │
│  │  │Button │  │  │  │Card    │  │  │
│  │  └───────┘  │  │  └────────┘  │  │
│  └─────────────┘  └──────────────┘  │
└─────────────────────────────────────┘
```

**Example component:**
```jsx
function Button({ label, onClick }) {
  return (
    <button onClick={onClick}>
      {label}
    </button>
  )
}

// Use it anywhere:
<Button label="Save" onClick={handleSave} />
<Button label="Delete" onClick={handleDelete} />
```

**Why use it:**
- Reusable pieces (write once, use everywhere)
- Only updates what changes (fast)
- Huge ecosystem of libraries
- Used by Facebook, Netflix, Airbnb

---

### TypeScript

**What:** JavaScript with types - catches errors before you run the code

**The idea:** Tell the code what shape your data should be. The editor warns you if something's wrong.

```typescript
// Without TypeScript (JavaScript) - errors at runtime, crashes for users
function greet(user) {
  return "Hello " + user.name  // crashes if user is undefined
}

// With TypeScript - errors while you code, before anyone sees it
function greet(user: { name: string }) {
  return "Hello " + user.name  // editor warns if wrong type
}
```

**Example from our app:**
```typescript
interface Workshop {
  id: string
  name: string
  country: string
  days: number
}

// Now the editor knows what a Workshop looks like
// Autocomplete works, typos get caught
const w: Workshop = {
  id: "2026-zambia",
  name: "FASTR Training",
  country: "Zambia",
  days: 3
}
```

**Why use it:**
- Catch bugs before users see them
- Better autocomplete in your editor
- Code documents itself
- Easier to refactor large codebases

---

### Tailwind CSS

**What:** Utility classes for styling (instead of writing separate CSS files)

**The idea:** Style directly in your HTML/JSX with small, predictable class names.

```html
<!-- Traditional CSS - two files to manage -->
<button class="primary-button">Save</button>

<style>
.primary-button {
  background-color: blue;
  color: white;
  padding: 8px 16px;
  border-radius: 4px;
}
</style>

<!-- Tailwind CSS - all in one place -->
<button class="bg-blue-500 text-white px-4 py-2 rounded">Save</button>
```

**Common Tailwind classes:**

| Class | What it does |
|-------|--------------|
| `bg-blue-500` | Blue background |
| `text-white` | White text |
| `p-4` | Padding all sides (16px) |
| `px-4` | Padding left + right |
| `py-2` | Padding top + bottom |
| `rounded` | Rounded corners |
| `rounded-lg` | More rounded corners |
| `flex` | Flexbox layout |
| `grid` | Grid layout |
| `hover:bg-blue-600` | Darker blue on hover |
| `w-full` | Full width |
| `h-screen` | Full viewport height |

**Why use it:**
- Fast to write (no switching files)
- Consistent spacing/colors
- Small final CSS file (only includes what you use)
- Easy to read once you learn the patterns

---

### Express.js

**What:** A web server framework for Node.js - handles HTTP requests

**The idea:** Define "routes" that respond when the browser asks for something.

```
Browser                          Express Server
   │                                   │
   │── GET /api/workshops ────────────▶│
   │                                   │ (runs your code)
   │◀─────────── JSON response ────────│
```

**Example route:**
```javascript
import express from 'express'
const app = express()

// When someone visits /api/workshops, run this function
app.get('/api/workshops', (req, res) => {
  const workshops = getWorkshopsFromDatabase()
  res.json(workshops)  // Send back JSON
})

// When someone POSTs to /api/workshops, create a new one
app.post('/api/workshops', (req, res) => {
  const newWorkshop = req.body  // Data from browser
  saveToDatabase(newWorkshop)
  res.json({ success: true })
})

app.listen(3001)  // Start server on port 3001
```

**HTTP methods we use:**

| Method | Purpose | Example |
|--------|---------|---------|
| GET | Read data | Get list of workshops |
| POST | Create new | Create new workshop |
| PUT | Update existing | Save workshop changes |
| DELETE | Remove | Delete a workshop |
| PATCH | Partial update | Lock/unlock workshop |

**Why use it:**
- Simple and minimal (not opinionated)
- Huge ecosystem of middleware
- Easy to understand request/response flow
- Industry standard for Node.js APIs

---

### Marp

**What:** Markdown to presentation converter - turns text into slides

**The idea:** Write slides in simple Markdown, Marp converts to HTML/PDF/PowerPoint.

**Input (Markdown):**
```markdown
---
marp: true
theme: fastr
---

# Welcome to FASTR

Training workshop for health analytics

---

## Agenda

- Introduction
- Data Quality
- Analysis
- Results

---

## Questions?

Contact: facilitator@example.com
```

**Output:** Beautiful slides with consistent styling

```
┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐
│                     │  │                     │  │                     │
│  Welcome to FASTR   │  │  Agenda             │  │  Questions?         │
│                     │  │  • Introduction     │  │                     │
│  Training workshop  │  │  • Data Quality     │  │  Contact: ...       │
│  for health...      │  │  • Analysis         │  │                     │
│                     │  │  • Results          │  │                     │
└─────────────────────┘  └─────────────────────┘  └─────────────────────┘
     Slide 1                  Slide 2                  Slide 3
```

**How we use it:**

```javascript
import { Marp } from '@marp-team/marp-core'

const marp = new Marp()

// Convert markdown to HTML
const { html, css } = marp.render(markdownContent)

// Now we can display in browser or convert to PDF/PPTX
```

**Slide separators:**
- `---` starts a new slide
- Front matter (between `---` at top) sets options

**Why use it:**
- Write content in simple text (no PowerPoint clicking)
- Version control friendly (it's just text files)
- Consistent styling via themes
- Export to HTML, PDF, or PowerPoint

---

### Turso

**What:** SQLite database in the cloud - stores your data permanently

**The idea:** SQLite is a simple file-based database. Turso hosts it in the cloud so it persists across server restarts.

```
Local SQLite                    Turso (Cloud SQLite)
─────────────                   ────────────────────
- File on disk                  - Hosted service
- Lost on server restart        - Persists forever
- Good for development          - Good for production
```

**How we use it:**

```typescript
import { createClient } from '@libsql/client'

// Connect to Turso
const db = createClient({
  url: 'libsql://your-db.turso.io',
  authToken: 'your-token'
})

// Query data
const result = await db.execute('SELECT * FROM workshops')

// Insert data
await db.execute({
  sql: 'INSERT INTO workshops (id, name) VALUES (?, ?)',
  args: ['2026-zambia', 'FASTR Zambia']
})
```

**Our tables:**

```
workshops                        custom_slides
─────────────────────────        ─────────────────────────
id mod                           id (auto)
name                             workshop_id → workshops.id
country                          filename
config (JSON)                    content (markdown)
locked                           created_at
created_at                       updated_at
updated_at
```

**Why use it:**
- Free tier (9GB, 500M reads/month)
- SQLite compatible (simple queries)
- Data persists forever
- Can place database near users (we use Tokyo for Australia)

---

### Zustand

**What:** State management for React - keeps track of app data

**The idea:** A central "store" that all components can read from and write to.

```
┌─────────────────────────────────────────────┐
│                Zustand Store                │
│  ┌─────────────────────────────────────┐   │
│  │ currentWorkshop: { ... }            │   │
│  │ sessions: [ ... ]                   │   │
│  │ selectedDay: 1                      │   │
│  └─────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
        ▲              ▲              ▲
        │              │              │
   ┌────┴────┐   ┌────┴────┐   ┌────┴────┐
   │ Sidebar │   │ DayView │   │ Header  │
   └─────────┘   └─────────┘   └─────────┘

   All components see the same data
   Any component can update it
```

**Example:**

```typescript
// Define the store
const useWorkshopStore = create((set) => ({
  // State
  currentWorkshop: null,
  sessions: [],

  // Actions
  setWorkshop: (workshop) => set({ currentWorkshop: workshop }),
  addSession: (session) => set((state) => ({
    sessions: [...state.sessions, session]
  })),
}))

// Use in any component
function Header() {
  const workshop = useWorkshopStore(state => state.currentWorkshop)
  return <h1>{workshop?.name}</h1>
}

function Sidebar() {
  const addSession = useWorkshopStore(state => state.addSession)
  return <button onClick={() => addSession(newSession)}>Add</button>
}
```

**Why use it:**
- Simpler than Redux (less boilerplate)
- Works great with TypeScript
- No "provider" wrapper needed
- Small bundle size

---

### Anthropic Claude API

**What:** AI assistant that can understand and generate text

**The idea:** Send a message, get an intelligent response. Can also use "tools" to take actions.

```
Your App                    Claude API
   │                            │
   │── "Create a 3-day        ─▶│
   │    workshop schedule"      │
   │                            │ (AI thinks)
   │◀── Here's a schedule: ────│
   │    Day 1: Intro...         │
   │    Day 2: Data...          │
```

**How we use it:**

```typescript
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const response = await client.messages.create({
  model: 'claude-sonnet-4-20250514',
  max_tokens: 1024,
  messages: [
    { role: 'user', content: 'Create a 3-day FASTR workshop schedule' }
  ]
})

console.log(response.content[0].text)
```

**Tools (function calling):**

The AI can call functions in our app:

```typescript
// Define tools the AI can use
const tools = [
  {
    name: 'add_session',
    description: 'Add a session to the workshop',
    parameters: {
      day: { type: 'number' },
      name: { type: 'string' },
      duration: { type: 'number' }
    }
  }
]

// AI decides to call: add_session({ day: 1, name: "Introduction", duration: 60 })
// Our code executes that function
```

**Why use it:**
- Natural language understanding
- Can generate workshop content
- Tool use enables AI to modify the app
- High quality responses

---

## How They All Work Together

```
User clicks "Add" on a module in Add content
         │
         ▼
    React component (workspace/AddContentPanel.tsx)
    - Builds the new session (workspace/newSession.ts)
         │
         ▼
    Zustand store (stores/workshop.ts)
    - Puts the change in the deck (undoable)
    - Saves shortly after (debounced)
         │
         ▼
    API client (lib/api.ts)
    - PUT /api/workshops/:id with the deck and its updated_at
         │
         ▼
    Express route (routes/workshops.ts)
    - Refuses the save if the deck changed since it was loaded
    - Otherwise writes it to Turso
         │
         ▼
    Back in the workspace
    - The top bar shows "Saved"
    - The slides are rebuilt (POST /api/export/:id/slides)
      and the outline shows the new session
```

---

## Directory Structure

```
web-app/
├── client/                      # React frontend (Vite)
│   ├── src/
│   │   ├── App.tsx              # Sign-in, screens, export and deck-check dialogs
│   │   ├── features/
│   │   │   ├── home/            # Home page (new deck, continue, library, all decks)
│   │   │   ├── new-deck/        # New deck dialog (template, AI, copy, blank)
│   │   │   ├── workspace/       # Outline, slide, session panel, add content,
│   │   │   │                    #   AI panel, deck details, handouts
│   │   │   ├── diagram/         # Diagram editor (lazy-loaded)
│   │   │   ├── library/         # Library and handouts pages
│   │   │   ├── settings/        # Settings page
│   │   │   └── app-shell/       # Side navigation and top bar
│   │   ├── components/          # Shared pieces: deck check, export progress,
│   │   │                        #   slide import wizard, Markdown slide editor, toasts
│   │   ├── stores/workshop.ts   # Zustand store: the open deck, saving, undo
│   │   ├── i18n/translations.ts # EN and FR labels
│   │   ├── hooks/useUrlSync.ts  # Address bar ↔ screen
│   │   └── lib/                 # urlRoutes, slideFrame, small helpers
│   └── lib/api.ts               # API client
│
├── server/                      # Express backend (tsx)
│   ├── index.ts                 # Server entry point
│   ├── db/database.ts           # Turso / SQLite connection and tables
│   ├── shared/                  # Code used by both server and client (diagram model, layouts)
│   ├── data/deck-templates/     # Deck templates (intro-1day.en/.fr.json)
│   ├── routes/
│   │   ├── workshops.ts         # Decks: list, create, save, copy, lock, custom slides
│   │   ├── content.ts           # Modules, topics, templates, handouts, slide rendering
│   │   ├── library.ts           # Library page: module slides and slide PDFs
│   │   ├── export.ts            # Deck check, workspace slides, PDF, PPTX
│   │   ├── import.ts            # Slide import (PPTX, PDF, Word)
│   │   ├── ai.ts                # AI chat with tools, AI-drafted decks
│   │   └── assets.ts            # Uploaded images
│   └── services/
│       ├── deckBuilder.ts       # Deck config → Markdown slides
│       ├── marpService.ts       # Markdown → HTML slides
│       ├── pdfGenerator.ts      # PDF export
│       ├── pptxGenerator.ts     # PowerPoint export (layout computed in code)
│       ├── pptxDiagram.ts       # Diagrams as native PowerPoint shapes
│       ├── deckPreflight.ts     # Deck check
│       ├── deckTemplates.ts     # Deck templates
│       ├── moduleRegistry.ts    # modules.yaml + _meta.yaml loader
│       └── aiActions.ts, aiDiagram.ts  # What the AI tools do
│
├── outputs/                     # Generated decks
└── data/                        # Local SQLite (dev only)
```

---

## URLs

There is no router library. `client/src/hooks/useUrlSync.ts` binds the
address bar to the app's navigation state (`appMode` and the open deck)
through the History API, using the pure mapping in
`client/src/lib/urlRoutes.ts` (unit-tested):

| Path | Screen |
|------|--------|
| `/` | Home page |
| `/library`, `/settings` | Library, Settings |
| `/workshops` | Opens the home page (no deck given) |
| `/workshops/:id` | The workspace for that deck |
| `/workshops/:id/preview`, `/workshops/:id/board` | Old links: open the workspace |
| `/workshops/:id/import` | Slide import wizard |

The Express server already falls back to `index.html` for unknown paths in
production, and Vite does so in development. To add a screen, extend
`parsePath`/`pathFor` and the `AppMode` union; the hook needs no change.

## Data Flow

### Content Pipeline

```
methodology/*.md          # English source of truth (you edit this)
       │
       ├──────────────────▼ (python tools/translate_docs.py --lang fr / pt)
       │                  │
       │           methodology/fr/*.md, methodology/pt/*.md
       │                  │     DeepL-translated, AUTO-TRANSLATED marker,
       │                  │     promoted to REVIEWED after human pass
       │                  │
       ▼ (python tools/00_extract_slides.py [--lang en|fr|pt])
       │
core_content/             # EN — extracted slides per module
core_content_fr/          # FR — extracted slides per module
core_content_pt/          # PT — extracted slides per module (European)
       │
       ▼ (server reads on startup)
       │
Content Library API       # Serves to frontend, language-aware
       │
       ▼ (user browses & selects, picks workshop language)
       │
Workshop Config           # Saved to Turso database
       │
       ▼ (user clicks Export — buildMarkdown(id, config, lang))
       │
Final Deck (PPTX/PDF)     # Built from config + per-language content
```

### Languages (i18n)

The app supports three workshop languages:

| Code | Language | Content folders | Workshop-chrome strings |
|------|----------|-----------------|------------------------|
| `en` | English (American) | `core_content/`, `templates/` | EN — source |
| `fr` | French | `core_content_fr/`, `templates_fr/` | FR — manually maintained |
| `pt` | Portuguese (European, PT-PT) | `core_content_pt/`, `templates_pt/` | PT — manually maintained |

**Per-language content lives in parallel folders:**
- `methodology/`, `methodology/fr/`, `methodology/pt/` — methodology source (Markdown)
- `core_content/`, `core_content_fr/`, `core_content_pt/` — extracted slides
- `templates/`, `templates_fr/`, `templates_pt/` — workshop scaffolding (title, day_title, breaks, agenda, day_recap, day_end, welcome, meeting_norms, etc.)
- `resources/diagrams/`, `resources/diagrams_fr/`, `resources/diagrams_pt/` — language-specific diagrams. EN is the default; FR and PT have partial sets — when a language-specific diagram is missing the slide should reference the EN copy explicitly (we don't yet auto-fallback at render time).

**Workshop-chrome strings** (agenda headers, "Coffee break", "Day N Recap", "Resume at", "Presented by", etc.) live in a single `CHROME_I18N` table at the top of `server/services/deckBuilder.ts`. Adding a new key requires filling EN + FR + PT.

**The deck builder picks the language at render time:**
```ts
buildMarkdown(workshopId, config, language)   // language: 'en' | 'fr' | 'pt'
```
The `language` arg overrides `config.workshop.language` so the same workshop config can be exported in any language. Adding a fourth language requires:
1. Adding it to `Language` type in `deckBuilder.ts`
2. Adding entries to `CHROME_I18N`
3. Creating `core_content_<lang>/` and `templates_<lang>/`
4. Adding the locale to the date/time formatter
5. Adding it to `--lang` choices in `tools/00_extract_slides.py` and `tools/translate.py`
6. Adding `<lang>:` names to `modules.yaml`

### Request Flow Example

```
Browser                    Server                      Database
   │                          │                           │
   │── GET /api/workshops ───▶│                           │
   │                          │── SELECT * FROM... ──────▶│
   │                          │◀── rows ─────────────────│
   │◀── JSON [{...}, {...}] ──│                           │
   │                          │                           │
   │── PUT /api/workshops/x ─▶│                           │
   │   { name: "New name" }   │── UPDATE workshops... ───▶│
   │                          │◀── success ──────────────│
   │◀── { success: true } ────│                           │
```

---

## Database Schema

The tables are created in `server/db/database.ts`.

### workshops table

```sql
CREATE TABLE workshops (
  id TEXT PRIMARY KEY,           -- year + country, e.g. "2026-zambia"
  name TEXT NOT NULL,
  country TEXT NOT NULL,
  location TEXT, date TEXT, facilitators TEXT, venue TEXT,
  contact_email TEXT, website TEXT, objectives TEXT,
  config TEXT NOT NULL,          -- the whole deck as JSON (workshop + schedule)
  locked INTEGER DEFAULT 0,      -- 1 = locked
  created_at DATETIME,
  updated_at DATETIME            -- echoed back on save: a save based on an
);                               -- older version is refused (workshopConcurrency.ts)
```

The `config` JSON is the source of truth for a deck: `workshop` holds the
details (name, title, subtitle, theme, language, dates, venue, objectives and
so on) and `schedule` holds `days`, `day1`…`dayN` (the sessions), and
`day_titles`, `day_start_times` and `day_end_times` keyed by day number.

### Other tables

| Table | Holds |
|-------|-------|
| `custom_slides` | Slides written or edited for one deck (`workshop_id`, `filename`, Markdown `content`) |
| `imported_modules`, `imported_slides` | Slides brought in with Import slides, converted to Markdown |
| `external_decks`, `external_pages` | Imported files kept as page images |
| `sessions` | Sign-in sessions |

---

## API Endpoints

All routes are under `/api` and need a signed-in session.

### Decks (`routes/workshops.ts`)
```
GET    /api/workshops                     # List decks
GET    /api/workshops/:id                 # One deck
POST   /api/workshops                     # Create a deck
POST   /api/workshops/from-template       # Create a deck from a template
GET    /api/workshops/templates           # Deck templates
GET    /api/workshops/countries           # Country list (EN/FR names)
POST   /api/workshops/:id/clone           # Copy a deck
PUT    /api/workshops/:id                 # Save (refused if based on an older version)
DELETE /api/workshops/:id                 # Delete
PATCH  /api/workshops/:id/lock            # Lock or unlock
GET    /api/workshops/:id/slide-content   # Markdown of one slide, for editing
GET|POST|DELETE /api/workshops/:id/custom-slides[/:filename]
```

### Content (`routes/content.ts`, `routes/library.ts`)
```
GET    /api/content/modules[/:id]         # Modules and their topics
GET    /api/content/templates            # Breaks, dividers and other building blocks
GET    /api/content/handouts?language=    # Handouts by module, with PDF and thumbnail URLs
POST   /api/content/render                # Render Markdown to slide HTML
GET    /api/library/:moduleId/slides      # Library page: a module's slides
POST   /api/library/:moduleId/pdf         # Library page: a module's slides as PDF
```

### Export (`routes/export.ts`)
```
POST   /api/export/:id/slides             # The deck's slides as HTML, for the workspace
POST   /api/export/:id/preflight          # Deck check
POST   /api/export/:id/pdf                # Build PDF
POST   /api/export/:id/pptx               # Build PowerPoint
GET    /api/export/:id/download/:format   # Download the built file
```

### Import (`routes/import.ts`)
```
POST   /api/import/parse | convert | save # Import slides from PPTX, PDF or Word
GET    /api/import/modules/:id/images/:f  # Pictures of imported slides
POST   /api/import/external               # Keep a file as page images
GET    /api/import/external/:id/pages/:n  # One page image (linked from saved slides)
```

### AI (`routes/ai.ts`)
```
POST   /api/ai/chat                       # Workspace AI assistant (uses tools)
POST   /api/ai/generate-workshop          # Draft a new deck from a description
```

Routes that no screen called were removed in December 2026 (phase 5b of
`REDESIGN_PLAN.md`). Routes that serve pictures stay, because saved slides
link to them.

---

## Configuration

### Environment Variables

| Variable | Purpose | Required |
|----------|---------|----------|
| `PASSWORD` | Login password | Yes |
| `TURSO_DATABASE_URL` | Turso connection URL | Production |
| `TURSO_AUTH_TOKEN` | Turso auth token | Production |
| `ANTHROPIC_API_KEY` | AI features | Optional |
| `NODE_ENV` | production/development | Yes |
| `PORT` | Server port (default 3001) | No |

### Local Development

```bash
# Terminal 1: Start backend
cd web-app
npm install
npm run dev          # Starts Express on :3001

# Terminal 2: Start frontend
cd web-app/client
npm run dev          # Starts Vite on :5173 (proxies API to :3001)
```

Open http://localhost:5175 in browser.

### Production Build

```bash
cd web-app
npm run build        # Compiles TypeScript + builds React
npm start            # Runs production server
```

---

## Caching Strategy

### Server-side Caches

| Cache | TTL | Purpose |
|-------|-----|---------|
| Modules metadata | 5 min | Avoid re-scanning core_content/ |
| Rendered slides | 1 hour | Avoid re-rendering same markdown |
| Session renders | 30 min | Speed up deck preview |

Caches use MD5 hash of content as key - identical content = cache hit.

---

## Authentication

Simple password-based session auth:

1. User enters team password on login page
2. Server validates and creates session
3. Session cookie sent with every request
4. All API routes check for valid session
5. Sessions stored in Turso (persist across restarts)

---

## Deployment

To run it elsewhere, use the Docker image (`Dockerfile`, `docker-compose.yml` at the repo root); see [DEPLOY.md](DEPLOY.md). With `STORAGE_DIR` set, every file the server writes (uploaded pictures, imported slides, exports) goes under that folder (`server/services/storagePaths.ts`).

**Hosted on Render.com:**
- Auto-deploys when you push to main branch
- Database: Turso (Tokyo region, closest to Australia)
- Static files served by Express in production

**Deploy process:**
```
git push origin main
      │
      ▼
Render detects push
      │
      ▼
Runs: npm install && npm run build
      │
      ▼
Runs: npm start
      │
      ▼
App live at https://fastr-resource-hub.onrender.com
```

---

## Summary

| Technology | Role |
|------------|------|
| **React** | UI components |
| **TypeScript** | Type safety, fewer bugs |
| **Tailwind** | Styling |
| **Express** | API server |
| **Marp** | Markdown → slides |
| **Turso** | Cloud database |
| **Zustand** | App state |
| **Claude API** | AI assistant |

---

## AI Tools & Endpoints

The AI assistant in the workspace answers questions and changes the open deck
with tools. It makes the change, then lists what it changed; Ctrl/Cmd+Z
undoes it like any other change.

### AI Tools (Function Calling)

Defined and carried out in `routes/ai.ts` (`executeTool`), on a working copy
of the deck. `services/aiActions.ts` turns each tool call into the plain
sentence the person sees, in the deck's language.

| Tool | What it does |
|------|--------------|
| `add_module` | Add a module, or some of its topics, full or short, to a day |
| `add_topic_to_session` | Add a topic from the library to an existing session |
| `add_break` | Add a tea or lunch break |
| `add_custom_session` | Add a session such as opening remarks or group work |
| `add_custom_slide` | Add a text slide (title, points or paragraph) |
| `add_diagram` | Add a diagram slide (`services/aiDiagram.ts`) |
| `move_session` | Move a session within a day |
| `move_session_to_day` | Move a session to another day |
| `remove_session` | Remove a session |
| `remove_day` | Remove a day; later days move up |
| `restructure_schedule` | Change the number of days |
| `update_workshop_settings` | Change deck details (objectives, facilitators, venue and so on) |

### How Tool Calling Works

```
User: "Add the short version of data quality assessment to day 2"
         │
         ▼
    AI receives the message, the deck and the tool definitions
         │
         ▼
    AI calls add_module({ day: 2, module_number: "m4", version: "condensed" })
         │
         ▼
    The server applies it to a working copy of the deck (executeTool)
         │
         ▼
    The reply carries the updated deck and one sentence per action
         │
         ▼
    The client puts the updated deck in the store (undoable) and saves it;
    the panel lists "Added Data Quality Assessment (short version) to day 2"
```

The AI knows the modules by their labels from `modules.yaml` (each module's
`ai_context` gives its description, topics and typical length). Users never
see module numbers.

---

## Future Improvements

- [ ] Remove the older server routes the app no longer calls (see API Endpoints)
- [ ] Version history for decks
- [ ] Editing the same deck at the same time (today the second save is refused)

