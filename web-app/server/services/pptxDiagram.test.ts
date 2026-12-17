import { describe, it, expect } from 'vitest'
import PptxGenJS from 'pptxgenjs'
import JSZip from 'jszip'
import { addDiagram } from './pptxDiagram.js'
import { FLOW } from '../shared/diagramSamples.js'
import { edgeRoute } from '../shared/diagram.js'

async function slideXml(): Promise<string> {
  const pptx = new PptxGenJS()
  pptx.layout = 'LAYOUT_WIDE'
  const slide = pptx.addSlide()
  addDiagram(pptx, slide, FLOW, { x: 0.65, y: 1.9, w: 12.03, h: 5.0 }, 'Arial')
  const buf = (await pptx.write({ outputType: 'nodebuffer' })) as Buffer
  return (await JSZip.loadAsync(buf)).file('ppt/slides/slide1.xml')!.async('string')
}

describe('diagram as PowerPoint shapes', () => {
  it('draws each shape as a native shape with its text inside', async () => {
    const xml = await slideXml()
    expect(xml).not.toContain('roundRect')
    expect(xml.match(/prst="rect"/g)!.length).toBeGreaterThanOrEqual(4)
    expect(xml.match(/prst="diamond"/g)!.length).toBe(1)
    expect(xml).toContain('<a:t>Problems</a:t>')
    expect(xml).toContain('<a:t>found?</a:t>')
    // Diamonds keep the slide's line breaks: no re-wrapping.
    expect(xml).toMatch(/<a:bodyPr[^>]*wrap="none"/)
    expect(xml).toContain('srgbClr val="0C716B"')
  })
  it('draws arrows as lines with one arrowhead each, the loop dashed, labels as text', async () => {
    const xml = await slideXml()
    const segments = FLOW.edges.reduce((n, e) => n + edgeRoute(FLOW, e)!.length - 1, 0)
    expect(xml.match(/prst="line"/g)!.length).toBe(segments)
    expect(xml.match(/<a:tailEnd type="triangle"/g)!.length).toBe(FLOW.edges.length)
    expect(xml.match(/<a:prstDash val="dash"/g)!.length).toBe(edgeRoute(FLOW, FLOW.edges[4])!.length - 1)
    expect(xml).toContain('<a:t>Yes</a:t>')
    expect(xml).toContain('<a:t>No</a:t>')
  })
})
