/**
 * Turns the AI assistant's add_diagram input into a diagram the editor can
 * open: one of the starting layouts, filled with the AI's texts.
 */
import type { Diagram } from '../shared/diagram.js'
import { LAYOUTS, layoutDiagram, type LayoutKind } from '../shared/diagramLayouts.js'

/** Names the assistant used before the layouts existed. */
const OLD_NAMES: Record<string, LayoutKind> = {
  stepper: 'steps', chevron: 'steps', cards: 'comparison',
}

export interface AiDiagramInput {
  layout?: string
  /** Old field name for `layout`. */
  template?: string
  items?: unknown[]
  dates?: unknown[]
  center?: unknown
  left?: unknown
  right?: unknown
}

/** A text from a string, or from the first text field of an object. */
function textOf(v: unknown): string {
  if (typeof v === 'string') return v.trim()
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>
    for (const k of ['text', 'title', 'label', 'line1']) {
      if (typeof o[k] === 'string' && (o[k] as string).trim()) return (o[k] as string).trim()
    }
  }
  return ''
}

const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(textOf).filter(Boolean) : [])

function side(v: unknown): { title: string; points: string[] } {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>
  return { title: textOf(o), points: list(o.points ?? o.items ?? o.body) }
}

export function layoutOf(input: AiDiagramInput): LayoutKind | null {
  const name = String(input.layout ?? input.template ?? '').trim()
  if ((LAYOUTS as readonly string[]).includes(name)) return name as LayoutKind
  return OLD_NAMES[name] ?? null
}

export function diagramFromAi(input: AiDiagramInput, lang: 'en' | 'fr'): Diagram {
  const kind = layoutOf(input)
  if (!kind) throw new Error(`Unknown layout "${input.layout ?? input.template}". Use one of: ${LAYOUTS.join(', ')}`)
  const items = list(input.items)

  if (kind === 'comparison') {
    // Two sides, each a title and its points; a side with fewer points
    // keeps only the boxes it needs.
    let L = side(input.left), R = side(input.right)
    if (!L.title && !R.title && items.length) {
      L = { title: items[0] ?? '', points: [] }
      R = { title: items[1] ?? '', points: [] }
    }
    const per = Math.min(4, Math.max(2, L.points.length, R.points.length))
    const pad = (p: string[]) => Array.from({ length: per }, (_, i) => p[i] ?? '')
    const d = layoutDiagram('comparison', [L.title, R.title, ...pad(L.points), ...pad(R.points)], lang)
    const keep = [L.points.length, R.points.length]
    const anyPoints = keep[0] + keep[1] > 0
    // A comparison has no arrows, so dropping boxes leaves nothing dangling.
    return {
      ...d,
      nodes: d.nodes.filter(n => {
        const m = /^p(\d)(\d)$/.exec(n.id)
        return !m || !anyPoints || Number(m[2]) < keep[Number(m[1])]
      }),
    }
  }
  if (kind === 'hub') return layoutDiagram('hub', [textOf(input.center), ...items], lang)
  if (kind === 'timeline') {
    // Dates as their own list, or as a `date` on each item.
    const fromItems = (Array.isArray(input.items) ? input.items : [])
      .map(i => (i && typeof i === 'object' ? textOf({ text: (i as Record<string, unknown>).date }) : ''))
    const dates = list(input.dates)
    return layoutDiagram('timeline', items, lang, { dates: dates.length ? dates : fromItems })
  }
  return layoutDiagram(kind, items, lang)
}
