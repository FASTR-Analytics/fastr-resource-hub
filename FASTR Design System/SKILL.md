---
name: fastr-design
description: Use this skill to generate well-branded interfaces and assets for FASTR (Frequent Assessments and Systems Tools for Resilience), a GFF / World Bank initiative producing workshop decks, methodology documentation, and a deck-builder web app. Contains essential design guidelines, colors, type, fonts, assets, and UI kit components for prototyping decks and product surfaces.
user-invocable: true
---

Read the `README.md` file within this skill, and explore the other available files (`colors_and_type.css`, `assets/`, `slides/`, `ui_kits/web/`, `preview/`).

If creating visual artifacts (slides, mocks, throwaway prototypes), copy assets out of `assets/` and create static HTML files for the user to view. For decks, start from a template in `slides/` and swap in content — keep Poppins and the GFF greens, follow the *PowerPoint slides* section of README.md (grid, sizes, topic line and footer), and use no lime decoration (lime is for the FASTR logo only). For web/product UI, start from `ui_kits/web/` — Poppins for titles and Inter for text, a deep green `#00413C` header bar with white outlined buttons, logo green `#0A544F` primary buttons, teal `#1FA29C` focus rings, blue `#21568C` links, GFF Tone `#FEF7F1` page with white panels, 1px `#E6DDD3` rules instead of shadows, `#C9BFB4` input borders, 2–4px corners, sentence case, and no pills, gradients, all-caps labels or lime.

If working on production code (e.g. extending the upstream `FASTR-Analytics/fastr-resource-hub` repo), copy assets and read the rules in `README.md` to become an expert in designing with this brand — pay attention to the **content fundamentals** section, especially sentence-case headings, the no-emoji rule, and the "Step / Part" labelling convention.

If the user invokes this skill without any other guidance, ask them what they want to build or design — a deck, a website mock, a one-off graphic — ask whether it's a workshop deck (Poppins palette) or a product surface (Deck Builder web app palette), and act as an expert designer who outputs HTML artifacts *or* production code, depending on the need.
