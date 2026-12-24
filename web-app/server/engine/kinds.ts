/**
 * Layout of the slides that are not ordinary content: cover, section divider,
 * break, agenda and activity. Each has one fixed arrangement from the theme
 * (no scoring); the text is still measured line by line, so the screen and
 * PowerPoint break it the same way.
 */
import type { Block, Run, Slide } from './model.js'
import { type Theme, grid } from './theme.js'
import { measureText } from './measure.js'
import type { El, ImageEl, Issue, SlideLayout, TableEl, TextEl, TextStyleOut } from './layout.js'

type KText = Theme['kinds']['cover']['title']

const NONE = { name: 'fixed', bodySize: 0, fits: true, score: 0, parts: {} }

function styleOf(k: KText, extra: Partial<TextStyleOut> = {}): TextStyleOut {
  return { size: k.size, weight: k.weight, color: k.color, lineHeight: k.size * k.lh, ...extra }
}

/** One measured text element, not yet placed vertically. */
function textEl(t: Theme, runs: Run[], st: TextStyleOut, x: number, w: number, role: string, opts: { align?: 'left' | 'center'; wrap?: 'balance' | 'pretty' } = {}): TextEl {
  const m = measureText(t, runs, st, w, { wrap: opts.wrap ?? 'pretty', lineHeight: st.lineHeight })
  return { type: 'text', x, y: 0, w, lines: m.lines, natural: m.natural, style: st, role, ...(opts.align === 'center' ? { align: 'center' } : {}) }
}
const height = (e: TextEl) => e.lines.length * e.style.lineHeight

/** Stacks text elements with the given gaps, starting at y. Returns the bottom. */
function stack(items: { el: TextEl; before: number; after: number }[], y: number): number {
  items.forEach((it, i) => {
    y += i ? it.before : 0
    it.el.y = y
    y += height(it.el) + (i < items.length - 1 ? it.after : 0)
  })
  return y
}
const stackHeight = (items: { el: TextEl; before: number; after: number }[]) =>
  items.reduce((a, it, i) => a + height(it.el) + (i ? it.before : 0) + (i < items.length - 1 ? it.after : 0), 0)

function pinned(s: Slide): ImageEl[] {
  return (s.pinned ?? []).map(p => ({ type: 'image', x: p.x, y: p.y, w: p.w, h: p.h, src: p.src, kind: 'icon', outline: false, alt: 'Logo', natW: p.w }))
}

/** Paragraph-like text of a block, for kinds that only show text. */
function textRuns(b: Block): Run[][] {
  switch (b.type) {
    case 'paragraph': case 'subhead': return [b.runs]
    case 'quote': return b.paragraphs
    case 'list': return b.items.map(i => i.runs)
    default: return []
  }
}

function result(t: Theme, s: Slide, els: El[], fill: string, chrome: boolean, issues: Issue[] = [], dark = false): SlideLayout {
  for (const d of s.dropped) issues.push({ rule: 'dropped', detail: d })
  return { slide: s, fill, chrome: chrome ? s.chrome : {}, dark, els, chosen: NONE, candidates: [NONE], issues }
}

// ── Imported page: the page picture alone, shown whole; no running head ─────

export function layoutPage(t: Theme, s: Slide): SlideLayout {
  return result(t, s, [], t.colors.background, false)
}

// ── Cover: picture or deep green; title and lines left, sitting on the bottom ─

export function layoutCover(t: Theme, s: Slide): SlideLayout {
  const k = t.kinds.cover, g = grid(t)
  const items: { el: TextEl; before: number; after: number }[] = []
  if (s.title.length) {
    const el = textEl(t, s.title, styleOf(k.title), g.left, Math.min(k.title.maxW ?? g.innerW, g.innerW), 'title', { wrap: 'balance' })
    items.push({ el, before: k.title.before, after: k.title.after })
  }
  for (const b of s.blocks) for (const runs of textRuns(b)) {
    // A line that is all bold is the subtitle: its own size and colour, not bold.
    const lead = runs.length > 0 && runs.every(r => r.bold || !r.text.trim())
    const spec = lead ? k.lead : k.text
    const el = textEl(t, lead ? runs.map(r => ({ ...r, bold: false })) : runs, styleOf(spec), g.left, g.innerW, lead ? 'subtitle' : 'paragraph')
    items.push({ el, before: spec.before, after: spec.after })
  }
  const bottom = t.page.h - k.padBottom
  stack(items, bottom - stackHeight(items))
  return result(t, s, [...pinned(s), ...items.map(i => i.el)], k.fill, false)
}

// ── Section divider: title and line left, centred vertically ────────────────

export function layoutSection(t: Theme, s: Slide): SlideLayout {
  const k = t.kinds.section, g = grid(t)
  const items: { el: TextEl; before: number; after: number }[] = []
  if (s.title.length) items.push({ el: textEl(t, s.title, styleOf(k.title), g.left, Math.min(k.title.maxW ?? g.innerW, g.innerW), 'title', { wrap: 'balance' }), before: 0, after: k.title.after })
  for (const b of s.blocks) for (const runs of textRuns(b)) items.push({ el: textEl(t, runs, styleOf(k.text), g.left, g.innerW, 'paragraph'), before: k.text.before, after: k.text.after })
  stack(items, (t.page.h - stackHeight(items)) / 2)
  return result(t, s, [...pinned(s), ...items.map(i => i.el)], k.fill, false)
}

// ── Centred: title and what follows, in the middle of the slide ─────────────

export function layoutCentered(t: Theme, s: Slide): SlideLayout {
  const k = t.kinds.centered, g = grid(t)
  const items: { el: El; h: number; before: number; after: number }[] = []
  if (s.title.length) { const el = textEl(t, s.title, styleOf(k.title), g.left, g.innerW, 'title', { align: 'center', wrap: 'balance' }); items.push({ el, h: height(el), before: 0, after: k.title.after }) }
  for (const b of s.blocks) {
    if (b.type === 'image') {
      const w = Math.min(b.wantW ?? b.width, g.innerW), h = b.height * (w / b.width)
      items.push({ el: { type: 'image', x: (t.page.w - w) / 2, y: 0, w, h, src: b.src, kind: b.kind, outline: b.kind === 'screenshot' && t.pictures.outlineScreenshots, alt: b.alt, natW: b.width }, h, before: 0, after: k.text.after })
    } else for (const runs of textRuns(b)) { const el = textEl(t, runs, styleOf(k.text, { italicColor: t.colors.em }), g.left, g.innerW, 'paragraph', { align: 'center' }); items.push({ el, h: height(el), before: 0, after: k.text.after }) }
  }
  const total = items.reduce((a, it, i) => a + it.h + (i < items.length - 1 ? it.after : 0), 0)
  let y = (t.page.h - total) / 2
  for (const it of items) { it.el.y = y; y += it.h + it.after }
  return result(t, s, items.map(i => i.el), t.colors.background, true)
}

// ── Break: label, big duration, "we resume at", centred ─────────────────────

export function layoutBreak(t: Theme, s: Slide): SlideLayout {
  const k = t.kinds.break, g = grid(t)
  const items: { el: TextEl; before: number; after: number }[] = []
  const para = (b: Block) => b.type === 'paragraph' ? b : null
  const kind = s.blocks.map(para).find(b => b?.role === 'kind')
  const rest = s.blocks.filter(b => b !== kind)
  // A deck theme can put a dark picture behind breaks: then the text takes
  // the light colours of the activity slides (dark green would not show).
  const a = t.kinds.activity
  const dark = !!s.background
  const on = (x: KText, color: string, extra: Partial<TextStyleOut> = {}) => styleOf(x, dark ? { color, ...extra } : extra)
  if (kind) items.push({ el: textEl(t, kind.runs, on(k.kind, a.strongColor), g.left, g.innerW, 'label', { align: 'center' }), before: k.kind.before, after: k.kind.after })
  if (s.title.length) items.push({ el: textEl(t, s.title, on(k.title, a.title.color), g.left, g.innerW, 'title', { align: 'center', wrap: 'balance' }), before: k.title.before, after: k.title.after })
  for (const b of rest) for (const runs of textRuns(b)) items.push({ el: textEl(t, runs, on(k.back, a.text.color, { boldColor: a.strongColor }), g.left, g.innerW, 'paragraph', { align: 'center' }), before: k.back.before, after: k.back.after })
  stack(items, (t.page.h - stackHeight(items)) / 2)
  return result(t, s, items.map(i => i.el), k.fill, false, [], dark)
}

// ── Agenda: title, day line, the day's table; a long day goes over slides ───

export function layoutAgenda(t: Theme, s: Slide): SlideLayout[] {
  const k = t.kinds.agenda, g = grid(t), ts = t.type.title
  const table = s.blocks.find((b): b is Extract<Block, { type: 'table' }> => b.type === 'table')
  const leads = s.blocks.filter(b => b !== table).flatMap(textRuns)

  const titleEl = (suffix: string): TextEl => {
    const runs = suffix ? [...s.title, { text: suffix }] : s.title
    const el = textEl(t, runs, { size: ts.size, weight: ts.weight, color: ts.color, lineHeight: ts.lineHeight }, g.left, g.innerW, 'title', { wrap: 'balance' })
    el.y = g.top
    return el
  }
  // Same title room as the theme's agenda: at least 86.2 px, then 15.6 px.
  const bodyTop = (title: TextEl) => g.top + Math.max(height(title), 86.2) + 15.6

  // Fixed column widths (time, session, facilitator).
  const nCols = table ? Math.max(table.header.length, ...table.rows.map(r => r.length)) : 0
  const fr = k.cols.length === nCols ? k.cols : new Array(nCols).fill(1 / Math.max(1, nCols))
  const colW = fr.map(f => f * g.innerW)
  const cellStyle = (head: boolean, c: number): TextStyleOut => styleOf(k.cell, head ? { weight: 700, color: t.colors.tableHead } : c === 0 ? { color: k.firstColColor } : {})
  const measureRow = (row: Run[][], head: boolean) => {
    const cells = colW.map((w, c) => {
      const st = cellStyle(head, c)
      const m = measureText(t, row[c] ?? [], st, w - k.padX, { wrap: 'pretty', lineHeight: st.lineHeight })
      return { lines: m.lines, natural: m.natural, style: st }
    })
    const h = Math.max(...cells.map(c => Math.max(1, c.lines.length) * c.style.lineHeight)) + 2 * k.padY
    return { cells, h }
  }
  const head = table && table.header.length ? measureRow(table.header, true) : null
  const rows = table ? table.rows.map(r => measureRow(r, false)) : []

  const build = (rowsHere: typeof rows, suffix: string, issues: Issue[]): SlideLayout => {
    const title = titleEl(suffix)
    const els: El[] = [title]
    let y = bodyTop(title)
    leads.forEach((runs, i) => {
      const el = textEl(t, runs, styleOf(k.lead), g.left, g.innerW, 'paragraph')
      el.y = y
      y += height(el) + (i < leads.length - 1 ? k.lead.after : k.lead.after)
      els.push(el)
    })
    if (table) {
      const all = head ? [head, ...rowsHere] : rowsHere
      const el: TableEl = { type: 'table', x: g.left, y, colW, rowH: all.map(r => r.h), cells: all.map(r => r.cells), hasHeader: !!head, padX: k.padX, padY: k.padY }
      els.push(el)
      y += all.reduce((a, r) => a + r.h, 0)
    }
    if (y > g.bottom + 0.5) issues.push({ rule: 'cut-off', detail: `agenda runs ${Math.round(y - g.bottom)} px past the bottom` })
    return result(t, s, els, t.colors.background, true, issues)
  }

  // How many rows fit under the title, the day line and the header.
  const probe = titleEl('')
  let top = bodyTop(probe)
  leads.forEach(runs => { top += height(textEl(t, runs, styleOf(k.lead), g.left, g.innerW, 'paragraph')) + k.lead.after })
  const room = g.bottom - top - (head?.h ?? 0)
  const paginate = (limit: number) => {
    const pages: (typeof rows)[] = [[]]
    let used = 0
    for (const r of rows) {
      if (used + r.h > limit && pages[pages.length - 1].length) { pages.push([]); used = 0 }
      pages[pages.length - 1].push(r); used += r.h
    }
    return pages
  }
  let pages = paginate(room)
  if (pages.length > 1) {
    // Share the rows evenly, so the last slide is not left with two rows.
    let lo = 0, hi = room
    for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (paginate(mid).length === pages.length) hi = mid; else lo = mid }
    pages = paginate(hi)
  }
  return pages.map((p, i) => build(p, pages.length > 1 ? ` (${i + 1}/${pages.length})` : '', pages.length > 1 && i === 0 ? [{ rule: 'split', detail: `agenda continues over ${pages.length} slides` }] : []))
}

// ── Activity: deep green; what you learn left, what you practise right ──────

export function layoutActivity(t: Theme, s: Slide): SlideLayout {
  const k = t.kinds.activity, g = grid(t)
  const text = styleOf(k.text, { boldColor: k.strongColor, italicColor: k.emColor })
  const els: El[] = []
  const issues: Issue[] = []
  let y = g.top
  if (s.title.length) {
    const el = textEl(t, s.title, styleOf(k.title), g.left, g.innerW, 'title', { wrap: 'balance' })
    el.y = y; y += height(el) + k.title.after
    els.push(el)
  }
  const body = s.blocks.filter(b => b.type !== 'image')
  const hasList = body.some(b => b.type === 'list')
  const flow = (blocks: Block[], x: number, w: number, y0: number) => {
    let yy = y0
    blocks.forEach((b, i) => {
      if (b.type === 'list') {
        const indent = k.indent * k.text.size
        b.items.forEach((it, j) => {
          const d = indent * (it.depth + 1)
          const el = textEl(t, it.runs, text, x + d, w - d, 'list')
          el.marker = { text: it.depth ? '–' : '•', x: x + d - indent, color: k.markerColor }
          el.y = yy; yy += height(el) + (j < b.items.length - 1 ? k.item : k.text.after)
          els.push(el)
        })
      } else for (const runs of textRuns(b)) {
        const el = textEl(t, b.type === 'subhead' ? runs.map(r => ({ ...r, bold: true })) : runs, text, x, w, 'paragraph')
        el.y = yy; yy += height(el) + (i < blocks.length - 1 ? k.text.after : 0)
        els.push(el)
      }
    })
    return yy
  }
  let bottom: number
  if (hasList) {
    // Left: the first paragraph (what you learn). Right: the rest and the list.
    const first = body.findIndex(b => b.type !== 'list')
    const left = first >= 0 && first < body.findIndex(b => b.type === 'list') ? [body[first]] : []
    const right = body.filter(b => !left.includes(b))
    const half = t.grid.cols / 2
    bottom = Math.max(flow(left, g.x(0), g.w(half) - k.text.size, y), flow(right, g.x(half), g.w(half), y))
  } else bottom = flow(body, g.left, g.innerW, y)
  if (bottom > g.bottom + 0.5) issues.push({ rule: 'cut-off', detail: `activity runs ${Math.round(bottom - g.bottom)} px past the bottom` })
  return result(t, s, els, k.fill, true, issues, true)
}

// ── Placeholder: a session with no slides yet ───────────────────────────────

/** `fg` at `opacity` over `bg`, as one solid colour (PowerPoint and the
 *  screen then draw the same thing; no transparency needed). */
function fade(fg: string, bg: string, opacity: number): string {
  const ch = (c: string, i: number) => parseInt(c.replace('#', '').slice(i, i + 2), 16)
  return [0, 2, 4].map(i => Math.round(ch(fg, i) * opacity + ch(bg, i) * (1 - opacity)).toString(16).padStart(2, '0')).join('').toUpperCase()
}

export function layoutPlaceholder(t: Theme, s: Slide): SlideLayout {
  const k = t.kinds.placeholder, g = grid(t)
  if (!k) return layoutCentered(t, s)
  const els: El[] = []
  const ts = t.type.title
  let top = g.top
  if (s.title.length) {
    const title = textEl(t, s.title, { size: ts.size, weight: ts.weight, color: ts.color, lineHeight: ts.lineHeight }, g.left, g.innerW, 'title', { wrap: 'balance' })
    title.y = g.top
    els.push(title)
    top = g.top + height(title) + g.row
  }
  const paras = s.blocks.flatMap(textRuns)
  const word = paras[0] ?? [{ text: 'PLACEHOLDER' }]
  const tracking = k.tracking * k.word.size
  const w = textEl(t, word, styleOf(k.word, { color: fade(k.word.color, t.colors.background, k.opacity), tracking }), g.left, g.innerW, 'placeholder', { align: 'center' })
  // Letter spacing follows every character, the last one included (as in Chrome and PowerPoint).
  for (const line of w.lines) { const n = [...line.frags.map(f => f.text).join('')].length; line.w += n * tracking; for (const f of line.frags) f.w += [...f.text].length * tracking }
  const zone = (g.bottom - top) * k.zone
  w.y = top + (zone - height(w)) / 2
  els.push(w)
  let y = top + zone
  for (const runs of paras.slice(1)) {
    const el = textEl(t, runs, styleOf(k.text, { italicColor: t.colors.em }), g.left, g.innerW, 'paragraph')
    el.y = y; y += height(el)
    els.push(el)
  }
  return result(t, s, els, t.colors.background, true)
}
