/**
 * Builds one workshop deck the way the app does (buildMarkdown), lays it out
 * with the slide engine and writes engine.html, one PNG per slide and
 * engine.pptx, plus every issue the engine found.
 *
 *   npx tsx scripts/engine_deck.ts <workshop-id> [--lang=fr] [--out=dir]
 */
import fs from 'fs'
import path from 'path'
import puppeteer from 'puppeteer'
import { getWorkshop } from '../server/db/database.js'
import { buildMarkdown, materializeExternalImages, type Language } from '../server/services/deckBuilder.js'
import { loadTheme } from '../server/engine/theme.js'
import { readSlides } from '../server/engine/read_markdown.js'
import { layoutDeck } from '../server/engine/layout.js'
import { deckHtml } from '../server/engine/draw_html.js'
import { writePptx } from '../server/engine/draw_pptx.js'

const args = process.argv.slice(2)
const id = args.find(a => !a.startsWith('--'))
if (!id) { console.error('usage: engine_deck.ts <workshop-id> [--lang=fr] [--out=dir]'); process.exit(1) }
const lang = args.find(a => a.startsWith('--lang='))?.slice(7) as Language | undefined
const out = path.resolve(args.find(a => a.startsWith('--out='))?.slice(6) ?? `engine-deck-${id}`)
fs.mkdirSync(out, { recursive: true })

const config = await getWorkshop(id)
if (!config) { console.error(`no workshop ${id}`); process.exit(1) }
const markdown = materializeExternalImages(await buildMarkdown(id, config, lang)).markdown
fs.writeFileSync(path.join(out, 'deck.md'), markdown)

// The export writes the Markdown into web-app/outputs; pictures resolve from there.
const theme = loadTheme('fastr')
const slides = readSlides(markdown, { baseDir: path.resolve('outputs'), idPrefix: id })
const layouts = layoutDeck(theme, slides)

fs.writeFileSync(path.join(out, 'engine.html'), deckHtml(theme, layouts, { debug: false }))
const browser = await puppeteer.launch()
const page = await browser.newPage()
await page.setViewport({ width: 1280, height: 720 })
await page.goto('file://' + path.join(out, 'engine.html'), { waitUntil: 'networkidle0' })
await page.evaluate(() => document.fonts.ready)
const sections = await page.$$('section.slide')
for (let i = 0; i < sections.length; i++) await sections[i].screenshot({ path: path.join(out, `s${String(i + 1).padStart(3, '0')}.png`) as `${string}.png` })
await browser.close()
await writePptx(theme, layouts, path.join(out, 'engine.pptx'), { title: config.workshop?.name })

const counts: Record<string, number> = {}
layouts.forEach((l, i) => {
  for (const is of l.issues) counts[is.rule] = (counts[is.rule] ?? 0) + 1
  const bad = l.issues.filter(x => x.rule !== 'dropped')
  console.log(`${String(i + 1).padStart(3)} ${l.slide.kind.padEnd(8)} ${l.chosen.name.padEnd(18)} ${l.slide.id.slice(0, 40).padEnd(40)}${bad.length ? '  ! ' + bad.map(x => `${x.rule}: ${x.detail}`).join('; ') : ''}`)
})
console.log(`\n${layouts.length} slides from ${slides.length} source slides. Issues: ${JSON.stringify(counts)}`)
console.log(out)
