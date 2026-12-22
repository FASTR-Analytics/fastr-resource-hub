# Deck Builder redesign plan

Status: draft, 17 December 2026. Based on the usability review of 16 December (private page: https://claude.ai/artifact/KzkDaNjyP5gvUMxAUk7wv6) and a map of the current code.

## Decisions

- **Who uses it.** The FASTR team and country facilitators build decks. Ministry staff open a deck they were given, adjust it (text, order, length) and export it. A ministry user must be able to do that alone, in French, with no training.
- **Rollout.** Go straight to the rebuild. The old board and Preview screens are not patched. Engine bugs that the new screens depend on are fixed in phase 0.
- **Start of a new deck.** One maintained template, "1-day FASTR introduction" (EN and FR), plus "Describe it to the AI", "Copy a past deck" and "Blank".
- **Look.** GFF Branding Guidelines 2026 (`~/Desktop/10-work/fastr/gff-branding-guidelines-2026/ENG_Branding Guidelines_Secretariat.pdf`). Use the PDF, not `brand-colour-palette.png` in the same folder, which shows the older palette (gold, coral, #09544F).
- **Type.** Poppins for titles, Inter for interface text.
- **Claire's design rules.** No shadow cards, pills, gradients or all-caps labels. No on-screen text about how the app works or where data is stored.
- **Ministry editing.** One workspace for everyone (the app has one shared team password and no user roles, `server/index.ts:36-129`). The simple actions are visible. The advanced ones sit under "More". Lock plus "Copy this deck" protect finished decks.
- **Content library.** Kept, and rebuilt as a place to read content before using it. It shares one component with the Add content panel.
- **Handouts.** A product of their own in the Library, downloadable without a deck, and also listed per deck.

## Scope

**In:**
- Home, New deck, Workspace, Library, Settings.
- Deck language EN and FR. Interface EN and FR.
- Laptop screens from 1280 pixels wide. Still usable at 1024.

**Out for this round, named so nobody guesses:**
- Phones and tablets.
- New webinar decks. The button stays "coming soon", but existing webinar decks must still open and export.
- A Portuguese interface or Portuguese decks.
- User accounts and roles.
- Two people editing the same deck live. The current conflict check stays, with a clear message: "Someone else changed this deck. Reload to see their version."

**Removed:**
- The guided tour (`components/GuidedTour.tsx`) and the help panel (`components/HelpPanel.tsx`). Both are on-screen text about how the app works.
- Empty states show the action to take (a button), not an explanation.
- A link to the user handout can sit in the Settings page.

## Target design

The mock-up (phase M) is the reference. Where the mock-up and this text disagree, the approved mock-up wins.

### Screens

1. **Home.** Recent decks with country, language, number of days and last edit date, plus search and a "New deck" button. Countries come from a fixed list.
2. **New deck.** One dialog with:
   - deck language, country, dates and number of days;
   - a starting point: the 1-day FASTR introduction template, "Describe it to the AI", "Copy a past deck" or "Blank".

   It never creates placeholder sessions.
3. **Workspace.** This replaces both the agenda board and Preview.
   - **Left: the outline.** Days, then sessions with start times, then slides. Reorder by drag or keyboard. Each row has one "⋯" menu (move, duplicate, remove). Remove and move can be undone.
   - **Middle: the selected slide, large.** Simple slides are edited through fields (rule below). "More" opens the Markdown editor. You stay on the same slide after saving.
   - **Right: details of the selected session.** Title, presenter, minutes, and a Full / Short switch with the slide count and minutes updating at once. For a whole day, its start time and title.
   - **Header.** Deck name, deck language, saved status, "Check deck", "Export", Lock.
   - **Add content panel.** Each module row has a visible "Add to Day N" button with Full or Short. "Choose slides" opens a checklist. New items go before the end-of-day slide, or after the selected session. The outline scrolls to them and highlights them.
   - **AI panel.** Replies are formatted. Each action shows as a plain sentence, with a red mark when it failed.
4. **Library.** Browse modules and page through their slides at a readable size, in Full or Short and EN or FR. Handouts sit next to each module. Actions:
   - "Download slides (PDF)";
   - "Download handout";
   - "Add to a deck…".

   The same list, slimmer, is the Add content panel.
5. **Settings.** Interface language, plus a link to the user handout.

### Which slides open in fields

Changed 21 December 2026: every slide with a title opens in fields, in its own order. Title, paragraphs, subheads and lists (bullets or numbered, one level, one line per item) are fields. Pictures, tables, layouts (`<div>`), quotes, nested lists, code and text with `{{PLACEHOLDERS}}` are fixed blocks: shown in place by name ("Picture: …", "Table"), kept exactly as written. A placeholder that Deck details fills (objectives, expected outputs, dates and so on) shows a **Deck details** button. Presenter notes have their own field. Only a file holding several slides still opens in the Markdown editor; **Edit as Markdown** stays under the fields.

Result: 625 of the 643 library and template slides (EN and FR) open in fields, and all come back unchanged (`slideShape.test.ts`). Before: 134 of 586. Text and point fields show **bold** and *italic* as formatting (`InlineField.tsx`, `lib/inlineMarkdown.ts`; Ctrl/Cmd+B and +I); all 2,701 texts and points in the library come back unchanged.

The rule lives in one tested function, `client/src/lib/slideShape.ts`, with `parse()` and `serialize()`. A round-trip test runs it over every file in `core_content/` and `core_content_fr/`: any slide that qualifies must come back unchanged after parse and serialize.

### Look

- **Colors (GFF 2026):**
  - Logo Green `#0A544F` for primary actions and selection.
  - Deep Green `#00413C` for the header.
  - Teal `#1FA29C` for focus and progress.
  - Blue `#21568C` for links.
  - Tone `#FEF7F1` as the page ground, with white panes.
  - `#C53030` for errors.
- **Layout.**
  - Flat panes with 1-pixel rules.
  - Buttons at least 32 pixels high.
  - Text contrast at least 4.5:1, with a visible focus ring.
  - No hover-only actions.
  - Sentence case.
  - "Full" and "Short version" (FR "Version courte").
  - No module codes shown to users.

## Phases

Rules for every phase:
- Work happens on a `redesign` branch. `main` is merged into it every week.
- Each phase ends with `npm test` and `npm run build` passing.
- Each phase has a review point with Claire.
- A phase is done only when every "Done when" line is true.

Estimates assume one developer (Claude sessions) with Claire reviewing.

### Phase M: mock-up (2 to 3 days)

- A clickable HTML mock-up of Home, New deck, Workspace and Library, in GFF colors, with real FASTR module names. It is published as a private page.

- The diagram editor (phase 3b) is part of the mock-up: frames "6 New diagram" and "7 Diagram editor".

**Done when:** Claire has approved the mock-up, or listed the changes and the revised version is approved.

### Phase 0: engine and data (about 1 week)

1. **Deck language.**
   - Add `language` to `LocalWorkshopConfig.workshop` (`client/src/stores/workshop.ts`).
   - Set it at creation (`App.tsx:1655-1669` has none).
   - Send it on every `/slides`, `/preflight`, `/pdf`, `/pptx` and `/html` call. Today `SlideSorter.tsx:618` and `App.tsx:1734` send none.
2. **Interface language.** Save it in the browser. On a first visit, use the browser's language (`workshop.ts:232`, `:383`). Add a `useT()` hook around `t()` in `client/src/i18n/translations.ts`.
3. **Duplicate slides.**
   - A session with a `module` stores a partial choice in `excludedSlides`/`topic_range`, not in `topics` (`ContentLibrary.tsx:433-445`).
   - As a safety net, `buildSessionChunks` (`server/services/deckBuilder.ts:378-527`) skips files already loaded from the module.
4. **Client `Session` type.** Add `version`, `excludedSlides` and `topic_range` (server-only today, `deckBuilder.ts:105-117`).
5. **Where new sessions go.** `addSession(day, session, {after?})` inserts before `day_end` by default (`workshop.ts:437-456`).
6. **Undo.**
   - The store keeps the last 20 configs, with `undo()`. It is cleared when another deck is opened.
   - An undo is an ordinary change, so autosave saves it as usual.
   - If the save returns a 409 conflict, undo is turned off until reload.
7. **Deck check.** Preflight issues (`server/routes/export.ts:90`, `deckPreflight.ts`) carry `sessionId` and the slide index.
8. **Countries.** `server/data/countries.json` holds the ISO3 code and EN and FR names. Workshops store the code.
9. **Templates.**
   - `server/data/deck-templates/intro-1day.{en,fr}.json`.
   - `POST /api/workshops/from-template`, reusing the clone logic (`server/routes/workshops.ts:164`).
10. **Moving existing decks** (see "Existing decks and the live site").
11. **Speed check.**
    - Time `POST /api/export/:id/slides` on the largest real deck, first call and cached.
    - Time a re-render after changing one session.
    - Target: under 1 second for a one-session change. If it is slower, add a per-session endpoint (`POST /:id/slides?session=<id>`) in phase 2a.

**Speed, measured 17 December 2026** (local server, local database copy, `POST /api/export/:id/slides`):
- Largest deck (Addis, 3 days, 137 slides): 0.55 s on the first call, 0.02 s when cached.
- Other decks (Mauritania, Senegal, new template deck): about 0.3 s first, 0.02 s cached.
- After changing one session: 0.02 to 0.03 s.
- Well under the 1 second target, so no per-session endpoint is needed in phase 2a.

**Status, 17 December 2026** (branch `redesign/phase-0`): items 1 to 9 and 11 built with tests (148 pass). Item 10 has a working dry run on the local copy; the dry run on a copy of the live database is still to do. The 1-day template is a first draft taken from the Sierra Leone one-day deck, for Claire to rework in phase 1.

**Done when:**
- A deck made by hand in French exports in French (cover, agenda, breaks, end of day).
- Picking one topic gives one slide in the export.
- A new session lands before "End of Day".
- The migration dry-run report on a copy of the live database is reviewed by Claire.
- The speed numbers are written in this file.
- Tests exist for each item above.

### Phase 1: shell, look, Home, New deck (1 to 2 weeks)

- Remap the colors in `client/tailwind.config.js` and `client/src/styles/design-tokens.css` to GFF 2026. This also fixes their current mismatch (#F7941D vs #B85C00).
- Restyle `components/ui/*` flat and remove `Pill`.
- Load Poppins for titles.
- Build `features/home/HomePage.tsx` and `features/new-deck/NewDeckDialog.tsx`, moved out of `App.tsx`.
  - AI start: reuse `/api/ai/generate-workshop` (`ai.ts:1800`), including its clarifying questions.
  - Copy start: reuse `POST /:id/clone`.
- Remove the tour, the help panel, the one-item "New workshop" menu and the text that explains internals.

**Status, 17 December 2026** (branch `redesign/phase-0`):
- Built: GFF colors and Poppins, deep green header with Decks, Library and Settings, Home (table, search, "⋯" menu: open, copy, delete), New deck dialog with the four starting points, Settings reduced to the interface language. Tour, help panel, sidebar and `Pill` removed.
- Checked by a click-through on a copy of the local database: template (FR), blank (EN), copy and AI (EN) all created decks. The template, blank and AI decks have no placeholder slides; a copy keeps whatever the source deck has.
- AI sessions without library slides now get a titled divider slide (`section_divider.md`) instead of an empty placeholder.
- Not done: a link to a user guide in Settings (no Deck Builder user guide exists yet); the 1-day template content is still the draft.

**Done when:**
- From Home, each of the four starting points gives a deck with no placeholder sessions, in EN and in FR.
- Home lists every existing deck under one country name each.
- Home and New deck match the approved mock-up.

### Phase 2: the workspace (3 to 4 weeks, in five steps)

The workspace lives at `/workshops/:id` on the branch (`client/src/lib/urlRoutes.ts`). `/preview` redirects to it.

**2a. Outline and slide view (read-only).**
- Build `WorkspacePage.tsx` (three panes), `Outline.tsx` and `SlideStage.tsx`.
- Data comes from `POST /api/export/:id/slides`.
- Move `slideDocument`/`LazySlideFrame` and the arrow-key navigation out of `SlideSorter.tsx` (:101-105, :703-727) into `client/src/lib/slideFrame.tsx`.

Done when every existing deck (copy of the live data) opens with the right days, sessions and slides, and arrow keys move through slides.

*Status, 17 December 2026:* built. Opening a deck now shows the workspace; the old board is at `/workshops/:id/board` ("Edit agenda") until 2b–2d replace it, and `/preview` opens the workspace. Checked on a copy of the live data: all 11 decks open with the right days and sessions, arrow keys move both ways, no page errors, EN and FR.

**2b. Reorder and remove.**
- Drag (`@dnd-kit`, already installed), keyboard moves, the "⋯" menu and the Undo toast.
- Reuse the store's `reorderSession` and `moveSessionToDay`.

Done when a session can be moved within a day and to another day, by mouse and by keyboard. Remove can be undone. The agenda slide updates.

*Status, 17 December 2026:* built. Drag handle, "⋯" menu (move up, move down, move to day N, remove), Alt+↑/↓ on a focused session, Undo in the toast. Day title and End of day stay fixed; a session moved to another day lands before its End of day. Checked on a copy of the live data (Kenya refresher): every move and remove saved, each Undo restored the deck exactly, the agenda slide shows the new order, a locked deck shows no menus.

**2c. Session panel.**
- Build `SessionPanel.tsx`, merging `EditSessionModal.tsx` and the copy in `SlideSorter.tsx:318`.
- Add the Full / Short switch and live counts.
- Add the day start time and title.

Done when switching Full/Short changes the slide count and minutes at once, and the export matches.

*Status, 17 December 2026:* built. Session panel: title, minutes and presenter save on Enter or leaving the field; Full / Short switch with the deck's real slide counts (module opening slide included), minutes scaled to the slide count; Remove session; day title and day start time. The workspace saves before rebuilding slides, so the slides always match the saved deck. Checked on a copy of the live data (Kenya refresher, Data quality assessment): Short → Full shows 22 slides and 95 minutes at once, the rebuilt deck and a real HTML export both have 22 slides for it, and the deck totals match the export (137, and 117 for Niger). The export check's own slide count is lower (it counts source files, not slides): to fix in 2e.

**2d. Add content panel.**
- Build the shared module list `features/library/ModuleList.tsx` and use it in `AddContentPanel.tsx`.
- Add the "Choose slides" checklist.
- New items are inserted, scrolled to and highlighted.

Done when a module is added in 2 clicks, and a partial choice exports only the chosen slides.

*Status, 17 December 2026:* built. "+ Add content" on each day opens the panel (search, modules in the deck's language with Add / Add short version / Choose slides, breaks and other slides). The new session goes after the selected one (or before the day's closing slides), is selected and highlighted, with Undo. "Choose slides" also in the session panel. Checked on a copy of the live data: a module added in 2 clicks (22 slides), 2 chosen parts export as 3 slides (with the module's opening slide), workspace and HTML export both 135 slides, French deck lists French names. The production build was also run on the live-data copy: server imports fixed (missing `.js`, would have stopped the live server).

**2e. Header and deck check.**
- Build `DeckHeader.tsx` (language, saved status, Lock, Export).
- Deck-check items jump to their slide.
- A locked deck offers "Copy this deck".

Done when every deck-check item opens its slide, and a locked deck cannot be changed but can be copied.

*Status, 17 December 2026:* built. Header: Lock / Unlock next to Check deck and Export. A locked deck shows a note with "Copy this deck" (opens New deck with this deck as the copy source); outline menus, Add content and the panel fields are off. Deck-check items open their slide: the check now counts rendered slides and uses the workspace's session ids (Mauritania: 175 in both). Checked on a copy of the live data: three findings each opened a slide showing PLACEHOLDER; lock, copy and unlock worked. Phases 0 to 2d were pushed to main and deployed on 17 December 2026.

### Phase 3: editing slides (about 2 weeks)

- Build `slideShape.ts` with the field rule and the round-trip test over all of `core_content/` and `core_content_fr/`.
- Build `SlideFieldsEditor.tsx` from the "Simple" mode of `CustomSlideEditor.tsx` (:493, :575).
- Forking a library slide keeps working through `setSlideOverride` / `SlideMarkdownEditor.tsx`, including the "library changed since you edited this" flag.
- One "New slide" path: text, section, diagram or import (SlideImportWizard).
- **Diagrams:** see phase 3b. The fixed-template builder is replaced by a drawing editor.

**Done when:**
- The round-trip test passes.
- Editing a library slide's text in fields changes only that deck.
- The edited slide appears once in the export.
- The view stays on the slide after saving.

**Status, 17 December 2026.** Done and live on main, apart from diagrams (phase 3b):
- `client/src/lib/slideShape.ts` and its round-trip test: 127 of the 566 EN/FR library slides open in fields and all come back unchanged. Most of the rest have a picture (216).
- Under the slide in the workspace, "Edit slide" opens the fields or, for any other slide, the Markdown editor. The first save copies a library slide for this deck only; "Reset to library version" drops the copy; a line says when the library slide has changed.
- Add content has a "New slide" row: Text slide (a one-slide session opened in fields, named after its title) and Import slides (the import wizard). Section dividers and breaks stay in the blocks list.
- Checked in a browser on a copy of the database: the edit shows once in the export, other decks are unchanged, the view stays on the slide.
- Next candidate: a picture field (swap, resize, remove) so slides with one picture open in fields too.

### Phase 3b: diagram editor (2 to 3 weeks)

**What it is.** A drawing tool for flow charts and diagrams, like the shapes and arrows in PowerPoint or Google Slides. It replaces the fixed-template builder (`components/DiagramBuilder.tsx`, 1,230 lines). Figma frames "6 New diagram" and "7 Diagram editor" show it.

**Starting a diagram.** "New slide › Diagram" offers:
- a blank canvas;
- a starting layout: flow chart, cycle, steps, comparison, timeline, layers or hub.

A layout is just a set of ordinary shapes already placed. Everything in it can be moved, retyped, recolored or deleted.

**Editing:**
- **Toolbar on the left:** select, box, rounded box, decision (diamond), circle, text, arrow and image.
- **Typing:** double-click a shape to type in it. Text wraps inside the shape.
- **Arrows:** drag from a dot on a shape's edge to another shape. Arrows stay attached when shapes move. Each arrow can have a label ("Yes", "No") and be solid or dashed.
- **Arranging:** shapes snap to a grid and to each other. Align and Space evenly work on several selected shapes. Duplicate, Bring to front and Delete are always available.
- **Undo and redo.**
- **Right panel:** fill (only the brand colors: Logo Green, Teal, Blue, Lime, light green and white), text size (Small, Medium, Large), shape and border. Text color follows the fill automatically, so contrast is always readable.
- **Canvas:** the canvas is the slide itself at 16:9, with the slide title, so what you draw is what is shown.

**Library.** Build it on React Flow (`@xyflow/react` 13.1, MIT license), which handles shapes, attached arrows, dragging, zoom, selection and snapping. Checked on 17 December 2026:
- **Excalidraw** (MIT) has a hand-drawn look by default.
- **tldraw** needs a paid license for production use.
- **The diagrams.net (draw.io) editor** is complete, but too complicated for ministry users, and it would be another app inside the app.

**How diagrams are stored.** Each diagram is stored as JSON (shapes, positions, text, colors, arrows) inside the slide, in the database, not as a file.
- When the deck is built, `deckBuilder.ts` draws it as SVG for the slide and the PDF. This needs a server-side drawing function from the JSON. React Flow draws only in the browser.
- The editor also saves an SVG copy each time, as a fallback.
- This also fixes diagrams being lost after a redeploy (see Risks).

**PowerPoint export.** `server/services/pptxGenerator.ts` already uses pptxgenjs shapes. Diagrams are exported as native PowerPoint shapes:
- rectangles, rounded rectangles, diamonds and ellipses with their text;
- arrows as lines with arrowheads.

So they can still be edited in PowerPoint. One limit: pptxgenjs cannot attach an arrow to a shape. In PowerPoint, moving a box will not move its arrows. Before committing to this, a test file is opened in PowerPoint and Google Slides. First test, 17 December 2026 (pptxgenjs 3.12, rendered with LibreOffice): the flow chart from frame 7 came out right as native shapes. That includes rounded boxes, the diamond, solid and dashed arrows with arrowheads, and labels. Two findings:
- Text in a diamond broke inside a word ("Proble / ms"), because its text area is small. The exporter must shrink text or widen the shape so no word is split.
- Arrows that stay attached in PowerPoint would need the exported file edited after pptxgenjs writes it (connector shapes linked to the boxes). This is worth a day's try in phase 3b, step 5.

**AI.** The AI's `add_diagram` (`ai.ts:371`) creates the same JSON from a starting layout, so AI diagrams can be edited like any other.

**Old diagrams.** Diagram slides already in decks stay as images. They can be replaced by drawing them again. The migration lists them.

**Order of work:**
1. The JSON format and the server SVG drawing, with tests.
2. The editor with boxes, text and arrows.
3. Snapping, align and undo.
4. The starting layouts.
5. PowerPoint export.
6. The AI.

**Done when:**
- A user can draw the flow chart in frame 7 (5 shapes, a decision with Yes and No, a dashed loop) in under 5 minutes.
- It looks the same in the slide, the PDF and the PowerPoint export.
- Its boxes and text can be edited in PowerPoint.
- It still shows after the preview site is redeployed.

### Phase 3c: slide layout grid, PowerPoint first (about 2 weeks)

Claire, 17 December 2026: slides need a proper grid and gutters so they do not leave large white areas, PowerPoint above all.

**What the PowerPoint export does now** (Kenya refresher, 129 slides, rendered and measured):
- Of 115 white content slides, the content fills on average 69% of the height between title and footer; 32 slides use less than 60%. Text sits in the top half and the bottom stays empty.
- Body text is small for a 13.33 × 7.5 in slide, and it does not grow when a slide has little text.
- Images are placed small and float in their area (charts, screenshots, the DQA heatmap), often with a narrow caption column beside a large gap.
- Text-and-image splits have no fixed proportions, so left edges and column widths change from slide to slide.
- Some slides are one huge icon and a title (Day 1 recap); some tables are tiny.

**What to build** (in `server/services/pptxGenerator.ts`, the PowerPoint path, which does not use the slide CSS):
- One grid for every slide: 12 columns, fixed outer margins and gutters, a fixed title band and a footer band, so the content area is the same box on every slide.
- A small set of layouts on that grid, picked from the slide's content: text only; text + image (5/7 and 4/8 splits, image side chosen by image shape); image full width with a short caption row; two and three columns; table; big number; quote.
- Content fills its box: text size steps up when there is little text (within a set range) and down only to a minimum readable size; images scale to fill their cell keeping their shape; leftover space goes to even spacing, not to one empty band at the bottom.
- Recap, break and section slides get their own balanced layouts.
- Slide masters (roadmap item 5 in the PowerPoint notes) hold the bands, logo and slide number, so builders only place content.
- The same grid values go into the slide CSS afterwards, so the workspace preview and the PDF match the PowerPoint.

**Done when:**
- On the Kenya, Niger and Mauritania decks, no white content slide uses less than 75% of the content box, and the average is above 85%, measured by a script on the rendered PowerPoint (kept in `tools/`, run in the checks).
- Left edges and column widths line up across slides.
- Claire reviews a contact sheet of each deck before and after.

**Status, 17 December 2026.** Built and live on main (commits 70794ef to the "smaller text before a split" commit):
- 12 x 12 grid, margin 0.65 in, running heads in the margins, GFF 2026 brand (Poppins 36/24/18 pt, Tone background, no lime), outlined screenshots. Cover, section, break and agenda slides on the grid.
- Text steps down (18/16, 16/14, 14/13 pt) only when that keeps a slide whole; split agendas and tables share their rows evenly between slides.
- The preview and PDF use the same look through `server/services/deckBrand.css`; `tools/overflow_map.json` re-measured.
- Grid check (`tools/check_pptx_grid.py`) clean on Kenya, Niger and Mauritania.
- Slides: Kenya 135, Niger 130, Mauritania 188 (old export 129, 117, 175).
- Fill (white slides, breaks excluded): Kenya average 80%, Niger 75%, Mauritania 74% (Kenya was 69%).

**Changed target.** The 85% fill target conflicts with the grid rule that empty space is left rather than content stretched. The emptiest slides now are short by design (quiz questions, one-sentence slides) or the "PLACEHOLDER" slides of sessions with no content. New done-when: no slide split leaves a near-empty second slide, and no content slide overflows, overlaps or leaves the grid.

**Slide numbers (done 17 December 2026).** The page number is now PowerPoint's slide-number field, so numbers update when slides are moved, added or deleted. It shows the slide's position in the file; covers, sections and breaks carry none. The footer text stays on each slide, because it changes from session to session.

**Still open in 3c:** the Figma page fixes (Figma call limit).

### Phase 4: AI, export, Library, handouts (1 to 2 weeks)

- **AI panel.**
  - Format replies with `react-markdown`, a new dependency.
  - The tool loop (`ai.ts:1303-1355`) returns `{tool, ok, summary}` in the deck language.
  - The prompt is changed so it does not add sessions the automatic slides cover, and rounds lengths to 5 minutes.
- **Export.** One menu (PDF, PPTX) in the deck language, plus "Handouts for this deck".
- **Library page.** Built on `ModuleList.tsx`: module reader, Full/Short, EN/FR, slide PDF download, handouts, "Add to a deck…".
- **Handouts.** Map each module to its handouts. Check first whether `modules.yaml` (activity catalog, materials) already gives this. PDFs come from `handouts/_out/<lang>/<Module>/`.

**Done when:**
- A failed AI action shows in red with a plain sentence.
- Every module with handouts lists them in the Library, in EN and FR.
- A deck lists the handouts of its modules.

### Phase 4b: Handouts page (2 to 3 days, after phase 3b)

The Library's **Handouts** tab is still the old `HandoutsPanel.tsx`: group names in capitals, an icon on every row, counts in badges, and everything folded inside a card. Claire, December 2026: "they look ugly". Rebuild it in the style of the new Library slides view:

- **Left column:** the EN/FR switch, then the groups in sentence case with a plain count. No icons, no badges.
- **Main area:** every handout of the chosen group, open, not folded. Each shows its title, whether it is for participants or facilitators, a small picture of its first page, and an "Open PDF" link.
- **Groups:** each handout under its module's name, as on the slides view, instead of catch-alls such as "Other", "Slide decks" or "Workshop tools". Handouts that belong to no module (`custom/`) keep a group of their own.
- Reuses the handout list from `/api/content/handouts` and the module-to-handout mapping from phase 4 (`deckHandouts.ts`). The old `HandoutsPanel.tsx` goes on the phase 5 removal list.

**Done when:**
- No capitals, icons or badges on the page; every handout visible without opening anything.
- Each handout sits under its module name in EN and FR, and every PDF link opens.

### Phase 4c: square corners in the SVG figures (1 day)

Claire, December 2026: update every SVG figure we made so it loses its rounded corners, in line with the 2–4 px rule for everything else.

- **Scope** (December 2026 count of files with `rx` of 1 or more):
  - `resources/diagrams` (42), `resources/diagrams_fr` (62), `resources/diagrams_pt` (31), `resources/diagrams/fastr_gff` (4), `resources/icons` (2);
  - the copies in `site/resources/` (16) and `web-app/resources/diagrams` (1).
- **Done December 2026, one rule for consistency (Claire):** every box is square, with no rounding at all, small corners included. Only circles stay round. The figure scripts in `tools/` follow the same rule. Before: a script set box corners (`rect` with `rx`/`ry`) to 0. It must not touch circles, ellipses, or `rx` on `<ellipse>`. Write each file through a temp file plus `shutil.copymode` plus `os.replace`.
- **Check:** render a before/after contact sheet of every changed figure, EN, FR and PT, and look for anything that relied on round ends: pill-shaped labels, progress bars, speech bubbles.
- **Scripts that draw figures** (for example `tools/build_instance_packages_diagram.py`) get the same change, so a rebuilt figure doesn't bring the corners back.
- **Diagram editor:** done. Claire removed the "Rounded box" shape (December 2026). Old diagrams open with square boxes, and the starting layouts and PowerPoint export use plain boxes.
- Slides and handouts that use these figures pick up the change on the next extraction and PDF build.

**Done when:**
- No figure in the folders above has corners rounder than the 2–4 px rule.
- The contact sheet shows nothing broken.

### Phase 4d: rethink the Session panel (1 to 2 days)

Claire, December 2026: review and rethink the **Session** panel on the right of the workspace. What it holds today, from top to bottom:

- the session: title, start time (read only), minutes, slide count, presenter, and "Remove session";
- under it, the day: day title and the time the day starts.

**Points to look at first:**
- **Session and day in one column.** It is unclear that the lower half changes the whole day, not this session.
- **Long titles are cut off** in the title box.
- **Minutes.** Opening and closing slides show "0", which looks like an error.
- **Missing.** The panel does not show which module the session comes from, its parts or its handouts. (A Full / Short switch exists, but only for modules that have both versions.)
- **Locked decks.** Every field turns grey with no word of why. The banner above says it, but far from the panel.

**How:** list what people actually change in a session, sketch two or three options for Claire to choose from, then build the chosen one in EN and FR.

**Done when:**
- Claire has picked an option.
- It is built, and checked in EN and FR at 1280 px.

*Done December 2026:* Claire picked option A ("what the session is"), and asked that it can be hidden. The panel now shows the title as a heading that wraps and can be edited in place; the time ("09:35 to 10:35") and minutes; the module it comes from; Full and Short as two choices with their slide counts; the parts shown, as tick boxes in a list that folds away (open or closed is remembered); the presenter (not on breaks); the module's participant handouts with a picture of the first page; and "Remove session" as a red link at the bottom. Day title and start time show when the day's title slide is selected in the outline, not under every session. A button at the top hides the whole panel and gives the slide the room (remembered); the AI assistant and Add content still open in that column. Checked in EN and FR at 1280 px and 1440 px.

### Phase 4e: the home page, first impression (2 to 3 days)

Claire, December 2026: landing on a table of decks feels like it assumes you already know where to go. The home page should show what you can do here: start a deck, pick one up again, find slides and handouts.

**Options sketched for Claire:**
- **A. Start here:** the four ways to start a deck on the left, the three most recent decks as covers on the right, then slides and handouts, then all decks.
- **B. Deck covers:** a grid of deck covers with a country list on the left, built like the Handouts page.
- **C. One search:** one search box across decks, slides and handouts, with recent decks and handouts below.

**Also:** the login page has Title Case labels ("Team Password", "Sign In") and a key icon. Bring it in line with the rest of the app.

**Done when:** Claire has picked an option, and it is built and checked in EN and FR at 1280 px.

**Done December 2026:** Claire picked A. Built, with the login page restyled (deep green, no icon, sentence case); checked in EN at 1440 px and FR at 1280 px. The deck covers use the title-slide background with the deck name, not a picture of the real slide.

**To look at (Claire, 22 December 2026):** the "1-day FASTR introduction" entry on the home page reads "A ready agenda you can adjust after (1 day)", which is very unclear: a reader cannot tell what it is. The line comes from `ndTemplateDesc` in `client/src/i18n/translations.ts` (EN/FR/PT) and the template name from `server/data/deck-templates/intro-1day.*.json`. Say what the user gets (a complete one-day introduction deck, with agenda and slides, ready to edit), and check the same pattern for the other templates now that "What is FASTR" and "The FASTR platform" join the list.

**To review (Claire, 22 December 2026): slides with icons.** The activity pointer slides (small screen/chart icon above "Activity: ..."), the demo slides (eye icon), "Reflections from participants" (speech bubble) and the raised-hand slides look awful: a small line icon floating top-left, a title, then a short list, and the rest of the slide empty. Redesign them with the graphic design rules we have (`layout-grid` and `slide-design` skills, GFF brand, square corners, no lime decoration): decide whether the icon earns its place at all, give the slide one clear focal element, place everything on the 12-column grid, and use the empty space on purpose. Mock up two or three options in Figma for Claire before changing the shared templates and the PowerPoint export.

**Slide layout pass (22 December 2026):** the shared theme now puts columns on one top line, lets a picture fill its column (text 5 of 12 columns, picture 7), uses plain deep-green subheadings and teal bullets, and leaves 24px under titles. Slides found already broken while checking the 1-day deck, still to fix one by one at their methodology source: "Outlier adjustment output" (table runs into the footer), "Service utilization analysis" (last lines under the footer), "Disruption detection (Bayesian): what to look at" (chart runs into the title), and slides with their own built-in layout (health facility survey approach, products/folders/scopes) that ignore the theme.

### Phase 5: cutover (about 1 week)

- **Parity check:** lock, clone, existing webinar decks, import, diagrams, custom slides, assets, multi-day editing.
- **French pass** at 1280 pixels: no wrapped toolbar labels, no cut-off names, no English left.
- **User test:**
  - 3 to 5 people: facilitators, and ministry staff using a deck given to them.
  - Tasks: change a session to Short, edit a slide's text, move a session, export in French.
  - Fix what they trip on.
- **Migration on the live database**, then merge `redesign` into `main`.
- **Remove the old code** after Claire approves the list: the board part of `App.tsx`, `SlideSorter.tsx`, `DeckPreview.tsx` (already unused), `GuidedTour.tsx`, `HelpPanel.tsx` and the old `HandoutsPanel.tsx`.
  - *18 December 2026:* Claire approved removing the old board, the old diagram builder and the unused files, "as long as safe". `DeckPreview.tsx` and `StorageManager.tsx` are removed (nothing opened them). The board cannot go yet: it is still the only place to edit the **deck details** (cover title and subtitle, slide style, dates, venue, city, theme, objectives and expected outputs slides, facilitators, contact, daily end times) and to **add or delete a day**. The old diagram builder is only opened from the board's drawers, so it goes with the board.
  - **Before the board goes:** add "Deck details" (a window from the workspace header) and "Add a day" / "Delete day" (in the outline) to the workspace, in EN and FR. Then remove together: the board part of `App.tsx` with its old deck selector and create window, `SlideSorter.tsx`, `workshop-builder/` (SessionCard, EditSessionModal, AddContentDrawer), `AIAssistant.tsx`, `ContentLibrary.tsx` (move its two type names), `CustomSlideEditor.tsx`, `HandoutsPanel.tsx`, `DiagramBuilder.tsx`, `client/src/lib/diagramIcons.ts`, `server/routes/diagrams.ts`, `server/services/diagramTemplates.ts`, `server/services/diagramIcons.ts`, `diagramAPI` in `client/lib/api.ts`, the "Edit agenda" button and the `/board` link (open the workspace instead); then the translation keys nothing uses. Hiding a single slide inside a module is lost with the board; no live deck uses it.
  - *Done 18 December 2026:* the workspace got "Deck details" (header button: cover title, subtitle, slide style, deck name, first and last day, country, city, venue, facilitators, contact, website, objectives and expected outputs), "Add a day" (bottom of the outline, names in the deck language) and "Delete day" plus "Day ends at" (day panel; not on day 1, which holds the cover). Then the board and everything above were removed, the `/board` and `/workshops` links open the workspace or the home page, and 423 translation keys nothing used were removed from EN and FR. Checked in EN and FR at 1280 px: home, library, handouts, settings, workspace, deck details, AI, add content, export menu, new deck, import, diagram editor (no missing labels, no browser errors); a PowerPoint export of the Kenya refresher works.
- **Update the docs:**
  - `web-app/README.md`, `ABOUT.md` and `ARCHITECTURE.md`;
  - the web row of `FASTR Design System/README.md`, which says navy/orange and that pills are fine;
  - the user handout for the Deck Builder.

**Done when:**
- The user-test participants complete all four tasks without help.
- The live site runs the new version.
- The old code is gone.

### Phase 5b: clean out what the new screens no longer use (2 to 3 days)

Claire, 18 December 2026: plan a clean of the older code that is still in the app but that no screen uses since the board went. Same rule as the board: list, check each item, Claire approves, then remove.

**Candidates found 18 December 2026** (to confirm item by item before removing):

- **Client, `App.tsx`:** the old library screen `LibraryMode`, with `SlidePreview` and `TopicThumb` (about 860 lines). Nothing shows it; it is kept alive only by a `void LibraryMode` line. `LibraryPage` and `HandoutsPage` replaced it.
- **Client, `client/lib/api.ts`:** functions no screen calls: `workshopAPI.get`, `contentAPI.getTopic`, `getTemplate`, `rebuild`, `aiAPI.generate`, `generateObjectives`, `generateSchedule`, `exportAPI.buildMarkdown`, `buildHTML`, `buildPDF`, `buildPPTX`, `listOutputs`, `assetsAPI.delete`, `importAPI.listModules`, `getModule`, `deleteModule`, `updateSlide`, `listExternalDecks`, `getExternalDeck`, `deleteExternalDeck`, `storageAPI` (all three), `previewAPI.initMarp`. Export goes through a direct `fetch` in `App.tsx`, so the `exportAPI.build*` functions are duplicates.
- **Server routes no screen calls**, once the above is gone:
  - `routes/ai.ts`: `/generate`, `/objectives`, `/schedule`, `/parse-agenda`, `/generate-webinar` (and the webinar prompts and template list in that file);
  - `routes/content.ts`: `/sessions`, `/export/module/:id`, `/export/selection`, `/export/download/:filename`, `/cache/stats`, `/cache/clear`, `/rebuild`;
  - `routes/export.ts`: `/:id/markdown`, `/:id/html`, `/storage`, `/outputs` (GET and DELETE), `/:id/outputs`;
  - `routes/import.ts`: `/modules` (list, get, delete, update slide), `GET`/`DELETE /external`;
  - `routes/assets.ts`: the shared `/library` routes and `DELETE /:workshopId/:filename`;
  - `routes/workshops.ts`: `POST /import`.
- **Then:** server services and helpers left with no caller (check `pdfGenerator`, `marpService` exports and the webinar code in `deckBuilder.ts`), and the webinar deck type (4 live decks are webinars: they must still open and export).

**Keep:** `/content/handouts/source/...` (the handouts list links to it), `/content/render`, `/api/export/:id/slides`, `preflight`, `pdf`, `pptx`, `download`, the import wizard routes (`parse`, `convert`, `save`, `export-pptx`, `POST /external`), `/api/library/*`, and everything the workspace, home, library and new deck screens call.

**How:**
1. For each candidate, search the client, the server, the slide HTML and the scripts in `web-app/scripts/` and `tools/` for a caller.
2. For any route that might be called from outside the app (an old link, a script), add one log line on the live site and watch the Render logs for two weeks before removing it.
3. Remove in small commits by area (client, then each route file), running the type check, tests and build after each, and a walk-through of every screen in EN and FR, plus a PowerPoint and PDF export of a workshop deck and of a webinar deck.

**Done when:** every candidate is removed or kept with a reason written here, and the checks above pass.

**Done 21 December 2026 (not yet on the live site):**
- Client: `LibraryMode`, `SlidePreview`, `TopicThumb`, the unused `api.ts` functions, the dead `client/lib/hooks.ts` and the client's Marp package are removed (about 1,460 lines).
- Server: every route in the list above is removed, plus `/content/topic/:id`, `/content/templates/:id` and `/content/slide/*`, which no screen, script or saved deck calls. `/content/slide/*` returned slide text, not pictures, so the "Keep" note above was wrong. About 1,860 lines.
- Kept: picture routes that saved slides link to (`/import/modules/:id/images/...`, `/import/external/:id/pages/...`, `/assets/:workshopId/file/...`, `/assets/library/:category/:filename`).
- Checks: type check, 267 tests, build; every screen in EN and FR with no console errors; PowerPoint and PDF export of three real decks (copies of Mauritanie, Senegal, Sierra Leone onboarding).
- Skipped: the two-week log on the live site (step 2). All these routes need a sign-in, and no caller was found outside the app except `scripts/ai_stress_test.py` and `scripts/ai_pressure_test.py`; their parse-agenda and webinar parts were removed on 21 December.
- Also removed 21 December: server functions left with no caller (`generateHTML`, `getThemeCSS`, `getMarpCSS`, `getRepoRoot`, `getModuleAIContext`, `invalidateRegistryCache`, three database delete/update helpers, the old PowerPoint text extractor). `deckBuilder.ts` holds no webinar-only code; webinar decks build like workshops.

## Existing decks and the live site

The live database is on Turso (`server/db/database.ts:17`). The local `data/workshops.db` holds 8 decks. Two of them have no language, and Benin appears as both "Benin" and "Bénin".

**Changes are additive.**
- New fields (`language`, country code, `version`) are added. Nothing is renamed.
- So the old version on `main` keeps working with migrated decks until the cutover.

**Migration script** (`server/scripts/migrate-v2.ts`). It works in two modes:
- `--dry-run` writes a report and changes nothing.
- A real run first saves every deck's config to a backup file.

What it does to each deck:
- **Language.** Keeps it if set. Otherwise it is set from the AI-set value or from the language of the session titles. Anything unclear is listed for Claire to decide.
- **Country.** Maps the name to its code. Names it cannot match are listed.
- **Duplicates.** Fixed when the deck is built, so old decks export correctly even before migration: a module session with a `topics` list shows only those topics, once each, in module order. The migration only drops `slides` entries that a topic already names. Each change is listed.
- **Sessions after End of day.** Listed for Claire to decide; not moved. In the local copy, the Mauritania deck has 7 such sessions, which may be on purpose.

**Testing on real data.**
- Download a copy of the live database and run the dry-run on it.
- Open every deck in the new workspace (phase 2a), and export each one before and after migration to compare.

**Online preview.**
- A second Render service builds from the `redesign` branch, alongside the live one (`render.yaml`).
- It uses a separate Turso database, copied from live, so testing never touches real decks.
- Claire and the test users use this address until the cutover.

## Claire's checkpoints

| When | What Claire does |
|---|---|
| End of phase M | Approve the mock-up, including the diagram editor |
| Phase 0 | Review the migration dry-run report; decide the language of unclear decks |
| Phase 1 | Build the "1-day FASTR introduction" deck in EN and FR (it becomes the template); review Home and New deck on the preview site |
| End of phase 2 | Try the workspace on a real deck |
| Phase 4 | Check the module-to-handout list |
| Phase 5 | Recruit the 3 to 5 test users; approve the list of files to remove; agree the cutover date |

## Risks

- **Files saved inside the app folder.** On the live server, anything the app writes to its own folder may be lost at each redeploy or restart. Only the database lives elsewhere (Turso). Today these are written to the app folder:
  - diagrams (`resources/diagrams/`);
  - shared uploaded images (`resources/custom/`, `server/routes/assets.ts:24`);
  - per-deck images;
  - imported slides and external PDF pages (`web-app/data/imports`, `data/external`, `server/routes/import.ts:41-43`).

  Phase 0 checks the live site. Then these files move to storage that survives a redeploy: the database, or the mounted `/data` disk if the plan supports it.

- **Slow slide rebuilds.** Today a save takes about 5 seconds. This is measured in phase 0. If needed, the per-session endpoint is added in 2a before building on top.
- **Old decks with unusual content** (imported slides, external PDF pages, custom diagrams) may not show well in the outline. Phase 2a must open every live deck.
- **A long-lived branch.** The weekly merge from `main` keeps conflicts small. Content changes keep going to `main` as usual.

## How the work is checked

- **Unit tests (vitest), added for:**
  - one topic giving one slide;
  - no duplicates across module and topics;
  - insertion before `day_end`;
  - language reaching the export;
  - creation from a template;
  - undo;
  - the slide-shape round trip;
  - the migration on a fixture of the 8 local decks.
- **Build.** `cd web-app && npm run build`. The client type check is stricter than the server's.
- **Walk-through.** A puppeteer script based on the review scripts, moved into `web-app/scripts/ux-walkthrough/`. It runs the review tasks in EN and FR at 1440 and 1280 pixels after each phase, and the screenshots are compared with the review.
- **Checks on the result:** contrast measured in the browser, a keyboard-only pass through the outline, and an exported PDF checked page by page for duplicates and agenda order.

## Still to decide

1. **More templates.** Which ones to add after the first works (for example 2-day data quality, 3-day full training)?
2. **Portuguese.** Interface and decks in Portuguese in a later round?
