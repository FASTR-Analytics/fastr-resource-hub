import { describe, it, expect } from 'vitest'
import path from 'path'
import fs from 'fs'
import os from 'os'
import PptxGenJS from 'pptxgenjs'
import JSZip from 'jszip'
import imageSize from 'image-size'
import { fillSvgFallbacks } from './pptxGenerator'

const REPO = path.resolve(__dirname, '../../..')

describe('fillSvgFallbacks', () => {
  it('replaces the placeholder PNG of each SVG picture with a real rendering, and leaves PNG pictures alone', async () => {
    const p = new PptxGenJS()
    const s = p.addSlide()
    s.addImage({ path: path.join(REPO, 'resources/diagrams/cov_21_couverture_def.svg'), x: 0.5, y: 0.5, w: 8, h: 3 })
    s.addImage({ path: path.join(REPO, 'resources/backgrounds/section_slide.png'), x: 0.5, y: 4, w: 2, h: 1 })
    const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'svgfb-')), 't.pptx')
    await p.writeFile({ fileName: out })

    const before = await JSZip.loadAsync(fs.readFileSync(out))
    const pngsBefore = Object.fromEntries(await Promise.all(Object.keys(before.files).filter(n => /media\/.*\.png$/.test(n)).map(async n => [n, (await before.file(n)!.async('nodebuffer')).length])))

    expect(await fillSvgFallbacks(out)).toBe(1)

    const after = await JSZip.loadAsync(fs.readFileSync(out))
    const changed = []
    for (const [n, size] of Object.entries(pngsBefore)) {
      const buf = await after.file(n)!.async('nodebuffer')
      if (buf.length !== size) changed.push(n)
      else continue
      const dim = imageSize(buf)
      expect(dim.width).toBe(2400)
      expect(buf.length).toBeGreaterThan(20000)
    }
    expect(changed).toHaveLength(1)
    expect(Object.keys(after.files).some(n => /media\/.*\.svg$/.test(n))).toBe(true)
  })
})
