// Layout grid for the PowerPoint export (redesign phase 3c).
//
// Rules (Claire, 17 December 2026):
// - One spacing unit, the margin M. Column gap = M/2, row gap = half the
//   column gap, spacing between blocks = multiples of the row gap.
// - 12 columns × 12 rows inside the margins. Every element starts on a column
//   and row edge and spans whole columns (and whole rows for text).
// - Only colour blocks and background pictures may go past the margins.
// - Same element, same place on every slide of the same kind.
// - Fixed type sizes for projection. Text that does not fit is never shrunk:
//   the slide is split, and the export says so.
//
// Pure functions only (no pptxgenjs), so the rules are unit-tested. Text is
// measured with Carlito's character widths (same widths as Calibri).

import metrics from './fontMetrics.json' with { type: 'json' }

export const SLIDE_W = 13.333
export const SLIDE_H = 7.5
export const M = 0.65                      // margin: 4.9% of the slide width
export const COL_GAP = M / 2
export const ROW_GAP = COL_GAP / 2
export const COLS = 12
export const ROWS = 12
export const INNER_W = SLIDE_W - 2 * M
export const INNER_H = SLIDE_H - 2 * M
export const COL_W = (INNER_W - (COLS - 1) * COL_GAP) / COLS
export const ROW_H = (INNER_H - (ROWS - 1) * ROW_GAP) / ROWS

export interface Box { x: number; y: number; w: number; h: number }

/** Left edge of column c (0-based). */
export const colX = (c: number): number => M + c * (COL_W + COL_GAP)
/** Top edge of row r (0-based). */
export const rowY = (r: number): number => M + r * (ROW_H + ROW_GAP)
export const spanW = (n: number): number => n * COL_W + (n - 1) * COL_GAP
export const spanH = (n: number): number => n * ROW_H + (n - 1) * ROW_GAP
/** The box covering columns c..c+cs-1 and rows r..r+rs-1. */
export const cell = (c: number, cs: number, r: number, rs: number): Box =>
  ({ x: colX(c), y: rowY(r), w: spanW(cs), h: spanH(rs) })

// Zones on every content slide. The title takes two rows, or three when it
// runs to two lines; the body runs from the row after it to the last row.
// Set per slide with setTitleRows. The topic line and the footer are running
// heads in the top and bottom margins, not on the grid rows.
export const ZONE = {
  titleRow: 0, titleRows: 2,
  bodyRow: 2, bodyRows: 10,
  lastRow: ROWS - 1,
}
export function setTitleRows(n: number): void {
  ZONE.titleRows = n
  ZONE.bodyRow = ZONE.titleRow + n
  ZONE.bodyRows = ROWS - ZONE.bodyRow
}
/** Running head: the top margin band. */
export const HEAD = { x: M, y: 0, w: SLIDE_W - 2 * M, h: M }
/** Footer rule a quarter-margin below the grid; the footer text sits in the
 *  rest of the bottom margin band. */
export const FOOTER_RULE_Y = SLIDE_H - M + M / 4
export const FOOT = { x: M, y: FOOTER_RULE_Y, w: SLIDE_W - 2 * M, h: SLIDE_H - FOOTER_RULE_Y }
/** Accent bar left of the title: a colour block, so it may sit in the margin. */
export const ACCENT_BAR = { x: M - 0.08 - COL_GAP / 2, w: 0.08 }

// Type scale (points) for a projected slide.
export const TYPE = {
  chrome: 10,
  title: 36,      // GFF guidelines for PowerPoint: titles 36-44
  lead: 28,       // one or two short paragraphs, nothing else
  large: 22,      // a short text-only slide
  subhead: 24,
  body: 18,       // GFF guidelines: body 16-28
  small: 16,      // tables, notes, captions (the guideline minimum)
}

/** Text steps for a slide that would otherwise spill onto another slide by a
 *  little: body/table 18/16, then 16/14, then 14/13 pt. The export lays each
 *  slide out at every step and keeps the largest step that needs the fewest
 *  slides, so text only gets smaller when that keeps it on one slide (Claire,
 *  Dec 2026: a sentence or one table row alone on a slide is worse than
 *  smaller text). 14 pt body is the floor for projected text. */
const TYPE_STEPS = [
  { body: 18, small: 16, subhead: 24, lead: 28, large: 22 },
  { body: 16, small: 14, subhead: 22, lead: 24, large: 20 },
  { body: 14, small: 13, subhead: 20, lead: 22, large: 18 },
]
export const TYPE_STEP_COUNT = TYPE_STEPS.length
export function setTypeStep(k: number): void { Object.assign(TYPE, TYPE_STEPS[k]) }
export const LINE = 1.3                       // body line spacing, in ems (set exactly)
export const TITLE_LINE = 1.15
export const BULLET_INDENT_PT = 18            // hanging indent of a bullet
const PT = 72
export const SPACE = {                        // space after each block, points
  bullet: 8,
  paragraph: 12,
  header: 6,
  beforeHeader: 12,
}

// ── Measuring text ───────────────────────────────────────────────────────────

const WIDTHS = metrics as unknown as { regular: Record<string, number>; bold: Record<string, number> }
const FALLBACK_EM = 0.5

/** Width in inches of `text` at `size` points. */
export function textWidth(text: string, size: number, bold = false): number {
  const table = bold ? WIDTHS.bold : WIDTHS.regular
  let em = 0
  for (const ch of text) em += table[ch] ?? FALLBACK_EM
  return (em * size) / PT
}

/** Number of lines `text` wraps to in a box `width` inches wide (word wrap).
 *  Words between **markers** are measured bold. */
export function lineCount(text: string, size: number, width: number, bold = false): number {
  const words = text.split(/\s+/).filter(Boolean)
  if (words.length === 0) return 1
  let inBold = false
  let lines = 1
  let used = 0
  for (const raw of words) {
    const opens = raw.startsWith('**')
    if (opens) inBold = true
    const w = raw.replace(/\*\*/g, '')
    const b = bold || inBold
    if ((raw.match(/\*\*/g) || []).length % 2 === 1 && !opens) inBold = false
    else if (opens && raw.length > 2 && raw.endsWith('**') && (raw.match(/\*\*/g) || []).length === 2) inBold = false
    if (!w) continue
    const ww = textWidth(w, size, b)
    const space = textWidth(' ', size, b)
    if (used === 0) { used = ww; continue }
    if (used + space + ww <= width) used += space + ww
    else { lines++; used = ww }
  }
  return lines
}

export type BlockKind = 'header' | 'bullet' | 'paragraph'
export interface TextBlock { kind: BlockKind; text: string }

/** Height in inches of blocks set at `body` points in a box `width` inches wide. */
export function textHeight(blocks: TextBlock[], body: number, width: number): number {
  let h = 0
  blocks.forEach((b, i) => {
    const size = b.kind === 'header' ? TYPE.subhead : body
    const w = b.kind === 'bullet' ? width - BULLET_INDENT_PT / PT : width
    if (b.kind === 'header' && i > 0) h += SPACE.beforeHeader / PT
    h += (lineCount(b.text, size, w, b.kind === 'header') * size * LINE) / PT
    if (i < blocks.length - 1) h += SPACE[b.kind] / PT
  })
  return h
}

// Body text spans the full 12 columns (Claire, 2026-12-23): a 9-column
// measure left a blank strip beside short intros and full-width pictures.
export const MAX_LINE_CHARS = 110

/** Widest whole-column span whose lines hold at most MAX_LINE_CHARS
 *  characters of ordinary text at `size` points. */
export function textCols(size: number): number {
  const avgChar = textWidth('The quick brown fox jumps over the lazy dog. ', size) / 45
  for (let n = COLS; n >= 1; n--) if (spanW(n) / avgChar <= MAX_LINE_CHARS) return n
  return 1
}

/** Whole rows needed for a height in inches. */
export function rowsFor(h: number): number {
  let n = 1
  while (spanH(n) < h - 1e-6) n++
  return n
}

/** Body size for a text-only slide: the lead size for one or two short
 *  paragraphs, otherwise the body size. */
export function bodySizeFor(blocks: TextBlock[]): number {
  const short = blocks.length <= 2 && blocks.every(b => b.kind === 'paragraph')
    && blocks.reduce((n, b) => n + b.text.length, 0) <= 220
  if (short) return TYPE.lead
  // A short text-only slide: one step up the scale, when the text takes at
  // most half the body at the body size and still fits one column at the
  // larger size.
  const rows = ZONE.bodyRows
  const bodyRows = rowsFor(textHeight(blocks, TYPE.body, spanW(textCols(TYPE.body))))
  if (bodyRows <= rows / 2 + 1
    && rowsFor(textHeight(blocks, TYPE.large, spanW(textCols(TYPE.large)))) <= rows) return TYPE.large
  return TYPE.body
}

/** Splits blocks into runs that each fit `rows` body rows at `size` in `cols`
 *  columns. A single block too long for one slide stays whole (and overflows). */
export function splitBlocks(blocks: TextBlock[], size: number, cols: number, rows: number): TextBlock[][] {
  // Fill greedily to learn how many slides are needed, then find the smallest
  // height per slide that still needs no more slides, so the parts come out
  // about even instead of one full slide and one nearly empty one.
  // Breaking at subheads is preferred whenever it needs no more parts.
  const plain = greedySplit(blocks, size, cols, spanH(rows), false)
  if (plain.length <= 1) return plain
  const heads = greedySplit(blocks, size, cols, spanH(rows), true)
  const byHeads = heads.length <= plain.length
  const full = byHeads ? heads : plain
  let lo = 0, hi = spanH(rows)
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2
    if (greedySplit(blocks, size, cols, mid, byHeads).length <= full.length) hi = mid
    else lo = mid
  }
  return greedySplit(blocks, size, cols, hi, byHeads)
}

function greedySplit(blocks: TextBlock[], size: number, cols: number, maxH: number, atHeads: boolean): TextBlock[][] {
  const pages: TextBlock[][] = []
  let cur: TextBlock[] = []
  for (const b of blocks) {
    const next = [...cur, b]
    if (cur.length && textHeight(next, size, spanW(cols)) > maxH + 1e-9) {
      // Break before the last subhead on the page when that still leaves the
      // page at least half full, so each part starts with its own heading;
      // otherwise keep a subhead with what follows it.
      let k = -1
      for (let i = cur.length - 1; i > 0; i--) if (cur[i].kind === 'header') { k = i; break }
      if (k > 0 && (atHeads || textHeight(cur.slice(0, k), size, spanW(cols)) >= maxH / 2)) {
        pages.push(cur.slice(0, k)); cur = [...cur.slice(k), b]
        if (textHeight(cur, size, spanW(cols)) > maxH + 1e-9) { const last = cur.pop()!; pages.push(cur); cur = [last] }
      } else {
        const last = cur[cur.length - 1]
        if (last.kind === 'header' && cur.length > 1) { cur.pop(); pages.push(cur); cur = [last, b] }
        else { pages.push(cur); cur = [b] }
      }
    } else cur = next
  }
  if (cur.length) pages.push(cur)
  return pages
}

// ── Pictures ─────────────────────────────────────────────────────────────────

/** A picture placed in whole columns: the widest span of at most `cols`
 *  columns whose height (from the picture's shape) fits `maxH`. Starts at
 *  column `c` and row top `y`; its height follows the picture's shape. */
export function pictureInColumns(aspect: number, c: number, cols: number, y: number, maxH: number,
  center = false): Box | null {
  for (let n = cols; n >= 1; n--) {
    const w = spanW(n)
    const h = w / aspect
    if (h <= maxH + 1e-6) {
      const start = center ? c + Math.floor((cols - n) / 2) : c
      return { x: colX(start), y, w, h }
    }
  }
  return null
}

// ── Text + picture ───────────────────────────────────────────────────────────

export interface TextPicturePlan {
  layout: 'side' | 'stack'
  text: Box
  picture: Box
  fits: boolean
}

/** Where text and one picture go in the body zone. Tries text in the first 4
 *  to 8 columns with the picture beside it, and text above the picture. Keeps
 *  the arrangement where the text fits at body size and the picture is
 *  largest. `fits: false` when no arrangement holds the text. */
export function planTextPicture(blocks: TextBlock[], aspect: number): TextPicturePlan {
  const r0 = ZONE.bodyRow, rows = ZONE.bodyRows
  const plans: Array<TextPicturePlan & { area: number }> = []

  for (const n of [4, 5, 6, 7, 8]) {
    const th = textHeight(blocks, TYPE.body, spanW(n))
    const pic = pictureInColumns(aspect, n, COLS - n, rowY(r0), spanH(rows))
    if (!pic) continue
    const tr = Math.min(rows, rowsFor(th))
    plans.push({
      layout: 'side', fits: th <= spanH(rows) + 1e-6,
      text: cell(0, n, r0, tr), picture: pic, area: pic.w * pic.h,
    })
  }
  const tc = textCols(TYPE.body)
  const fullH = textHeight(blocks, TYPE.body, spanW(tc))
  const tr = rowsFor(fullH)
  if (tr <= rows - 3) {
    const pic = pictureInColumns(aspect, 0, COLS, rowY(r0 + tr), spanH(rows - tr), true)
    if (pic) plans.push({ layout: 'stack', fits: true, text: cell(0, tc, r0, tr), picture: pic, area: pic.w * pic.h })
  }

  const fitting = plans.filter(p => p.fits)
  const pool = fitting.length ? fitting : plans
  pool.sort((a, b) => b.area - a.area)
  const { area: _a, ...best } = pool[0]
  return best
}

// ── Flow: text and table rows down a column, over as many slides as needed ──

/** Height of one grid module including the gap below it. Table rows take a
 *  whole number of modules, so rows line up with the grid. */
export const MODULE = ROW_H + ROW_GAP
export const CELL_PAD = { l: 0, r: 0.15, t: 0.05, b: 0.05 }

/** Grid modules one table row needs: its tallest cell at the small size. */
export function tableRowModules(cells: string[], width: number, header: boolean): number {
  const cw = width / Math.max(1, cells.length) - CELL_PAD.l - CELL_PAD.r
  const lines = Math.max(1, ...cells.map(c => lineCount(c, TYPE.small, cw, header)))
  const h = (lines * TYPE.small * LINE) / PT + CELL_PAD.t + CELL_PAD.b
  return Math.max(1, Math.ceil(h / MODULE - 1e-6))
}

export type FlowItem<T = unknown> =
  | { kind: 'text'; block: TextBlock; src: T }
  | { kind: 'row'; cells: string[]; header: boolean }

export type FlowSegment<T = unknown> =
  | { kind: 'text'; items: Array<{ block: TextBlock; src: T }>; rows: number }
  | { kind: 'table'; header: string[] | null; rows: string[][]; modules: number[] }

/** Lays items down a column `cols` wide: `firstRows` rows on the first slide,
 *  `laterRows` on each later one. Text groups take whole rows; each table row
 *  takes whole modules; a table continuing on a new slide repeats its header.
 *  `overflow` is true when one item alone is taller than a whole slide. */
export function flow<T>(items: FlowItem<T>[], cols: number, firstRows: number, laterRows: number,
  textColsN: number = cols, firstPages = 1): { pages: FlowSegment<T>[][]; overflow: boolean } {
  const width = spanW(cols)
  const tWidth = spanW(Math.min(cols, textColsN))
  const pages: FlowSegment<T>[][] = [[]]
  let cap = firstRows
  let used = 0
  let overflow = false
  let header: string[] | null = null
  const page = () => pages[pages.length - 1]
  const newPage = () => { pages.push([]); cap = pages.length <= firstPages ? firstRows : laterRows; used = 0 }
  const last = () => page()[page().length - 1]

  for (const it of items) {
    if (it.kind === 'text') {
      header = null
      let seg = last()
      if (!seg || seg.kind !== 'text') {
        seg = { kind: 'text', items: [], rows: 0 }
        page().push(seg)
      }
      const s = seg as Extract<FlowSegment<T>, { kind: 'text' }>
      const next = [...s.items, { block: it.block, src: it.src }]
      const rows = rowsFor(textHeight(next.map(x => x.block), TYPE.body, tWidth))
      if (used - s.rows + rows <= cap) { used += rows - s.rows; s.items = next; s.rows = rows; continue }
      if (s.items.length === 0) page().pop()
      newPage()
      const r1 = rowsFor(textHeight([it.block], TYPE.body, tWidth))
      if (r1 > cap) overflow = true
      page().push({ kind: 'text', items: [{ block: it.block, src: it.src }], rows: Math.min(r1, cap) })
      used = Math.min(r1, cap)
    } else {
      const mods = tableRowModules(it.cells, width, it.header)
      if (mods > cap) overflow = true
      if (it.header) {
        header = it.cells
        if (used + mods > cap && page().length) newPage()
        page().push({ kind: 'table', header: it.cells, rows: [], modules: [mods] })
        used += mods
        continue
      }
      let t = last()
      if (used + mods > cap) {
        newPage()
        t = undefined as any
        if (header) {
          const hm = tableRowModules(header, width, true)
          page().push({ kind: 'table', header, rows: [], modules: [hm] })
          used = hm
          t = last()
        }
      }
      if (!t || t.kind !== 'table') {
        t = { kind: 'table', header: null, rows: [], modules: [] }
        page().push(t)
      }
      t.rows.push(it.cells)
      t.modules.push(mods)
      used += mods
    }
  }
  return { pages: pages.filter(p => p.length), overflow }
}
