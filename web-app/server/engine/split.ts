/**
 * Slides too long for one slide. layoutSlide already tries every layout and
 * the smaller text step; when nothing fits, the body is cut between whole
 * pieces (a block, a list item with its sub-items, a table row) into slides
 * that each fit, titled "(1/2)", "(2/2)" like a long agenda.
 */
import type { Block, Slide } from './model.js'
import type { Theme } from './theme.js'
import { layoutSlide, type SlideLayout } from './layout.js'

interface Piece { block: Block; from: Block; numberFrom: number }

/** The pieces a body can be cut between, in order. */
function pieces(blocks: Block[]): Piece[] {
  const out: Piece[] = []
  for (const b of blocks) {
    if (b.type === 'list') {
      let n = (b.start ?? 1) - 1
      let cur: typeof b.items = []
      let first = n + 1
      const flush = () => { if (cur.length) out.push({ block: { ...b, items: cur }, from: b, numberFrom: first }); cur = [] }
      for (const it of b.items) {
        if (it.depth === 0) { flush(); n++; first = n }
        cur.push(it)
      }
      flush()
    } else if (b.type === 'table') {
      for (const r of b.rows) out.push({ block: { ...b, rows: [r] }, from: b, numberFrom: 0 })
    } else out.push({ block: b, from: b, numberFrom: 0 })
  }
  return out
}

/** Pieces back into blocks: neighbouring pieces of one list or table join up. */
function join(ps: Piece[]): Block[] {
  const out: Block[] = []
  let last: Piece | undefined
  for (const p of ps) {
    const prev = out[out.length - 1]
    if (last && last.from === p.from && prev?.type === 'list' && p.block.type === 'list') {
      out[out.length - 1] = { ...prev, items: [...prev.items, ...p.block.items] }
    } else if (last && last.from === p.from && prev?.type === 'table' && p.block.type === 'table') {
      out[out.length - 1] = { ...prev, rows: [...prev.rows, ...p.block.rows] }
    } else if (p.block.type === 'list' && p.block.ordered) {
      out.push({ ...p.block, ...(p.numberFrom !== 1 ? { start: p.numberFrom } : {}) })
    } else out.push(p.block)
    last = p
  }
  return out
}

const cutOff = (l: SlideLayout) => l.issues.some(i => i.rule === 'cut-off')

export function layoutWithSplit(t: Theme, slide: Slide): SlideLayout[] {
  const whole = layoutSlide(t, slide)
  if (!cutOff(whole)) return [whole]
  const all = pieces(slide.blocks)
  if (all.length < 2) return [whole]

  // Each slide takes as many pieces as fit (at least one); a subhead never
  // ends a slide, it moves on with what it introduces.
  const parts: Piece[][] = []
  let i = 0
  while (i < all.length) {
    let n = 1
    for (let k = all.length - i; k >= 1; k--) {
      const trial = layoutSlide(t, { ...slide, blocks: join(all.slice(i, i + k)), groups: undefined })
      if (!cutOff(trial)) { n = k; break }
    }
    while (n > 1 && all[i + n - 1].block.type === 'subhead') n--
    parts.push(all.slice(i, i + n))
    i += n
  }
  if (parts.length < 2) return [whole]

  // Share the pieces evenly over that many slides when they still all fit,
  // so no slide is left nearly empty.
  const n = parts.length
  const even: Piece[][] = []
  for (let k = 0, at = 0; k < n; k++) {
    const take = Math.round((all.length - at) / (n - k))
    even.push(all.slice(at, at + take)); at += take
  }
  const fitsAll = even.every(ps => ps.length && ps[ps.length - 1].block.type !== 'subhead'
    && !cutOff(layoutSlide(t, { ...slide, blocks: join(ps), groups: undefined })))
  if (fitsAll) parts.splice(0, n, ...even)

  return parts.map((ps, k) => {
    const title = slide.title.length ? [...slide.title, { text: ` (${k + 1}/${parts.length})` }] : slide.title
    const s: Slide = {
      ...slide, id: `${slide.id}/${k + 1}`, title, blocks: join(ps), groups: undefined,
      // The author's notes go with the first slide; the picture they pinned with each.
      notes: k === 0 ? slide.notes : undefined, dropped: k === 0 ? slide.dropped : [],
    }
    const l = layoutSlide(t, s)
    if (k === 0) l.issues.push({ rule: 'split', detail: `continues over ${parts.length} slides` })
    return l
  })
}
