/**
 * A brand: page, grid, fonts, type sizes, spacing, colours. One JSON file per
 * client in ./themes; the engine reads nothing else about the brand.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { z } from 'zod'

const TypeStyle = z.object({ size: z.number(), weight: z.number(), color: z.string() })

// Text on the special slide kinds: size and line height (ratio) in px, space
// before/after in px, optional maximum width.
const KText = z.object({
  size: z.number(), weight: z.number(), color: z.string(), lh: z.number(),
  before: z.number().default(0), after: z.number().default(0), maxW: z.number().optional(),
})

export const Theme = z.object({
  name: z.string(),
  page: z.object({ w: z.number(), h: z.number() }),
  grid: z.object({ margin: z.number(), cols: z.number().int(), colGap: z.number(), rowH: z.number(), rowGap: z.number() }),
  fonts: z.object({
    family: z.string(), dir: z.string(), files: z.record(z.string()),
    /** Drawn for characters the main font lacks (arrows, box drawing, check marks). */
    symbols: z.object({ family: z.string(), dir: z.string(), files: z.record(z.string()) }).optional(),
  }),
  type: z.object({
    title: TypeStyle.extend({ lineHeight: z.number(), maxLines: z.number().int() }),
    subhead: TypeStyle.extend({ lineHeight: z.number(), before: z.number(), after: z.number() }),
    body: TypeStyle.extend({ lineHeightRatio: z.number() }),
    steps: z.array(z.number()).min(1),
    floor: z.number(),
    chrome: z.object({ size: z.number(), color: z.string(), kickerColor: z.string() }),
    maxLineChars: z.number(),
  }),
  spacing: z.object({
    paragraph: z.number(), listItem: z.number(), listIndent: z.number(), orderedIndent: z.number(),
    tableCellY: z.number(), tableCellX: z.number(), tableRowMin: z.number(), columnBlockGap: z.number(),
    // Tighter spacing used with the smaller text step (the app's `compact` slides).
    compact: z.object({ paragraph: z.number(), listItem: z.number(), subheadSize: z.number(), subheadBefore: z.number(), subheadAfter: z.number() }),
  }),
  colors: z.record(z.string()),
  chrome: z.object({ headerH: z.number(), footerTop: z.number(), footerH: z.number() }),
  pictures: z.object({ minFill: z.number(), minScreenshotScale: z.number(), outlineScreenshots: z.boolean() }),
  // Pictures behind covers, sections and breaks, from the repo root. They
  // replace the stock pictures a deck names (resources/backgrounds/), so every
  // deck has the same look whatever theme it was saved with; a deck's own
  // picture elsewhere is kept.
  backgrounds: z.object({ dir: z.string(), cover: z.string().optional(), section: z.string().optional(), break: z.string().optional() }).optional(),
  kinds: z.object({
    cover: z.object({ fill: z.string(), padBottom: z.number(), title: KText, lead: KText, text: KText }),
    section: z.object({ fill: z.string(), title: KText, text: KText }),
    centered: z.object({ title: KText, text: KText }),
    // A session with no slides yet: one large faded word under the title.
    // `tracking` is letter spacing in em; `opacity` fades the word into the background.
    placeholder: z.object({ word: KText, tracking: z.number(), opacity: z.number(), zone: z.number(), text: KText }).optional(),
    break: z.object({ fill: z.string(), kind: KText, title: KText, back: KText }),
    agenda: z.object({ lead: KText, cell: KText, padY: z.number(), padX: z.number(), cols: z.array(z.number()), firstColColor: z.string() }),
    activity: z.object({
      fill: z.string(), title: KText, text: KText, item: z.number(), indent: z.number(),
      strongColor: z.string(), emColor: z.string(), markerColor: z.string(), chromeColor: z.string(), ruleColor: z.string(),
    }),
  }),
})
export type Theme = z.infer<typeof Theme>

const HERE = path.dirname(fileURLToPath(import.meta.url))
// server/engine (source) or dist/server/engine (built): the repo root is the
// first ancestor holding the font folder.
export function repoRoot(): string {
  let d = HERE
  for (let i = 0; i < 6; i++) {
    if (fs.existsSync(path.join(d, 'resources', 'fonts'))) return d
    d = path.dirname(d)
  }
  throw new Error('engine: repository root (resources/fonts) not found')
}

const cache = new Map<string, Theme>()
export function loadTheme(name = 'fastr'): Theme {
  const hit = cache.get(name)
  if (hit) return hit
  // Theme files sit next to the source; the build does not copy JSON, so
  // fall back to the source folder.
  const candidates = [path.join(HERE, 'themes', `${name}.json`), path.join(repoRoot(), 'web-app', 'server', 'engine', 'themes', `${name}.json`)]
  const file = candidates.find(f => fs.existsSync(f))
  if (!file) throw new Error(`engine: theme "${name}" not found`)
  const theme = Theme.parse(JSON.parse(fs.readFileSync(file, 'utf8')))
  cache.set(name, theme)
  return theme
}

/** Grid geometry derived from the theme, in px. */
export function grid(t: Theme) {
  const { margin, cols, colGap, rowH, rowGap } = t.grid
  const innerW = t.page.w - 2 * margin
  const colW = (innerW - (cols - 1) * colGap) / cols
  const row = rowH + rowGap
  return {
    margin, innerW, colW, colGap, row,
    left: margin, right: t.page.w - margin, top: margin, bottom: t.page.h - margin,
    /** x of column c (0-based) and width of a span of n columns */
    x: (c: number) => margin + c * (colW + colGap),
    w: (n: number) => n * colW + (n - 1) * colGap,
  }
}
