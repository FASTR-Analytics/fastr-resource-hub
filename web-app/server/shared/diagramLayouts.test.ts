import { describe, it, expect } from 'vitest'
import { LAYOUTS, layoutDiagram } from './diagramLayouts.js'
import { CANVAS, fitText, textBox, textWidth, edgeRoute, type Diagram } from './diagram.js'

const overlap = (d: Diagram) => {
  const out: string[] = []
  for (const a of d.nodes) for (const b of d.nodes) {
    if (a.id >= b.id) continue
    if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) out.push(`${a.id}/${b.id}`)
  }
  return out
}

const cases: [string, string[] | undefined, 'en' | 'fr'][] = []
for (const k of LAYOUTS) {
  cases.push([k, undefined, 'en'], [k, undefined, 'fr'])
  cases.push([k, ['Import the monthly data', 'Check data quality', 'Adjust for outliers', 'Review the results', 'Share with districts', 'Plan the response'], 'fr'])
}

describe('starting layouts', () => {
  it.each(cases)('%s (%j, %s) fits the canvas without overlaps', (kind, items, lang) => {
    const d = layoutDiagram(kind as any, items, lang)
    expect(d.nodes.length).toBeGreaterThan(1)
    for (const n of d.nodes) {
      expect(n.x).toBeGreaterThanOrEqual(0)
      expect(n.y).toBeGreaterThanOrEqual(0)
      expect(n.x + n.w).toBeLessThanOrEqual(CANVAS.w)
      expect(n.y + n.h).toBeLessThanOrEqual(CANVAS.h)
      if (!n.text) continue
      const { px } = fitText(n)
      expect(px, `${n.id} "${n.text}" shrank to ${px}px`).toBeGreaterThanOrEqual(12)
      for (const w of n.text.split(/\s+/)) expect(textWidth(w, px)).toBeLessThanOrEqual(textBox(n).w)
    }
    expect(overlap(d)).toEqual([])
    for (const e of d.edges) expect(edgeRoute(d, e)).not.toBeNull()
  })
  it('uses the texts given, in order', () => {
    const d = layoutDiagram('steps', ['Plan', 'Collect', 'Analyse'])
    expect(d.nodes.map(n => n.text)).toEqual(['Plan', 'Collect', 'Analyse'])
    expect(d.edges.length).toBe(2)
    expect(layoutDiagram('hub', ['Data use', 'A', 'B', 'C']).nodes[0].text).toBe('Data use')
  })
  it('writes placeholders in French', () => {
    expect(layoutDiagram('cycle', undefined, 'fr').nodes[0].text).toBe('Étape 1')
  })
})

describe('timeline dates', () => {
  it('uses the dates given and placeholders for the rest', () => {
    const d = layoutDiagram('timeline', ['A', 'B', 'C'], 'en', { dates: ['Jan', 'Mar'] })
    expect(d.nodes.filter(n => n.id.startsWith('d')).map(n => n.text)).toEqual(['Jan', 'Mar', 'Date 3'])
  })
})
