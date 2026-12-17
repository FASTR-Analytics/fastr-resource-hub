/**
 * Diagrams drawn in the Deck Builder: the stored format (JSON kept inside the
 * slide), arrow routing, text wrapping, and the SVG drawing used by the
 * slide preview, the PDF and the editor. No dependencies, so the browser
 * editor can import it too.
 *
 * Coordinates are slide pixels inside the diagram area (CANVAS), which sits
 * under the slide title on a 960 x 540 slide.
 */

export const CANVAS = { w: 864, h: 380 } as const
export const GRID = 8

export type Shape = 'rect' | 'rounded' | 'diamond' | 'ellipse' | 'text'
export type Side = 'top' | 'right' | 'bottom' | 'left'
export type TextSize = 's' | 'm' | 'l'
export type Border = 'none' | 'thin' | 'thick'

/** Brand fills (GFF 2026). No lime: it belongs to the FASTR logo only. */
export const FILLS = {
  logoGreen: '#0A544F',
  midGreen: '#0C716B',
  teal: '#1FA29C',
  blue: '#21568C',
  paleTeal: '#E8F4F3',
  lightCyan: '#CAE6E9',
  white: '#FFFFFF',
} as const
export type Fill = keyof typeof FILLS

export const INK = '#00413C'
export const LINE = '#3A4A48'
export const TEXT_PX: Record<TextSize, number> = { s: 14, m: 18, l: 24 }
export const FONT = 'Poppins, Arial, sans-serif'

export interface DNode {
  id: string
  shape: Shape
  x: number
  y: number
  w: number
  h: number
  text: string
  fill: Fill
  size: TextSize
  border: Border
}

export interface DEdge {
  id: string
  from: string
  to: string
  fromSide?: Side
  toSide?: Side
  label?: string
  dashed?: boolean
}

export interface Diagram {
  version: 1
  nodes: DNode[]
  edges: DEdge[]
}

// ─── Reading and checking ──────────────────────────────────────────────────

const SHAPES: Shape[] = ['rect', 'rounded', 'diamond', 'ellipse', 'text']
const SIDES: Side[] = ['top', 'right', 'bottom', 'left']
const num = (v: unknown, d: number, lo: number, hi: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d
const str = (v: unknown, max = 400) => (typeof v === 'string' ? v.slice(0, max) : '')

/** A clean diagram from untrusted JSON, or null when it is not a diagram. */
export function normalizeDiagram(raw: unknown): Diagram | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as any
  if (!Array.isArray(r.nodes)) return null
  const nodes: DNode[] = []
  const ids = new Set<string>()
  for (const n of r.nodes.slice(0, 200)) {
    if (!n || typeof n !== 'object') continue
    const id = str(n.id, 64)
    if (!id || ids.has(id)) continue
    ids.add(id)
    const w = num(n.w, 160, 16, CANVAS.w)
    const h = num(n.h, 64, 16, CANVAS.h)
    nodes.push({
      id,
      shape: SHAPES.includes(n.shape) ? n.shape : 'rounded',
      x: num(n.x, 0, 0, CANVAS.w - w),
      y: num(n.y, 0, 0, CANVAS.h - h),
      w, h,
      text: str(n.text),
      fill: n.fill in FILLS ? n.fill : 'paleTeal',
      size: n.size === 's' || n.size === 'l' ? n.size : 'm',
      border: n.border === 'none' || n.border === 'thick' ? n.border : 'thin',
    })
  }
  const edges: DEdge[] = []
  const eids = new Set<string>()
  for (const e of Array.isArray(r.edges) ? r.edges.slice(0, 400) : []) {
    if (!e || typeof e !== 'object') continue
    const id = str(e.id, 64)
    if (!id || eids.has(id) || !ids.has(e.from) || !ids.has(e.to) || e.from === e.to) continue
    eids.add(id)
    edges.push({
      id, from: e.from, to: e.to,
      ...(SIDES.includes(e.fromSide) ? { fromSide: e.fromSide } : {}),
      ...(SIDES.includes(e.toSide) ? { toSide: e.toSide } : {}),
      ...(str(e.label, 60) ? { label: str(e.label, 60) } : {}),
      ...(e.dashed ? { dashed: true } : {}),
    })
  }
  return { version: 1, nodes, edges }
}

// ─── Storage inside a slide ────────────────────────────────────────────────

const BLOCK_RE = /<!--\s*fastr-diagram\s*([\s\S]*?)-->/

/** The comment block that holds a diagram in slide markdown. "--" is
 *  escaped so the JSON can never close the comment early. */
export function diagramBlock(d: Diagram): string {
  return `<!-- fastr-diagram\n${JSON.stringify(d).replace(/--/g, '-\\u002d')}\n-->`
}

/** The diagram stored in a slide, or null. */
export function readDiagramBlock(markdown: string): Diagram | null {
  const m = markdown.match(BLOCK_RE)
  if (!m) return null
  try { return normalizeDiagram(JSON.parse(m[1])) } catch { return null }
}

export function hasDiagramBlock(markdown: string): boolean {
  return BLOCK_RE.test(markdown)
}

/** A whole diagram slide: title, diagram, optional presenter notes. */
export function diagramSlide(title: string, d: Diagram, notes = ''): string {
  const parts = ['<!-- _class: diagram -->', `## ${title.trim() || 'Diagram'}`, diagramBlock(d)]
  if (notes.trim()) parts.push(`<!--\n${notes.trim()}\n-->`)
  return parts.join('\n\n') + '\n'
}

export const EMPTY_DIAGRAM: Diagram = { version: 1, nodes: [], edges: [] }

/** A diagram slide taken apart for the editor: the title, the diagram and
 *  any other comments (presenter notes), kept as they were. */
export function diagramSlideParts(markdown: string): { title: string; diagram: Diagram; notes: string } | null {
  const diagram = readDiagramBlock(markdown)
  if (!diagram) return null
  const title = markdown.match(/^#{1,2}\s+(.+)$/m)?.[1].trim() ?? ''
  const notes = [...markdown.replace(BLOCK_RE, '').matchAll(/<!--([\s\S]*?)-->/g)]
    .map(m => m[1].trim())
    .filter(c => c && !/^_?[a-zA-Z]+:/.test(c))
    .join('\n\n')
  return { title, diagram, notes }
}

/** Draw every stored diagram as SVG just before its data, for the slide
 *  preview and PDF. The data stays (as a comment) for the PowerPoint export,
 *  which rebuilds the diagram from it as editable shapes. */
export function expandDiagrams(markdown: string): string {
  if (!hasDiagramBlock(markdown)) return markdown
  return markdown.replace(new RegExp(BLOCK_RE.source, 'g'), (block, json) => {
    let d: Diagram | null = null
    try { d = normalizeDiagram(JSON.parse(json)) } catch { /* left out */ }
    return d ? `<div class="fastr-diagram">${diagramToSvg(d)}</div>\n\n${block}` : ''
  })
}

/** The drawn copy that expandDiagrams adds. */
export const DRAWN_RE = /<div class="fastr-diagram"><svg[\s\S]*?<\/svg><\/div>/g

// ─── Text ──────────────────────────────────────────────────────────────────

/** Rough Poppins advance widths, in em. Good enough to wrap and to keep
 *  words whole; the drawing leaves a margin for the difference. */
function charEm(c: string): number {
  if (/[ilj.,:;'|!]/.test(c)) return 0.28
  if (/[ftr()\-]/.test(c)) return 0.36
  if (c === ' ') return 0.27
  if (/[mwMW]/.test(c)) return 0.86
  if (/[A-Z]/.test(c)) return 0.68
  if (/[0-9]/.test(c)) return 0.6
  return 0.58
}
export function textWidth(s: string, px: number): number {
  let w = 0
  for (const c of s) w += charEm(c)
  return w * px
}

/** Lines that fit `width` without breaking a word. */
export function wrapText(text: string, width: number, px: number): string[] {
  const out: string[] = []
  for (const para of text.split('\n')) {
    let line = ''
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word
      if (line && textWidth(next, px) > width) { out.push(line); line = word } else line = next
    }
    out.push(line)
  }
  return out
}

/** The text area inside a shape: a diamond and an ellipse have less room. */
export function textBox(n: Pick<DNode, 'shape' | 'w' | 'h'>): { w: number; h: number } {
  const pad = 10
  if (n.shape === 'diamond') return { w: n.w * 0.62 - pad, h: n.h * 0.62 - pad }
  if (n.shape === 'ellipse') return { w: n.w * 0.74 - pad, h: n.h * 0.74 - pad }
  if (n.shape === 'text') return { w: n.w, h: n.h }
  return { w: n.w - 2 * pad, h: n.h - 2 * pad }
}

export const LINE_HEIGHT = 1.25

/** Text laid out in a shape: the chosen size, smaller only when a word or
 *  the lines would not fit, down to 10 px. */
export function fitText(n: DNode): { px: number; lines: string[] } {
  const box = textBox(n)
  let px = TEXT_PX[n.size]
  for (; px > 10; px--) {
    const words = n.text.split(/\s+/).filter(Boolean)
    const widest = Math.max(0, ...words.map(w => textWidth(w, px)))
    const lines = wrapText(n.text, box.w, px)
    if (widest <= box.w && lines.length * px * LINE_HEIGHT <= box.h) return { px, lines }
  }
  return { px, lines: wrapText(n.text, box.w, px) }
}

/** White or deep green, whichever reads better on the fill. */
export function textColor(fill: Fill): string {
  return ['logoGreen', 'midGreen', 'blue'].includes(fill) ? '#FFFFFF' : INK
}

// ─── Arrows ────────────────────────────────────────────────────────────────

export interface Pt { x: number; y: number }

export function sidePoint(n: Pick<DNode, 'x' | 'y' | 'w' | 'h'>, s: Side): Pt {
  switch (s) {
    case 'top': return { x: n.x + n.w / 2, y: n.y }
    case 'bottom': return { x: n.x + n.w / 2, y: n.y + n.h }
    case 'left': return { x: n.x, y: n.y + n.h / 2 }
    case 'right': return { x: n.x + n.w, y: n.y + n.h / 2 }
  }
}

/** The sides an arrow leaves and enters by, when not set: facing each other. */
export function autoSides(a: DNode, b: DNode): [Side, Side] {
  const dx = (b.x + b.w / 2) - (a.x + a.w / 2)
  const dy = (b.y + b.h / 2) - (a.y + a.h / 2)
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? ['right', 'left'] : ['left', 'right']
  return dy >= 0 ? ['bottom', 'top'] : ['top', 'bottom']
}

const DIR: Record<Side, Pt> = { top: { x: 0, y: -1 }, bottom: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } }
const STUB = 16

/** Right-angled route from one side point to another. */
export function routeEdge(a: Pt, sa: Side, b: Pt, sb: Side): Pt[] {
  const da = DIR[sa], db = DIR[sb]
  const p1 = { x: a.x + da.x * STUB, y: a.y + da.y * STUB }
  const p2 = { x: b.x + db.x * STUB, y: b.y + db.y * STUB }
  const pts: Pt[] = [a, p1]
  const horizA = da.x !== 0
  const horizB = db.x !== 0
  if (sa === sb) {
    // Same side (a loop back): out past both shapes, across, and in.
    if (horizA) {
      const x = da.x > 0 ? Math.max(p1.x, p2.x) : Math.min(p1.x, p2.x)
      pts.push({ x, y: p1.y }, { x, y: p2.y })
    } else {
      const y = da.y > 0 ? Math.max(p1.y, p2.y) : Math.min(p1.y, p2.y)
      pts.push({ x: p1.x, y }, { x: p2.x, y })
    }
  } else if (horizA && horizB) {
    // Out sideways, across at the middle (or round, when going backwards).
    // Shapes close together still count as facing: the turn goes halfway.
    const forward = (b.x - a.x) * da.x > 0
    if (forward && da.x === -db.x) {
      const mx = (a.x + b.x) / 2
      pts.push({ x: mx, y: p1.y }, { x: mx, y: p2.y })
    } else {
      const my = Math.abs(p1.y - p2.y) > 2 * STUB ? (p1.y + p2.y) / 2 : Math.max(p1.y, p2.y) + 3 * STUB
      pts.push({ x: p1.x, y: my }, { x: p2.x, y: my })
    }
  } else if (!horizA && !horizB) {
    const forward = (b.y - a.y) * da.y > 0
    if (forward && da.y === -db.y) {
      const my = (a.y + b.y) / 2
      pts.push({ x: p1.x, y: my }, { x: p2.x, y: my })
    } else {
      const mx = Math.abs(p1.x - p2.x) > 2 * STUB ? (p1.x + p2.x) / 2 : Math.max(p1.x, p2.x) + 3 * STUB
      pts.push({ x: mx, y: p1.y }, { x: mx, y: p2.y })
    }
  } else if (horizA) {
    pts.push({ x: p2.x, y: p1.y })
  } else {
    pts.push({ x: p1.x, y: p2.y })
  }
  pts.push(p2, b)
  // Drop repeated points and points on a straight run.
  const clean: Pt[] = []
  for (const p of pts) {
    const q = clean[clean.length - 1]
    if (q && Math.abs(q.x - p.x) < 0.5 && Math.abs(q.y - p.y) < 0.5) continue
    clean.push(p)
  }
  return clean.filter((p, i) => {
    if (i === 0 || i === clean.length - 1) return true
    const a0 = clean[i - 1], c = clean[i + 1]
    return !((Math.abs(a0.x - p.x) < 0.5 && Math.abs(p.x - c.x) < 0.5) || (Math.abs(a0.y - p.y) < 0.5 && Math.abs(p.y - c.y) < 0.5))
  })
}

export function edgeRoute(d: Diagram, e: DEdge): Pt[] | null {
  const a = d.nodes.find(n => n.id === e.from)
  const b = d.nodes.find(n => n.id === e.to)
  if (!a || !b) return null
  const [sa, sb] = autoSides(a, b)
  const fs = e.fromSide || sa, ts = e.toSide || sb
  return routeEdge(sidePoint(a, fs), fs, sidePoint(b, ts), ts)
}

/** The middle of a route, measured along it: where a label goes. */
export function routeMiddle(pts: Pt[]): Pt {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y))
  let half = segs.reduce((s, l) => s + l, 0) / 2
  for (let i = 0; i < segs.length; i++) {
    if (half <= segs[i]) {
      const t = segs[i] ? half / segs[i] : 0
      return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * t, y: pts[i].y + (pts[i + 1].y - pts[i].y) * t }
    }
    half -= segs[i]
  }
  return pts[0]
}

// ─── SVG ───────────────────────────────────────────────────────────────────

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const r1 = (v: number) => Math.round(v * 10) / 10

export function shapeSvg(n: DNode): string {
  const fill = n.shape === 'text' ? 'none' : FILLS[n.fill]
  const sw = n.shape === 'text' || n.border === 'none' ? 0 : n.border === 'thick' ? 3 : 1.25
  const stroke = sw ? ` stroke="${['white', 'paleTeal', 'lightCyan'].includes(n.fill) ? INK : '#00413C'}" stroke-width="${sw}"` : ''
  switch (n.shape) {
    case 'rect': return `<rect x="${r1(n.x)}" y="${r1(n.y)}" width="${r1(n.w)}" height="${r1(n.h)}" fill="${fill}"${stroke}/>`
    case 'rounded': return `<rect x="${r1(n.x)}" y="${r1(n.y)}" width="${r1(n.w)}" height="${r1(n.h)}" rx="10" fill="${fill}"${stroke}/>`
    case 'ellipse': return `<ellipse cx="${r1(n.x + n.w / 2)}" cy="${r1(n.y + n.h / 2)}" rx="${r1(n.w / 2)}" ry="${r1(n.h / 2)}" fill="${fill}"${stroke}/>`
    case 'diamond': {
      const cx = n.x + n.w / 2, cy = n.y + n.h / 2
      return `<polygon points="${r1(cx)},${r1(n.y)} ${r1(n.x + n.w)},${r1(cy)} ${r1(cx)},${r1(n.y + n.h)} ${r1(n.x)},${r1(cy)}" fill="${fill}"${stroke}/>`
    }
    case 'text': return ''
  }
}

export function textSvg(n: DNode): string {
  if (!n.text.trim()) return ''
  const { px, lines } = fitText(n)
  const color = n.shape === 'text' ? INK : textColor(n.fill)
  const lh = px * LINE_HEIGHT
  const cx = n.x + n.w / 2
  const top = n.y + n.h / 2 - (lines.length * lh) / 2 + lh / 2
  const tspans = lines.map((l, i) => `<tspan x="${r1(cx)}" y="${r1(top + i * lh)}">${esc(l)}</tspan>`).join('')
  return `<text font-family="${FONT}" font-size="${px}" fill="${color}" text-anchor="middle" dominant-baseline="central">${tspans}</text>`
}

export function edgeSvg(d: Diagram, e: DEdge): string {
  const pts = edgeRoute(d, e)
  if (!pts) return ''
  const path = `<polyline points="${pts.map(p => `${r1(p.x)},${r1(p.y)}`).join(' ')}" fill="none" stroke="${LINE}" stroke-width="2"${e.dashed ? ' stroke-dasharray="7 5"' : ''} marker-end="url(#fastr-arrow)"/>`
  if (!e.label) return path
  const m = routeMiddle(pts)
  const w = textWidth(e.label, 14) + 12
  return path +
    `<rect x="${r1(m.x - w / 2)}" y="${r1(m.y - 11)}" width="${r1(w)}" height="22" fill="#FFFFFF"/>` +
    `<text x="${r1(m.x)}" y="${r1(m.y)}" font-family="${FONT}" font-size="14" fill="${INK}" text-anchor="middle" dominant-baseline="central">${esc(e.label)}</text>`
}

/** The whole diagram as one SVG, scaled to its container's width. */
export function diagramToSvg(d: Diagram): string {
  const defs = `<defs><marker id="fastr-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${LINE}"/></marker></defs>`
  const edges = d.edges.map(e => edgeSvg(d, e)).join('')
  const nodes = d.nodes.map(n => shapeSvg(n) + textSvg(n)).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS.w} ${CANVAS.h}" width="100%" role="img">${defs}${edges}${nodes}</svg>`
}
