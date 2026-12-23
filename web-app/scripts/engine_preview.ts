/**
 * Lays out library slides with the new engine and writes, for review:
 *   <out>/engine.html     all slides + the scores of the candidate layouts
 *   <out>/<n>.png         one picture per slide
 * and prints, per slide, the chosen layout and how far Chrome's drawn line
 * widths differ from the engine's measurement.
 *
 *   npx tsx scripts/engine_preview.ts --out=DIR file.md [file.md …]
 */
import fs from 'fs'
import path from 'path'
import puppeteer from 'puppeteer'
import { loadTheme } from '../server/engine/theme.js'
import { readSlides } from '../server/engine/read_markdown.js'
import { layoutSlide } from '../server/engine/layout.js'
import { deckHtml } from '../server/engine/draw_html.js'
import { lineText } from '../server/engine/measure.js'
import { writePptx } from '../server/engine/draw_pptx.js'

const args = process.argv.slice(2)
const out = path.resolve(args.find(a => a.startsWith('--out='))?.slice(6) ?? 'engine-preview')
const files = args.filter(a => !a.startsWith('--'))
fs.mkdirSync(out, { recursive: true })

const theme = loadTheme('fastr')
const layouts = files.flatMap(f => readSlides(fs.readFileSync(f, 'utf8'), { baseDir: path.dirname(f), idPrefix: `${path.basename(path.dirname(path.dirname(f)))}/${path.basename(f, '.md')}` }))
  .map(s => ({ ...s, chrome: { kicker: 'Module', locator: 'Day 1/3 · Session 2', footer: 'FASTR · Country · 1 January 2027', page: 12 } }))
  .map(s => layoutSlide(theme, s))

const htmlFile = path.join(out, 'engine.html')
fs.writeFileSync(htmlFile, deckHtml(theme, layouts, { debug: true }))

const browser = await puppeteer.launch(process.env.CI ? { args: ['--no-sandbox'] } : {})
const page = await browser.newPage()
await page.setViewport({ width: 1400, height: 900 })
await page.goto('file://' + htmlFile, { waitUntil: 'networkidle0' })
await page.evaluate(() => document.fonts.ready)

// Chrome's width of every drawn line, in order.
const drawn: number[][] = await page.$$eval('section.slide', secs => secs.map(sec => [...sec.querySelectorAll('.ln')].map(el => {
  const r = document.createRange(); r.selectNodeContents(el)
  return r.getBoundingClientRect().width
})))

const slides = await page.$$('section.slide')
for (let i = 0; i < layouts.length; i++) {
  await slides[i].screenshot({ path: path.join(out, `${String(i + 1).padStart(2, '0')}.png`) as `${string}.png` })
  const l = layouts[i]
  const ours: { w: number; text: string }[] = []
  for (const e of l.els) {
    if (e.type === 'text') e.lines.forEach(ln => ours.push({ w: ln.w, text: lineText(ln) }))
    if (e.type === 'table') e.cells.flat().forEach(c => c.lines.forEach(ln => ours.push({ w: ln.w, text: lineText(ln) })))
  }
  const diffs = ours.map((o, k) => Math.abs((drawn[i][k] ?? 0) - o.w))
  const worst = diffs.length ? Math.max(...diffs) : 0
  console.log(`${String(i + 1).padStart(2)} ${l.slide.id.padEnd(58)} ${l.chosen.name.padEnd(18)} ${l.chosen.bodySize.toFixed(1)}px  lines ${ours.length}  max width diff ${worst.toFixed(2)}px${l.issues.length ? '  ! ' + l.issues.map(x => x.rule).join(',') : ''}`)
}
await browser.close()
const pptxFile = path.join(out, 'engine.pptx')
await writePptx(theme, layouts, pptxFile, { title: 'Engine preview' })
console.log(`\n${htmlFile}\n${pptxFile}`)
