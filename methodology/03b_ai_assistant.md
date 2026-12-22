# The AI assistant

## Overview

The FASTR platform includes an AI assistant that provides on-demand support for data interpretation and report generation. Many health systems have more data than capacity to analyze it — M&E staff often have limited time for in-depth analysis, analytical skills vary across teams and regions, and turning data into narrative insights requires both technical and contextual knowledge.

The AI assistant helps bridge this gap by explaining trends and patterns in plain language, generating draft reports and key messages, and answering questions about the data or methodology.

To open the assistant, click the **AI** button on the right of the top bar. It opens a chat panel next to the page you are working on.

## Capabilities

### Data exploration and analysis

The AI assistant can query metrics and indicators from installed analysis modules, filter and disaggregate by geography, time, and demographics, view raw CSV data behind metrics and visualizations, and explore data across time periods, locations, and sources.

### Visualization and display

The assistant works inside the product you have open. In a visualization it changes the metric, the chart type, the filters and the disaggregation and updates the figure live; in a slide deck or a report it builds and edits slides and text, and can insert saved visualizations from the Products page. On the Products page itself it can only list products, since no results package is open there.

### Knowledge and documentation

The AI has access to FASTR methodology documentation and can explain indicators and calculation methods. It interprets results with context on data quality, trends, and limitations, and answers questions about health data. It can also explain how to use any part of the app, with step-by-step instructions.

### Presentation and communication

The assistant builds narratives that combine visuals and text, highlighting key findings and patterns. It creates focused views by filtering to relevant subsets and provides evidence-based insights grounded in the underlying data.

## How it works

The AI follows a "read before responding" principle — it never guesses. For data questions, it finds the relevant metric, reads the actual data values, and responds with a visualization. For methodology questions, it looks up documentation, reads the details, and explains in plain language.

## Privacy and sharing

### What's private

Your conversation with the AI and the questions you ask and answers you receive are private to you. Other team members cannot see what you're exploring.

### What's shared

The underlying data, the results packages, and every visualization, slide deck and report saved on the Products page are shared with the team, subject to each product's access settings. Everyone who can open a product sees what the AI changed in it.

## Where the AI provides greatest value

The AI assistant provides the greatest value in two areas: **visualizations** (exploring, modifying, and understanding charts) and **slide decks** (assembling presentations from data and saved charts). It can also query metrics, view module status, and help understand data coverage, though modules and settings are managed directly by users.

## Effective prompting

A good prompt includes six elements: (1) a clear purpose, (2) a defined audience, (3) specific geography, time, and scope, (4) interpretation guidance, (5) an output format, and (6) guardrails to keep the AI grounded in the data. The rule of thumb is simple: before sending a prompt, ask yourself whether it's obvious what you want back — if not, add one more detail.

## When AI helps — and when it doesn't

Not every visualization benefits equally from AI interpretation. When patterns are obvious — for example, all data quality indicators below 1% — additional AI-generated text adds length without adding insight. But when patterns are complex — sustained disruptions across multiple time periods, varying magnitudes, potential structural breaks — AI interpretation can quantify and contextualize patterns that are difficult to assess visually.

## Key principles

AI is an accelerator, not a decision maker. You stay in control of judgement (deciding what matters), interpretation (understanding context), and action (making decisions). All calculations — outlier detection, coverage estimates, data quality scores — use proven statistical formulas, not AI. AI interprets and explains. You decide and act.

---

<!--
////////////////////////////////////////////////////////////////////
//                                                                //
//   _____ _     _____ ____  _____    ____ ___  _   _ _____ _   _ //
//  / ____| |   |_   _|  _ \| ____|  / ___/ _ \| \ | |_   _| \ | |//
//  | (___ | |     | | | | | | |__   | |  | | | |  \| | | | |  \| |//
//   \___ \| |     | | | | | |  __|  | |  | | | | . ` | | | | . ` |//
//   ____) | |___ _| |_| |_| | |____ | |__| |_| | |\  | | | | |\  |//
//  |_____/|_____|_____|____/|______| \____\___/|_| \_| |_| |_| \_|//
//                                                                //
//            Edit workshop slides below this line                //
//                                                                //
////////////////////////////////////////////////////////////////////
-->

<!-- SLIDE:mai_1 -->
## The AI assistant

The FASTR platform includes an AI assistant that provides on-demand support for data interpretation and report generation.

**Context:** Many health systems have more data than capacity to analyze it

- M&E staff often have limited time for in-depth analysis
- Analytical skills vary across teams and regions
- Turning data into narrative insights requires both technical and contextual knowledge

**What it does:** The AI assistant helps bridge this gap by:

- Explaining trends and patterns in plain language
- Generating draft reports and key messages
- Answering questions about the data or methodology
<!-- /SLIDE -->

<!-- SLIDE:mai_3 -->
## What the AI assistant can do

<div class="columns-3" style="align-items: start;">
<div>

**Answer questions about your data**

- "Which regions have the most outliers?"
- "How has reporting completeness changed over time?"
- Creates charts and explanations on the fly

</div>
<div>

**Explain methodology**

- "How are outliers detected?"
- "What does this data quality score mean?"
- Draws from platform documentation

</div>
<div>

**Help build reports**

- Generate slide decks from your data
- Combine saved charts with narrative text
- Create presentations for different audiences

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:mai_3a -->
## Where the AI provides greatest value

<div class="columns">
<div>

**Visualizations** — Explore and understand your data

- Work on the visualization you have open, or insert any saved one into a deck
- Review underlying data for any chart or figure
- Modify visualization parameters including chart type, filters, time periods, and disaggregation levels
- Receive explanations of what each visualization represents

</div>
<div>

**Slide decks** — Build presentations from your findings

- Generate presentation slides including cover pages, section dividers, and content slides
- Incorporate charts, tables, and narrative text into slide layouts
- Transfer visualizations directly into presentations
- Edit, reorder, duplicate, or remove slides as needed

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:mai_4a -->
## How conversations work

**Example conversation:**

You: "Which regions have the most data quality issues?"
AI: *Creates a chart showing data quality scores by region*

You: "What's causing the low score in the Northern region?"
AI: *Breaks down the issues: outliers, completeness gaps, consistency problems*

You: "Create a summary for my director"
AI: *Builds a slide highlighting priority areas for data quality improvement*

**Think of the AI as a data analyst on your team** — someone who can instantly pull reports, create charts, and answer questions about your health data.
<!-- /SLIDE -->

<!-- SLIDE:mai_6 -->
## Tips for better answers

**Be specific about:**

- Which service — "ANC1" instead of "antenatal care services"
- Which time period — "last 12 months" or "2024"
- Which location — "Banadir" or "all regions"

**You can ask for:** Charts, explanations, comparisons, reports, data tables

**Follow-up questions work great:**

1. Start broad: "Show me data quality scores by region"
2. Narrow down: "What about just ANC indicators?"
3. Go deeper: "Why is the Northern region so low?"
4. Take action: "Create a slide about this for my presentation"
<!-- /SLIDE -->

<!-- SLIDE:mai_6a -->
## What makes a good prompt?

| Element | Example |
|---------|---------|
| **Purpose** | *Interpret for a quarterly performance review* |
| **Audience** | *District MoH managers, plain language* |
| **Geography, time, scope** | *Nigeria, 2024-Q1 to Q4, ANC4 and SBA* |
| **Interpretation guidance** | *Identify sustained disruptions; do not speculate on causes* |
| **Output format** | *Three slide-ready bullets, under 15 words each* |
| **Guardrails** | *Do not extrapolate beyond the chart* |

**Rule of thumb:** Before sending, read the prompt back. If it is not obvious what should come back, add one more detail.

<!--
PRESENTER NOTES:
- A good prompt names what you want, who it is for, what data it covers, and what a good answer looks like. Six elements to spell out:
  - Purpose: the task and the use case
  - Audience: who reads it, at what technical level
  - Geography, time, scope: country or subnational area, period, indicators
  - Interpretation guidance: trends, comparisons, or disruptions; description or implications
  - Output format: bullets or narrative; slide-ready or report prose; length
  - Guardrails: stay grounded in the data; flag uncertainty or quality issues
- The point is not memorizing six items. It is the habit of asking "have I told the AI everything it needs?".
- Run a live demo: write a prompt that omits half these elements, run it, then add the missing pieces and re-run. The contrast is the lesson.
- Most common gap in practice: people omit format. The AI defaults to long paragraphs when participants needed slide-ready bullets.
- Second most common gap: people omit guardrails. Without them, the AI fills missing context with plausible-sounding speculation.
- The rule of thumb at the bottom is the one thing participants need to remember from this slide.
-->
<!-- /SLIDE -->

<!-- SLIDE:mai_8 -->
## What happens when you log off

| Content | Saved? | Where |
|---------|--------|-------|
| Your AI conversation | Temporary | In this browser only, visible only to you; lost if the cache is cleared or you change browser or device |
| Slide decks/reports you create | Permanent | On the Products page, visible to anyone with access |
| Saved visualizations | Permanent | Remain on the Products page |
| Downloaded exports | Permanent | Saved to your computer |

<!--
PRESENTER NOTES:
- AI conversations are saved locally in the browser and are visible only to the person using that browser. Refreshing the page or closing the tab will not delete the conversation. The chat history will only disappear if the browser cache is cleared or a different browser or device is used.
-->
<!-- /SLIDE -->

<!-- SLIDE:mai_8a -->
## Private vs shared on the team's Products page

<div class="columns">
<div>

**Private to you:**

- Your conversation with the AI
- Questions you ask and answers you receive

Other team members cannot see what you're exploring.

</div>
<div>

**Shared with team:**

- The underlying data and the results packages
- Visualizations, slide decks and reports saved on the Products page
- What the AI changed in a product, the moment it changed it

Everyone with access to a product sees it.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:mai_8b -->
## How teams work together

| Who | Action | Result |
|-----|--------|--------|
| **Dr. Amina** (Director) | Explores coverage with the AI, creates a deck | Deck visible to all |
| **Mohamed** (Data Manager) | Asks the AI about reporting gaps, saves a chart | Chart on the Products page |
| **Fatima** (Program Officer) | Opens Amina's deck, uses Mohamed's chart, asks the AI to explain | Private explanation |

**Two people can use the AI to add to the same deck at the same time.** Each chat stays private; each AI sees the changes to the deck, not the conversation.

<!--
PRESENTER NOTES:
- Each person sees their own AI conversations and the slides and charts others saved, but not each other's private questions.
-->
<!-- /SLIDE -->

<!-- SLIDE:mai_4 -->
## How the AI assistant works

<div class="columns">
<div>

The AI follows a "read before responding" principle — it never guesses.

**For data questions:**

1. Finds the relevant metric
2. Reads the actual data values
3. Responds with a visualization

**For methodology questions:**

1. Looks up documentation
2. Reads the details
3. Explains in plain language

</div>
<div>

![AI tools diagram h:440](../resources/diagrams/ai_on_rails.svg)

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:mai_2 -->
## AI is an accelerator, not a decision maker

<div class="columns">
<div>

![AI accelerator diagram h:360](../resources/diagrams/ai_accelerator.svg)

</div>
<div>

**You stay in control of:**

- Judgement — deciding what matters
- Interpretation — understanding context
- Action — making decisions

**The numbers come from validated methods**

All calculations (outlier detection, coverage estimates, data quality scores) use proven statistical formulas — not AI.

AI interprets and explains. You decide and act.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:mai_5 -->
## When AI adds little value

<div class="columns">
<div>

**Your interpretation of figure:**

Across all districts, outliers are very low, with all indicators averaging below 1%, suggesting consistent reporting quality.

***When patterns are obvious, more explanation does not improve understanding.***

</div>
<div>

![When AI adds little value](resources/screenshots/ai_little_value_obvious.png)

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:mai_5a -->
## When AI is helpful

<div class="columns">
<div>

**Your interpretation of figure:**

Multiple sustained disruptions through 2023 to 2025, with service use below expected levels during red shaded periods.

**AI interpretation of figure:**

In August 2023, volumes dropped significantly below expected levels (12% shortfall). Disruption intensified from January to May 2025, with February 2025 showing the largest gap at 10,100 cases (20% below expected).

***When patterns are not obvious, AI interpretation can improve our understanding.***

</div>
<div>

![When AI is helpful](resources/screenshots/ai_helpful_complex.png)

</div>
</div>
<!-- /SLIDE -->

---

**Contact**: <fastr@worldbank.org>
