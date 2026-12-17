/**
 * Starting layouts for a diagram: flow chart, steps, cycle, comparison,
 * timeline, layers and hub. Each takes the texts of its main shapes (or uses
 * placeholders in the deck language) and returns a ready diagram on the 8px
 * grid. Used by the editor's layout picker and by the AI assistant.
 */
import { CANVAS, normalizeDiagram, type DEdge, type Diagram, type DNode, type Fill, type Shape } from './diagram.js'

export const LAYOUTS = ['flow', 'steps', 'cycle', 'comparison', 'timeline', 'layers', 'hub'] as const
export type LayoutKind = typeof LAYOUTS[number]
type Lang = 'en' | 'fr'

const WORDS: Record<Lang, Record<string, string>> = {
  en: {
    start: 'Start', step: 'Step', check: 'Check?', action: 'Action', end: 'End', yes: 'Yes', no: 'No',
    item: 'Step', option: 'Option', point: 'Point', date: 'Date', event: 'Event', layer: 'Layer',
    topic: 'Main idea', spoke: 'Item',
  },
  fr: {
    start: 'Début', step: 'Étape', check: 'Vérification ?', action: 'Action', end: 'Fin', yes: 'Oui', no: 'Non',
    item: 'Étape', option: 'Option', point: 'Point', date: 'Date', event: 'Événement', layer: 'Niveau',
    topic: 'Idée centrale', spoke: 'Élément',
  },
}

const g8 = (v: number) => Math.round(v / 8) * 8
const node = (id: string, shape: Shape, x: number, y: number, w: number, h: number, text: string, fill: Fill = 'paleTeal',
  extra: Partial<DNode> = {}): DNode =>
  ({ id, shape, x: g8(x), y: g8(y), w, h, text, fill, size: 'm', border: shape === 'text' ? 'none' : 'thin', ...extra })
const arrow = (id: string, from: string, to: string, extra: Partial<DEdge> = {}): DEdge => ({ id, from, to, ...extra })

/** n texts: the ones given, then numbered placeholders. */
function texts(items: string[] | undefined, n: number, word: string, numbered = true): string[] {
  return Array.from({ length: n }, (_, i) => items?.[i]?.trim() || (numbered ? `${word} ${i + 1}` : word))
}
const count = (items: string[] | undefined, def: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, items?.filter(s => s.trim()).length || def))

/** Spread n boxes of width w evenly across the canvas width. */
function across(n: number, w: number): number[] {
  const gap = (CANVAS.w - n * w) / (n + 1)
  return Array.from({ length: n }, (_, i) => gap + i * (w + gap))
}

/** `dates`: timeline labels above the events (placeholders when missing). */
export function layoutDiagram(kind: LayoutKind, items?: string[], lang: Lang = 'en', opts: { dates?: string[] } = {}): Diagram {
  const W = WORDS[lang] ?? WORDS.en
  const nodes: DNode[] = []
  const edges: DEdge[] = []
  const cy = CANVAS.h / 2

  switch (kind) {
    case 'flow': {
      // A decision with Yes and No and a loop back, as in the plan's frame 7.
      const t = [items?.[0] || W.start, items?.[1] || W.step, items?.[2] || W.check, items?.[3] || W.action, items?.[4] || W.end]
      nodes.push(
        node('a', 'rounded', 16, cy - 40, 160, 80, t[0]),
        node('b', 'rect', 208, cy - 40, 160, 80, t[1]),
        node('c', 'diamond', 400, cy - 56, 176, 112, t[2], 'white'),
        node('d', 'rounded', 640, 48, 176, 80, t[3], 'midGreen', { border: 'none' }),
        node('e', 'rounded', 640, CANVAS.h - 128, 176, 80, t[4], 'logoGreen', { border: 'none' }),
      )
      edges.push(
        arrow('e1', 'a', 'b'), arrow('e2', 'b', 'c'),
        arrow('e3', 'c', 'd', { fromSide: 'top', toSide: 'left', label: W.yes }),
        arrow('e4', 'c', 'e', { fromSide: 'bottom', toSide: 'left', label: W.no }),
        arrow('e5', 'd', 'b', { fromSide: 'top', toSide: 'top', dashed: true }),
      )
      break
    }
    case 'steps': {
      const n = count(items, 4, 2, 6)
      const t = texts(items, n, W.item)
      const w = n <= 4 ? 160 : n === 5 ? 128 : 112
      across(n, w).forEach((x, i) => nodes.push(node(`s${i}`, 'rounded', x, cy - 48, w, 96, t[i], i === n - 1 ? 'midGreen' : 'paleTeal',
        i === n - 1 ? { border: 'none' } : {})))
      for (let i = 1; i < n; i++) edges.push(arrow(`e${i}`, `s${i - 1}`, `s${i}`))
      break
    }
    case 'cycle': {
      const n = count(items, 4, 3, 6)
      const t = texts(items, n, W.item)
      const w = 160, h = 72
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (2 * Math.PI * i) / n
        nodes.push(node(`s${i}`, 'rounded', CANVAS.w / 2 + 300 * Math.cos(a) - w / 2, cy + 128 * Math.sin(a) - h / 2, w, h, t[i]))
      }
      // Arrows run round the outside: out along the direction of travel
      // (clockwise), then turn into the next shape.
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (2 * Math.PI * i) / n
        const tx = -Math.sin(a), ty = Math.cos(a)
        const A = nodes[i], B = nodes[(i + 1) % n]
        const fromSide = Math.abs(tx) >= Math.abs(ty) ? (tx > 0 ? 'right' : 'left') : (ty > 0 ? 'bottom' : 'top')
        const ax = A.x + A.w / 2, ay = A.y + A.h / 2, bx = B.x + B.w / 2, by = B.y + B.h / 2
        // Straight in when the next shape is right ahead; otherwise turn into it.
        const toSide = fromSide === 'left' || fromSide === 'right'
          ? (Math.abs(by - ay) < A.h / 2 ? (fromSide === 'right' ? 'left' : 'right') : by > ay ? 'top' : 'bottom')
          : (Math.abs(bx - ax) < A.w / 2 ? (fromSide === 'bottom' ? 'top' : 'bottom') : bx > ax ? 'left' : 'right')
        edges.push(arrow(`e${i}`, A.id, B.id, { fromSide, toSide }))
      }
      break
    }
    case 'comparison': {
      const per = Math.min(4, Math.max(2, Math.ceil(((items?.length || 8) - 2) / 2)))
      const head = [items?.[0] || `${W.option} A`, items?.[1] || `${W.option} B`]
      const rest = items?.slice(2) ?? []
      const colW = 384
      ;[24, CANVAS.w - 24 - colW].forEach((x, c) => {
        nodes.push(node(`h${c}`, 'rect', x, 16, colW, 64, head[c], c ? 'blue' : 'logoGreen', { border: 'none', size: 'l' }))
        for (let i = 0; i < per; i++) {
          const text = rest[c * per + i]?.trim() || `${W.point} ${i + 1}`
          nodes.push(node(`p${c}${i}`, 'rect', x, 96 + i * 72, colW, 56, text, 'white'))
        }
      })
      break
    }
    case 'timeline': {
      const n = count(items, 4, 2, 6)
      const t = texts(items, n, W.event)
      const w = n <= 4 ? 176 : 128
      across(n, w).forEach((x, i) => {
        nodes.push(node(`d${i}`, 'text', x, cy - 104, w, 48, opts.dates?.[i]?.trim() || `${W.date} ${i + 1}`, 'white', { size: 'l' }))
        nodes.push(node(`m${i}`, 'ellipse', x + w / 2 - 16, cy - 32, 32, 32, '', 'teal', { border: 'none' }))
        nodes.push(node(`t${i}`, 'rounded', x, cy + 24, w, 88, t[i]))
      })
      for (let i = 1; i < n; i++) edges.push(arrow(`e${i}`, `m${i - 1}`, `m${i}`))
      break
    }
    case 'layers': {
      const n = count(items, 4, 2, 5)
      const t = texts(items, n, W.layer)
      const fills: Fill[] = ['logoGreen', 'midGreen', 'teal', 'lightCyan', 'paleTeal']
      const gap = 16, h = Math.min(80, g8((CANVAS.h - 32 - gap * (n - 1)) / n))
      const top = (CANVAS.h - (n * h + (n - 1) * gap)) / 2
      for (let i = 0; i < n; i++) {
        nodes.push(node(`l${i}`, 'rect', 32, top + i * (h + gap), CANVAS.w - 64, h, t[i], fills[i], { border: 'none' }))
      }
      break
    }
    case 'hub': {
      const n = count(items?.slice(1), 5, 3, 6)
      const t = texts(items?.slice(1), n, W.spoke)
      // The main idea in the middle; items in a right and a left column,
      // joined from the centre's sides like a mind map.
      const w = 176, h = 72
      nodes.push(node('c', 'ellipse', CANVAS.w / 2 - 104, cy - 64, 208, 128, items?.[0]?.trim() || W.topic, 'logoGreen', { border: 'none' }))
      const right = Math.ceil(n / 2)
      for (let i = 0; i < n; i++) {
        const onRight = i < right
        const k = onRight ? i : i - right
        const m = onRight ? right : n - right
        const y = (CANVAS.h - (m * h + (m - 1) * 32)) / 2 + k * (h + 32)
        nodes.push(node(`s${i}`, 'rounded', onRight ? CANVAS.w - 16 - w : 16, y, w, h, t[i]))
        edges.push(arrow(`e${i}`, 'c', `s${i}`, onRight ? { fromSide: 'right', toSide: 'left' } : { fromSide: 'left', toSide: 'right' }))
      }
      break
    }
  }
  return normalizeDiagram({ version: 1, nodes, edges })!
}
