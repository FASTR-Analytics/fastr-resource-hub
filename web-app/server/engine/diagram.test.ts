import { describe, expect, it } from 'vitest'
import { diagramSlide, expandDiagrams, type Diagram } from '../shared/diagram.js'
import { readSlides } from './read_markdown.js'
import { layoutDeck } from './layout.js'
import { deckHtml } from './draw_html.js'
import { loadTheme } from './theme.js'

const node = (id: string, x: number, text: string) => ({ id, shape: 'rect', x, y: 140, w: 200, h: 90, text, fill: 'teal', size: 'm', border: 'none' })
const D = { version: 1, nodes: [node('a', 20, 'Import data'), node('b', 330, 'Check quality')], edges: [{ id: 'e', from: 'a', to: 'b' }] } as unknown as Diagram

describe('diagrams from the diagram editor', () => {
  // The deck builder stores the JSON in a comment and adds a drawn SVG copy.
  const md = expandDiagrams(diagramSlide('The monthly cycle', D, 'Say this.'))
  const [slide] = readSlides(md, { baseDir: '.' })

  it('become one diagram picture, with no stray text from the drawn copy', () => {
    expect(slide.blocks).toHaveLength(1)
    expect(slide.blocks[0]).toMatchObject({ type: 'image', kind: 'diagram' })
    expect(slide.dropped).toEqual([])
    expect(slide.notes).toBe('Say this.')
  })

  it('are drawn on screen as the diagram SVG', () => {
    const html = deckHtml(loadTheme('fastr'), layoutDeck(loadTheme('fastr'), [slide]), { debug: false })
    expect(html).toContain('<svg')
    expect(html).toContain('Import data')
  })

  it('drop a diagram whose JSON cannot be read, and say so', () => {
    const [bad] = readSlides('## Broken\n\n<!-- fastr-diagram\n{not json\n-->', { baseDir: '.' })
    expect(bad.blocks).toEqual([])
    expect(bad.dropped).toContain('diagram that could not be read')
  })
})

describe('imported pages (PDF pages as pictures)', () => {
  const md = '---\nfooter: "Deck"\npaginate: true\n---\n\n<!-- _class: external-slide -->\n![bg contain](page.png)'
  it('are a page slide shown whole, with no running head, footer or number', () => {
    const [s] = readSlides(md, { baseDir: '/x' })
    expect(s).toMatchObject({ kind: 'page', backgroundFit: 'contain', background: '/x/page.png' })
    const [l] = layoutDeck(loadTheme('fastr'), [s])
    expect(l.chrome).toEqual({})
    expect(l.els).toEqual([])
  })
})
