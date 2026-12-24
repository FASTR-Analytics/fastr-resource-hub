/**
 * The engine's text widths against Chrome's with the same font files: if
 * they agree, a line the engine breaks is the line the screen and the PDF
 * show. Chrome loads the fonts from file:// (as the PDF export does).
 */
import fs from 'fs'
import os from 'os'
import path from 'path'
import puppeteer from 'puppeteer'
import { describe, expect, it } from 'vitest'
import { loadTheme } from './theme.js'
import { textWidth } from './measure.js'
import { familyCss, fontFaces } from './draw_html.js'

const t = loadTheme('fastr')
const SAMPLES = [
  'Data quality assessment', 'Évaluation de la qualité des données', 'Avaliação da qualidade dos dados',
  'CPN1 → rétro-calcule les grossesses', 'WAVE, AV, To, Te, fi fl ffi', 'Taux de mortalité néonatale (TMN) = 0,03',
  '1 234 567 — 89 %', 'Couverture : paramètres de configuration', '“Quotes” and ‘apostrophes’ — dashes – too',
  'ANC1, ANC4, BCG, PENTA1, PENTA3', 'Penta3 ⇒ coverage ✓ ☐ ⋮', 'Quem? O quê? Onde? Quando?',
]
const STYLES = [
  { size: 24, weight: 400 }, { size: 24, weight: 700 }, { size: 48, weight: 700 },
  { size: 21.3333, weight: 400, italic: true }, { size: 24, weight: 600 }, { size: 16, weight: 500 },
]

describe('text widths match Chrome', () => {
  it('within half a pixel on every sample', async () => {
    const html = `<!doctype html><meta charset=utf-8><style>${fontFaces(t)}body{font-family:${familyCss(t)};font-kerning:normal;font-variant-ligatures:common-ligatures}</style><body>${
      STYLES.map((s, i) => SAMPLES.map((x, j) => `<span id="s${i}_${j}" style="font-size:${s.size}px;font-weight:${s.weight};${s.italic ? 'font-style:italic;' : ''}white-space:pre">${x}</span><br>`).join('')).join('')}`
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'measure-'))
    const file = path.join(dir, 'w.html')
    fs.writeFileSync(file, html)
    const browser = await puppeteer.launch()
    try {
      const page = await browser.newPage()
      await page.goto('file://' + file, { waitUntil: 'load' })
      await page.evaluate(() => (document as unknown as { fonts: { ready: Promise<unknown> } }).fonts.ready)
      const off: string[] = []
      for (const [i, s] of STYLES.entries()) for (const [j, x] of SAMPLES.entries()) {
        const chrome = await page.$eval(`#s${i}_${j}`, e => e.getBoundingClientRect().width)
        const d = textWidth(t, x, s) - chrome
        if (Math.abs(d) > 0.5) off.push(`${d.toFixed(2)} px ${s.size}/${s.weight}${s.italic ? 'i' : ''} ${x}`)
      }
      expect(off).toEqual([])
    } finally {
      await browser.close()
      fs.rmSync(dir, { recursive: true, force: true })
    }
  }, 60_000)
})
