import { describe, it, expect } from 'vitest'
import {
  CANVAS, normalizeDiagram, diagramSlideParts, diagramBlock, readDiagramBlock, diagramSlide, expandDiagrams,
  wrapText, textWidth, fitText, textBox, routeEdge, edgeRoute, diagramToSvg, textColor, type Diagram, type DNode,
} from './diagram.js'
import { FLOW } from './diagramSamples'

describe('normalizeDiagram', () => {
  it('keeps a good diagram as it is', () => {
    expect(normalizeDiagram(JSON.parse(JSON.stringify(FLOW)))).toEqual(FLOW)
  })
  it('drops bad nodes and arrows, and keeps shapes on the canvas', () => {
    const d = normalizeDiagram({
      nodes: [
        { id: 'a', shape: 'star', x: -50, y: 9999, w: 100, h: 50, fill: 'lime', text: 7 },
        { id: 'a', shape: 'rect' },
        { shape: 'rect' },
        { id: 'b', shape: 'ellipse', x: 10, y: 10, w: 80, h: 40 },
      ],
      edges: [{ id: 'x', from: 'a', to: 'b', fromSide: 'middle' }, { id: 'y', from: 'a', to: 'zz' }, { id: 'z', from: 'b', to: 'b' }],
    })!
    expect(d.nodes.map(n => n.id)).toEqual(['a', 'b'])
    expect(d.nodes[0]).toMatchObject({ shape: 'rect', x: 0, y: CANVAS.h - 50, fill: 'paleTeal', text: '' })
    expect(d.edges).toEqual([{ id: 'x', from: 'a', to: 'b' }])
  })
  it('refuses what is not a diagram', () => {
    expect(normalizeDiagram(null)).toBeNull()
    expect(normalizeDiagram({ nodes: 'x' })).toBeNull()
  })
})

describe('storage in a slide', () => {
  it('round-trips, even with "-->" in a label', () => {
    const d: Diagram = { ...FLOW, nodes: [{ ...FLOW.nodes[0], text: 'a --> b <!-- c' }], edges: [] }
    const md = diagramSlide('Monthly cycle', d, 'Say this.')
    expect(md.match(/-->/g)!.length).toBe(3) // class directive, diagram block, notes
    expect(readDiagramBlock(md)).toEqual(d)
    expect(md).toMatch(/^<!-- _class: diagram -->\n\n## Monthly cycle\n\n<!-- fastr-diagram\n/)
  })
  it('expands to an SVG for the preview and PDF, keeping the rest', () => {
    const out = expandDiagrams(diagramSlide('Cycle', FLOW))
    expect(out).toContain('## Cycle')
    expect(out).toContain('<div class="fastr-diagram"><svg')
    expect(readDiagramBlock(out)).toEqual(FLOW) // data kept for the PowerPoint export
  })
})

describe('diagramSlideParts', () => {
  it('gives back the title, diagram and notes', () => {
    const md = diagramSlide('Monthly cycle', FLOW, 'PRESENTER NOTES: Walk through the loop.')
    expect(diagramSlideParts(md)).toEqual({ title: 'Monthly cycle', diagram: FLOW, notes: 'PRESENTER NOTES: Walk through the loop.' })
    expect(diagramSlide('Monthly cycle', FLOW, diagramSlideParts(md)!.notes)).toBe(md)
  })
  it('is null for a slide without a diagram', () => {
    expect(diagramSlideParts('## Title\n\n- point')).toBeNull()
  })
})

describe('text', () => {
  it('never breaks inside a word', () => {
    const lines = wrapText('Follow up with districts quickly', 90, 18)
    expect(lines.join(' ')).toBe('Follow up with districts quickly')
    for (const l of lines) for (const w of l.split(' ')) expect('Follow up with districts quickly'.split(' ')).toContain(w)
  })
  it('makes text smaller in a diamond rather than split "Problems"', () => {
    const n = FLOW.nodes[2] as DNode
    const small = { ...n, w: 120, h: 90 }
    const { px, lines } = fitText(small)
    expect(lines.some(l => l.includes('Problems'))).toBe(true)
    expect(textWidth('Problems', px)).toBeLessThanOrEqual(textBox(small).w)
    expect(px).toBeLessThan(18)
  })
  it('uses white text on dark fills and deep green on light ones', () => {
    expect(textColor('logoGreen')).toBe('#FFFFFF')
    expect(textColor('paleTeal')).toBe('#00413C')
  })
})

describe('arrows', () => {
  const rightAngles = (pts: { x: number; y: number }[]) =>
    pts.slice(1).every((p, i) => Math.abs(p.x - pts[i].x) < 0.01 || Math.abs(p.y - pts[i].y) < 0.01)
  it('run at right angles from side to side', () => {
    for (const e of FLOW.edges) {
      const pts = edgeRoute(FLOW, e)!
      expect(rightAngles(pts)).toBe(true)
    }
  })
  it('go straight between boxes in a row', () => {
    expect(edgeRoute(FLOW, FLOW.edges[0])).toEqual([{ x: 168, y: 186 }, { x: 208, y: 186 }])
  })
  it('loop over the top when going back', () => {
    const pts = routeEdge({ x: 712, y: 40 }, 'top', { x: 284, y: 150 }, 'top')
    expect(Math.min(...pts.map(p => p.y))).toBeLessThan(40)
    expect(pts[pts.length - 1]).toEqual({ x: 284, y: 150 })
  })
})

describe('diagramToSvg', () => {
  it('draws every shape, arrow and label', () => {
    const svg = diagramToSvg(FLOW)
    expect(svg).toMatch(/^<svg [^>]*viewBox="0 0 864 380"/)
    expect(svg.match(/<polyline /g)!.length).toBe(5)
    expect(svg.match(/stroke-dasharray/g)!.length).toBe(1)
    expect(svg).toContain('<polygon ')
    expect(svg).toContain('>Yes</text>')
    expect(svg).toContain('Publish the')
  })
  it('escapes text', () => {
    const svg = diagramToSvg({ version: 1, nodes: [{ ...FLOW.nodes[0], text: '<b>&' }], edges: [] })
    expect(svg).toContain('&lt;b&gt;&amp;')
  })
})

describe('old rounded boxes', () => {
  it('open as square-cornered boxes', () => {
    const d = normalizeDiagram({ version: 1, nodes: [{ id: 'a', shape: 'rounded', x: 0, y: 0, w: 160, h: 80, text: 'Old' }], edges: [] })!
    expect(d.nodes[0].shape).toBe('rect')
    expect(diagramToSvg(d)).not.toContain('rx="10"')
  })
})
