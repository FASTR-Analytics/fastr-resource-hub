/**
 * Automatic layout: for each slide, try a small set of grid layouts, measure
 * each one with the real font, score it, keep the best. The result is a list
 * of positioned elements that every renderer draws the same way.
 */
import type { Block, Chrome, Run, Slide } from './model.js'
import path from 'path'
import { type Theme, grid, repoRoot } from './theme.js'
import { type Line, measureText, textWidth } from './measure.js'
import { layoutWithSplit } from './split.js'
import { layoutActivity, layoutAgenda, layoutBreak, layoutCentered, layoutPage, layoutCover, layoutPlaceholder, layoutSection } from './kinds.js'

// ── Positioned elements ──────────────────────────────────────────────────────

export interface TextStyleOut { size: number; weight: number; italic?: boolean; color: string; lineHeight: number; boldColor?: string; italicColor?: string; tracking?: number }
export interface TextEl { type: 'text'; x: number; y: number; w: number; lines: Line[]; natural?: boolean; style: TextStyleOut; role: string; align?: 'left' | 'center'; marker?: { text: string; x: number; color: string } }
export interface ImageEl { type: 'image'; x: number; y: number; w: number; h: number; src: string; kind: string; outline: boolean; alt: string; natW: number }
export interface RuleEl { type: 'rule'; x: number; y: number; w: number; weight: number; color: string }
export interface TableEl {
  type: 'table'; x: number; y: number; colW: number[]; rowH: number[]
  cells: { lines: Line[]; natural?: boolean; style: TextStyleOut }[][]   // row 0 = header when hasHeader
  hasHeader: boolean; padX: number; padY: number
}
export type El = TextEl | ImageEl | RuleEl | TableEl

export interface Issue { rule: string; detail: string }
export interface Scored {
  name: string
  bodySize: number
  fits: boolean
  score: number
  parts: Record<string, number>
}
export interface SlideLayout {
  slide: Slide
  /** Slide colour; the theme background when not set. */
  fill?: string
  /** Running head and footer to draw (none on covers and breaks). */
  chrome: Chrome
  /** Light running head and footer, for dark slides. */
  dark?: boolean
  els: El[]
  chosen: Scored
  candidates: Scored[]
  issues: Issue[]
}

// ── Flow: stack blocks top to bottom in one column ───────────────────────────

interface Flow { els: El[]; h: number; lineChars: number[]; minSize: number }

function bodyStyle(t: Theme, size: number): TextStyleOut {
  return { size, weight: t.type.body.weight, color: t.colors.ink, lineHeight: size * t.type.body.lineHeightRatio, italicColor: t.colors.em }
}

function flowBlocks(t: Theme, blocks: Block[], x: number, y0: number, w: number, size: number, imageMaxH: number): Flow {
  const els: El[] = []
  const lineChars: number[] = []
  let y = y0
  let prevAfter = 0
  let minSize = size
  const compact = size < t.type.body.size
  const cs = t.spacing.compact
  const gapP = compact ? cs.paragraph : t.spacing.paragraph
  const gapLi = compact ? cs.listItem : t.spacing.listItem
  const place = (h: number, before: number, after: number) => { y += els.length || y > y0 ? Math.max(prevAfter, before) : 0; const top = y; y += h; prevAfter = after; return top }
  const chars = (lines: Line[]) => lines.forEach(l => lineChars.push(l.frags.reduce((n, f) => n + f.text.length, 0)))

  for (const b of blocks) {
    switch (b.type) {
      case 'paragraph': {
        const st = bodyStyle(t, size)
        const m = measureText(t, b.runs, st, w, { wrap: 'pretty', lineHeight: st.lineHeight })
        const top = place(m.h, 0, gapP)
        els.push({ type: 'text', x, y: top, w, lines: m.lines, natural: m.natural, style: st, role: 'paragraph' })
        chars(m.lines)
        break
      }
      case 'subhead': {
        const s = t.type.subhead
        const hs = compact ? cs.subheadSize : s.size
        const st: TextStyleOut = { size: hs, weight: s.weight, color: s.color, lineHeight: s.lineHeight * (hs / s.size) }
        const m = measureText(t, b.runs, st, w, { wrap: 'balance', lineHeight: st.lineHeight })
        const top = place(m.h, compact ? cs.subheadBefore : s.before, compact ? cs.subheadAfter : s.after)
        els.push({ type: 'text', x, y: top, w, lines: m.lines, natural: m.natural, style: st, role: 'subhead' })
        break
      }
      case 'quote': {
        const st = { ...bodyStyle(t, size), italic: true, color: t.colors.quote, italicColor: undefined }
        for (const p of b.paragraphs) {
          const m = measureText(t, p, st, w, { wrap: 'pretty', lineHeight: st.lineHeight })
          const top = place(m.h, 0, gapP)
          els.push({ type: 'text', x, y: top, w, lines: m.lines, natural: m.natural, style: st, role: 'quote' })
          chars(m.lines)
        }
        break
      }
      case 'list': {
        const st = bodyStyle(t, size)
        // Numbers get room for the widest one ("20." needs more than "9.").
        const last = (b.start ?? 1) - 1 + b.items.filter(it => !it.depth).length
        const indent = b.ordered || b.items.some(it => it.n !== undefined)
          ? Math.max(t.spacing.orderedIndent * size, textWidth(t, `${last}.`, st) + 0.35 * size)
          : t.spacing.listIndent * size
        let num = (b.start ?? 1) - 1   // top-level items only are numbered
        b.items.forEach((it, k) => {
          if (it.depth === 0) num++
          const ix = x + indent * (it.depth + 1)
          const m = measureText(t, it.runs, st, w - indent * (it.depth + 1), { wrap: 'pretty', lineHeight: st.lineHeight })
          const top = place(m.h, k === 0 ? 0 : gapLi, k === b.items.length - 1 ? gapP : gapLi)
          els.push({
            type: 'text', x: ix, y: top, w: w - indent * (it.depth + 1), lines: m.lines, natural: m.natural, style: st, role: 'list',
            marker: { text: b.ordered && !it.depth ? `${num}.` : it.n !== undefined ? `${it.n}.` : it.depth ? '–' : '•', x: ix - indent, color: t.colors.accent },
          })
          chars(m.lines)
        })
        break
      }
      case 'table': {
        const tsize = size * (21.3333 / 24)
        minSize = Math.min(minSize, tsize)
        const tb = layoutTable(t, b, x, w, tsize)
        const top = place(tb.h, 0, gapP)
        tb.el.y = top
        els.push(tb.el)
        break
      }
      case 'image': {
        // A picture inside a text column: full column width, capped height.
        const k = Math.min(w / b.width, imageMaxH / b.height, b.wantW ? b.wantW / b.width : b.kind === 'icon' ? 90 / b.height : Infinity)
        const iw = b.width * k, ih = b.height * k
        const top = place(ih, 0, gapP)
        els.push({ type: 'image', x: x + (b.kind === 'icon' ? 0 : (w - iw) / 2), y: top, w: iw, h: ih, src: b.src, kind: b.kind, outline: b.kind === 'screenshot' && t.pictures.outlineScreenshots, alt: b.alt, natW: b.width })
        break
      }
    }
  }
  return { els, h: y - y0, lineChars, minSize }
}

export function layoutTable(t: Theme, b: Extract<Block, { type: 'table' }>, x: number, w: number, size: number): { el: TableEl; h: number } {
  const padX = t.spacing.tableCellX, padY = t.spacing.tableCellY
  const rows = b.header.length ? [b.header, ...b.rows] : b.rows
  const nCols = Math.max(...rows.map(r => r.length))
  const lh = size * 1.3
  const styleFor = (r: number, c: number, cell: Run[]): TextStyleOut => {
    const head = b.header.length > 0 && r === 0
    return { size, weight: head ? 700 : 400, color: head ? t.colors.tableHead : t.colors.ink, lineHeight: lh, italic: false, italicColor: t.colors.em, ...(cell.length && cell.every(rn => rn.bold) ? { weight: 700 } : {}) }
  }
  // Column widths like a browser's auto table at 100% width: natural
  // (one-line) widths, shrunk towards the longest word when too wide.
  const maxW = new Array(nCols).fill(0), minW = new Array(nCols).fill(0)
  rows.forEach((row, r) => row.forEach((cell, c) => {
    const st = styleFor(r, c, cell)
    const one = measureText(t, cell, st, 1e6, { lineHeight: lh })
    maxW[c] = Math.max(maxW[c], one.w + padX)
    const words = measureText(t, cell, st, 1, { lineHeight: lh })
    minW[c] = Math.max(minW[c], words.w + padX)
  }))
  let colW: number[]
  const sumMax = maxW.reduce((a, v) => a + v, 0)
  const sumMin = minW.reduce((a, v) => a + v, 0)
  if (sumMax <= w) colW = maxW.map(v => v + ((w - sumMax) * v) / sumMax)
  else if (sumMin >= w) colW = minW.map(v => (v * w) / sumMin)
  else colW = minW.map((v, c) => v + ((w - sumMin) * (maxW[c] - minW[c])) / (sumMax - sumMin))
  const cells = rows.map((row, r) => colW.map((cw, c) => {
    const cell = row[c] ?? []
    const st = styleFor(r, c, cell)
    const m = measureText(t, cell, st, cw - padX, { wrap: 'pretty', lineHeight: lh })
    return { lines: m.lines, natural: m.natural, style: st }
  }))
  const rowH = cells.map(row => Math.max(t.spacing.tableRowMin * (size / 21.3333), ...row.map(c => c.lines.length * lh + 2 * padY)))
  return { el: { type: 'table', x, y: 0, colW, rowH, cells, hasHeader: b.header.length > 0, padX, padY }, h: rowH.reduce((a, v) => a + v, 0) }
}

// ── Candidates ───────────────────────────────────────────────────────────────

interface Region { x: number; y: number; w: number; h: number }

interface Built { name: string; els: El[]; fits: boolean; parts: Record<string, number>; size: number }

function picturesIn(blocks: Block[]) { return blocks.filter((b): b is Extract<Block, { type: 'image' }> => b.type === 'image' && b.kind !== 'icon') }

function fitImage(img: Extract<Block, { type: 'image' }>, box: Region, alignX: 'center' | 'left' = 'center') {
  const k = Math.min(box.w / img.width, box.h / img.height)
  const w = img.width * k, h = img.height * k
  return { x: alignX === 'center' ? box.x + (box.w - w) / 2 : box.x, y: box.y, w, h, k }
}

function imageEl(t: Theme, img: Extract<Block, { type: 'image' }>, f: { x: number; y: number; w: number; h: number }): ImageEl {
  return { type: 'image', ...f, src: img.src, kind: img.kind, outline: img.kind === 'screenshot' && t.pictures.outlineScreenshots, alt: img.alt, natW: img.width }
}

/** Scores shared by all candidates (lower is better). */
function pictureParts(t: Theme, imgs: { img: Extract<Block, { type: 'image' }>; drawn: { w: number; h: number }; box: Region }[], region: Region) {
  let fill = 0, shot = 0, small = 0
  for (const { img, drawn, box } of imgs) {
    const f = (drawn.w * drawn.h) / Math.max(1, box.w * box.h)
    if (f < t.pictures.minFill) fill += t.pictures.minFill - f
    const scale = drawn.w / img.width
    if (img.kind === 'screenshot' && scale < t.pictures.minScreenshotScale) shot += t.pictures.minScreenshotScale - scale
    small += 1 - Math.min(1, (drawn.w * drawn.h) / (region.w * region.h))
  }
  return { fill, shot, small: imgs.length ? small / imgs.length : 0 }
}

function lineLengthPart(t: Theme, chars: number[]): number {
  if (!chars.length) return 0
  const multi = chars.filter(c => c > 0)
  const avg = multi.reduce((a, v) => a + v, 0) / multi.length
  const long = Math.max(0, avg - t.type.maxLineChars) / t.type.maxLineChars
  const short = chars.length > 2 && avg < 28 ? (28 - avg) / 28 : 0
  return long + short
}

function textOnly(t: Theme, blocks: Block[], r: Region, size: number): Built {
  const f = flowBlocks(t, blocks, r.x, r.y, r.w, size, r.h)
  return { name: 'text', els: f.els, fits: f.h <= r.h + 0.5, size, parts: { lines: lineLengthPart(t, f.lineChars) } }
}

function stack(t: Theme, blocks: Block[], r: Region, size: number): Built | null {
  const imgs = picturesIn(blocks)
  if (!imgs.length) return null
  const text = blocks.filter(b => !imgs.includes(b as never))
  // Pictures go where the author put them: above the text when they come first.
  const picsFirst = blocks.indexOf(imgs[0]) < blocks.findIndex(b => !imgs.includes(b as never))
  const probe = flowBlocks(t, text, r.x, r.y, r.w, size, r.h)
  const gap = text.length ? t.spacing.paragraph : 0
  const h = r.h - probe.h - gap
  if (h < 60) return { name: 'stack', els: probe.els, fits: false, size, parts: {} }
  const n = imgs.length
  const cw = (r.w - (n - 1) * t.grid.colGap) / n
  const placed = imgs.map((img, i) => {
    const box = { x: r.x + i * (cw + t.grid.colGap), y: r.y, w: cw, h }
    return { img, box, drawn: fitImage(img, box) }
  })
  const picH = Math.max(...placed.map(p => p.drawn.h))
  const top = picsFirst ? r.y : r.y + probe.h + gap
  for (const p of placed) { p.box.y = top; p.drawn.y = top }
  const f = picsFirst ? flowBlocks(t, text, r.x, r.y + picH + gap, r.w, size, r.h) : probe
  // Pictures take the room they need, not more: no stretching past natural size for screenshots.
  for (const p of placed) if (p.img.kind === 'screenshot' && p.drawn.w > p.img.width) { const k = p.img.width / p.drawn.w; p.drawn.w *= k; p.drawn.h *= k; p.drawn.x = p.box.x + (p.box.w - p.drawn.w) / 2 }
  const els = [...f.els, ...placed.map(p => imageEl(t, p.img, p.drawn))]
  return { name: `stack${n > 1 ? `-${n}` : ''}`, els, fits: f.h + gap + 60 <= r.h, size, parts: { ...pictureParts(t, placed, r), lines: lineLengthPart(t, f.lineChars) } }
}

function side(t: Theme, blocks: Block[], r: Region, size: number, picCols: number, pictureLeft: boolean): Built | null {
  const imgs = picturesIn(blocks)
  if (imgs.length !== 1) return null
  const img = imgs[0]
  const text = blocks.filter(b => b !== img)
  if (!text.length) return null
  const g = grid(t)
  const textCols = t.grid.cols - picCols
  const picX = pictureLeft ? g.x(0) : g.x(textCols)
  const txtX = pictureLeft ? g.x(picCols) : g.x(0)
  const f = flowBlocks(t, text, txtX, r.y, g.w(textCols), size, r.h)
  const box = { x: picX, y: r.y, w: g.w(picCols), h: r.h }
  const drawn = fitImage(img, box, 'center')
  if (img.kind === 'screenshot' && drawn.w > img.width) { const k = img.width / drawn.w; drawn.w *= k; drawn.h *= k; drawn.x = box.x + (box.w - drawn.w) / 2 }
  const imbalance = Math.abs(f.h - drawn.h) / r.h
  return {
    name: `picture-${pictureLeft ? 'left' : 'right'}-${picCols}`,
    els: [...f.els, imageEl(t, img, drawn)], fits: f.h <= r.h + 0.5, size,
    parts: { ...pictureParts(t, [{ img, drawn, box: { ...box, h: Math.max(f.h, drawn.h) } }], r), lines: lineLengthPart(t, f.lineChars), imbalance },
  }
}

function columns(t: Theme, groups: Block[][], r: Region, size: number, lead: Block[], tail: Block[] = []): Built | null {
  if (!groups || groups.length < 2) return null
  const g = grid(t)
  const n = groups.length
  const span = Math.floor(t.grid.cols / n)
  if (span < 3) return null
  // Text before the columns (not inside any group) runs full width on top.
  // Text after the columns runs full width underneath, in source order.
  const top = flowBlocks(t, lead, r.x, r.y, r.w, size, r.h)
  const below = flowBlocks(t, tail, r.x, 0, r.w, size, r.h)
  const y = r.y + top.h + (lead.length ? t.spacing.paragraph : 0)
  const h = r.y + r.h - y - (tail.length ? below.h + t.spacing.paragraph : 0)
  const els: El[] = [...top.els]
  const heights: number[] = []
  const chars: number[] = [...top.lineChars]
  const pics: { img: Extract<Block, { type: 'image' }>; drawn: { w: number; h: number }; box: Region }[] = []
  let fits = top.h <= r.h
  groups.forEach((blocks, i) => {
    const x = g.x(i * span), w = g.w(span)
    const f = flowBlocks(t, blocks, x, y, w, size, h)
    for (const e of f.els) if (e.type === 'image') { const img = blocks.find(b => b.type === 'image' && b.src === e.src) as Extract<Block, { type: 'image' }>; if (img) pics.push({ img, drawn: e, box: { x, y, w, h } }) }
    els.push(...f.els); heights.push(f.h); chars.push(...f.lineChars)
    if (f.h > h + 0.5) fits = false
  })
  if (tail.length) {
    const by = y + Math.max(...heights) + t.spacing.paragraph
    const b = flowBlocks(t, tail, r.x, by, r.w, size, r.y + r.h - by)
    els.push(...b.els); chars.push(...b.lineChars)
    if (by + b.h > r.y + r.h + 0.5) fits = false
  }
  const imbalance = (Math.max(...heights) - Math.min(...heights)) / r.h
  return { name: `columns-${n}`, els, fits, size, parts: { ...pictureParts(t, pics, r), lines: lineLengthPart(t, chars), imbalance: imbalance * 0.5 } }
}

// ── Scoring ──────────────────────────────────────────────────────────────────

const WEIGHTS: Record<string, number> = {
  fill: 4,        // picture under 60% of its space
  shot: 8,        // screenshot shrunk under 45%
  small: 1.5,     // picture small on the slide
  imbalance: 1,   // columns of uneven height
  lines: 2,       // lines too long or too short
  size: 3,        // body stepped down from 24 px
  hint: 0.15,     // not the layout the author asked for
}

function score(b: Built, t: Theme, hintName: string | undefined): Scored {
  const parts: Record<string, number> = { ...b.parts, size: (t.type.body.size - b.size) / t.type.body.size }
  if (hintName && !b.name.startsWith(hintName)) parts.hint = 1
  const total = Object.entries(parts).reduce((a, [k, v]) => a + (WEIGHTS[k] ?? 1) * v, 0)
  return { name: b.name, bodySize: b.size, fits: b.fits, score: b.fits ? total : 1000 + total, parts }
}

// ── Slide ────────────────────────────────────────────────────────────────────

/** Lays out a whole deck; a slide may become several (a long agenda). */
/** The theme's picture behind a cover, section or break, in place of none or
 *  of a stock picture from the theme's background folder. */
export function themePicture(t: Theme, s: Slide): Slide {
  const b = t.backgrounds
  if (!b || (s.kind !== 'cover' && s.kind !== 'section' && s.kind !== 'break')) return s
  const file = b[s.kind]
  if (!file) return s
  // Stock pictures are matched by folder name, not full path: decks are read
  // from several places (templates, uploads, the built app).
  if (s.background && !s.background.split(path.sep).join('/').includes(`/${b.dir}/`)) return s
  return { ...s, background: path.join(repoRoot(), b.dir, file), backgroundFit: undefined }
}

export function layoutDeck(t: Theme, slides: Slide[]): SlideLayout[] {
  const out = slides.map(s => themePicture(t, s)).flatMap(s => {
    switch (s.kind) {
      case 'cover': return [layoutCover(t, s)]
      case 'section': return [layoutSection(t, s)]
      case 'break': return [layoutBreak(t, s)]
      case 'agenda': return layoutAgenda(t, s)
      case 'activity': return [layoutActivity(t, s)]
      case 'centered': return [layoutCentered(t, s)]
      case 'page': return [layoutPage(t, s)]
      case 'placeholder': return [layoutPlaceholder(t, s)]
      default: return layoutWithSplit(t, s)
    }
  })
  // Page numbers follow the slides as drawn: a split slide adds pages.
  out.forEach((l, i) => { if (l.chrome.page) l.chrome = { ...l.chrome, page: i + 1 } })
  return out
}

export function layoutSlide(t: Theme, slide: Slide): SlideLayout {
  if (slide.kind !== 'content') return layoutDeck(t, [slide])[0]
  const g = grid(t)
  const els: El[] = []
  const issues: Issue[] = []

  // Title: balanced lines, one grid row per line, one row after.
  const ts = t.type.title
  const title = measureText(t, slide.title, { size: ts.size, weight: ts.weight }, g.innerW, { wrap: 'balance', lineHeight: ts.lineHeight })
  if (slide.title.length) els.push({ type: 'text', x: g.left, y: g.top, w: g.innerW, lines: title.lines, natural: title.natural, style: { size: ts.size, weight: ts.weight, color: ts.color, lineHeight: ts.lineHeight }, role: 'title' })
  if (title.lines.length > ts.maxLines) issues.push({ rule: 'long-title', detail: `title on ${title.lines.length} lines` })
  const bodyTop = slide.title.length ? g.top + title.lines.length * ts.lineHeight + g.row : g.top
  const region: Region = { x: g.left, y: bodyTop, w: g.innerW, h: g.bottom - bodyTop }

  const blocks = slide.blocks.filter(b => !(b.type === 'image' && b.kind === 'icon' && slide.kind === 'activity'))
  // Text split into columns with no picture: the author asked for columns,
  // whatever the class says.
  const hintName = slide.groups && !picturesIn(blocks).length ? 'columns'
    : slide.hint === 'picture-left' ? 'picture-left' : slide.hint === 'picture-right' ? 'picture-right' : slide.hint === 'columns' || slide.hint === 'columns-3' ? 'columns' : slide.hint === 'stack' ? 'stack' : undefined
  const built: Built[] = []
  for (const size of t.type.steps) {
    const tries: (Built | null)[] = []
    if (!picturesIn(blocks).length && !slide.groups) tries.push(textOnly(t, blocks, region, size))
    tries.push(stack(t, blocks, region, size))
    for (const k of [4, 5, 6, 7, 8]) { tries.push(side(t, blocks, region, size, k, true)); tries.push(side(t, blocks, region, size, k, false)) }
    if (slide.groups) {
      const inGroups = new Set(slide.groups.flat())
      const at = blocks.findIndex(b => inGroups.has(b)), first = at < 0 ? blocks.length : at
      const loose = (i: number) => !inGroups.has(blocks[i])
      tries.push(columns(t, slide.groups, region, size, blocks.filter((_, i) => loose(i) && i < first), blocks.filter((_, i) => loose(i) && i > first)))
      if (!picturesIn(blocks).length) tries.push(textOnly(t, blocks, region, size))
    }
    built.push(...tries.filter((x): x is Built => x !== null))
    // Stop at the first size where something fits, unless the author's own
    // layout does not fit yet: then try it at the next size too.
    const authorFits = !hintName || built.some(b => b.fits && b.name.startsWith(hintName))
    if (built.some(b => b.fits) && authorFits) break
  }
  const scored = built.map(b => score(b, t, hintName))
  // Prefer the author's layout when it is within 0.1 of the best.
  let best = scored.reduce((a, b) => (b.score < a.score ? b : a))
  const hinted = hintName ? scored.filter(s => s.name.startsWith(hintName) && s.fits).sort((a, b) => a.score - b.score)[0] : undefined
  // The author's layout wins unless another is clearly better.
  if (hinted && hinted.score - best.score < 0.5) best = hinted
  const chosen = built[scored.indexOf(best)]
  els.push(...chosen.els)

  if (!best.fits) issues.push({ rule: 'cut-off', detail: `no layout fits at ${t.type.steps[t.type.steps.length - 1]} px` })
  if (best.bodySize < t.type.body.size) issues.push({ rule: 'smaller-text', detail: `body at ${best.bodySize.toFixed(1)} px` })
  if ((best.parts.shot ?? 0) > 0) issues.push({ rule: 'pic-shot', detail: 'screenshot drawn under 45% of its size' })
  if ((best.parts.fill ?? 0) > 0.1) issues.push({ rule: 'pic-space', detail: 'picture fills under 60% of its space' })
  for (const d of slide.dropped) issues.push({ rule: 'dropped', detail: d })
  return { slide, chrome: slide.chrome, els, chosen: best, candidates: scored, issues }
}
