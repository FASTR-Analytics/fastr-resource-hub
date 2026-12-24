/**
 * Deck Markdown (from deckBuilder.buildMarkdown) → engine layouts → .pptx or
 * .pdf. The routes call this when the engine switch is on (see engineOn).
 */
import fs from 'fs'
import os from 'os'
import path from 'path'
import puppeteer from 'puppeteer'
import { loadTheme, repoRoot, type Theme } from './theme.js'
import { readSlides } from './read_markdown.js'
import { layoutDeck, type SlideLayout } from './layout.js'
import { deckHtml, fontFaces, slideHtml } from './draw_html.js'
import { writePptx } from './draw_pptx.js'

let theme: Theme | undefined
const fastr = () => (theme ??= loadTheme('fastr'))

/** `?engine=v2|v1` wins; otherwise env SLIDE_ENGINE=v2 turns it on. */
export function engineOn(query: unknown): boolean {
  const q = typeof query === 'string' ? query : undefined
  if (q === 'v1' || q === 'v2') return q === 'v2'
  return process.env.SLIDE_ENGINE === 'v2'
}

/** Where buildMarkdown's relative picture paths (../../resources/…) resolve
 *  from, in dev and in the built app alike. */
export const DECK_BASE = () => path.join(repoRoot(), 'web-app', 'outputs')

/** baseDir: the folder the Markdown's relative picture paths resolve from. */
export function layoutMarkdown(markdown: string, baseDir: string, idPrefix = 'deck'): SlideLayout[] {
  return layoutDeck(fastr(), readSlides(markdown, { baseDir, idPrefix }))
}

/** One line per slide with a problem the reader should know about. */
export function engineWarnings(layouts: SlideLayout[]): string[] {
  const out: string[] = []
  layouts.forEach((l, i) => {
    for (const is of l.issues) {
      if (is.rule === 'split') continue
      out.push(`Slide ${i + 1} (${l.slide.title.map(r => r.text).join('').slice(0, 60) || l.slide.kind}): ${is.rule}: ${is.detail}`)
    }
  })
  return out
}

export async function enginePptx(markdown: string, baseDir: string, outFile: string, meta: { title?: string; idPrefix?: string } = {}): Promise<{ warnings: string[]; slides: number }> {
  const layouts = layoutMarkdown(markdown, baseDir, meta.idPrefix)
  await writePptx(fastr(), layouts, outFile, { title: meta.title })
  return { warnings: engineWarnings(layouts), slides: layouts.length }
}

export async function enginePdf(markdown: string, baseDir: string, outFile: string, meta: { idPrefix?: string } = {}): Promise<{ warnings: string[]; slides: number }> {
  const t = fastr()
  const layouts = layoutMarkdown(markdown, baseDir, meta.idPrefix)
  // Written to disk and opened by file URL: pictures and fonts are file paths.
  const html = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'engine-')), 'deck.html')
  fs.writeFileSync(html, deckHtml(t, layouts))
  const browser = await puppeteer.launch({ args: process.env.NODE_ENV === 'production' ? ['--no-sandbox', '--disable-setuid-sandbox'] : [] })
  try {
    const page = await browser.newPage()
    await page.goto('file://' + html, { waitUntil: 'networkidle0', timeout: 120_000 })
    await page.evaluate(() => document.fonts.ready)
    await page.pdf({ path: outFile, width: `${t.page.w}px`, height: `${t.page.h}px`, printBackground: true, preferCSSPageSize: true })
  } finally {
    await browser.close()
    fs.rmSync(path.dirname(html), { recursive: true, force: true })
  }
  return { warnings: engineWarnings(layouts), slides: layouts.length }
}

// ── App preview: one SVG per slide, scaled by the app's slide frame ─────────

/** Picture paths on the server → URLs the app can load: the shared library
 *  through /resources, anything else through the file route (fileRoute). */
export function previewUrl(file: string, fileRoute: string): string {
  if (/^(https?:|data:)/.test(file)) return file
  const res = path.join(repoRoot(), 'resources') + path.sep
  if (file.startsWith(res)) return '/resources/' + file.slice(res.length).split(path.sep).map(encodeURIComponent).join('/')
  return `${fileRoute}?p=${encodeURIComponent(file)}`
}

/** source: the ordinal of the Markdown slide it came from, counting only
 *  slides that draw (a split slide gives several with the same source). */
export interface PreviewSlide { body: string; title: string; source: number }

/** Lays out one session's Markdown (already through materializeExternalImages)
 *  and returns each slide wrapped like Marp's output (svg > foreignObject), so
 *  the app's frame scales it the same way. `source` is the index of the
 *  Markdown slide it came from (a split slide gives several). */
export function previewSlides(markdown: string, fileRoute: string): { frameCss: string; slides: PreviewSlide[]; sources: number } {
  const t = fastr()
  // Same front matter as Marp's preview: numbered pages, per session.
  const layouts = layoutMarkdown(`---\npaginate: true\n---\n\n${markdown}`, DECK_BASE(), 's')
  const opt = { imageUrl: (f: string) => previewUrl(f, fileRoute) }
  const rank = new Map<string, number>()
  for (const l of layouts) {
    const k = l.slide.id.split('#').pop()!
    if (!rank.has(k)) rank.set(k, rank.size)
  }
  const slides = layouts.map(l => {
    const title = l.slide.title.map(r => r.text).join('')
    const html = slideHtml(t, l, opt)
    return {
      // The hidden heading is what the app reads as the slide's title.
      body: `<svg data-marpit-svg viewBox="0 0 ${t.page.w} ${t.page.h}"><foreignObject width="${t.page.w}" height="${t.page.h}">${html}</foreignObject></svg><h1 hidden>${escHtml(title)}</h1>`,
      title,
      source: rank.get(l.slide.id.split('#').pop()!)!,
    }
  })
  return { frameCss: previewFrameCss(), slides, sources: rank.size }
}

/** The frame document's CSS, shared by every slide of a preview response. */
export function previewFrameCss(): string {
  const t = fastr()
  return `${fontFaces(t, '/' + t.fonts.dir.split(path.sep).join('/'))}
html, body { margin: 0; padding: 0; overflow: hidden; background: white; }
*{box-sizing:border-box}
.marpit { display: flex; justify-content: center; align-items: center; }
svg[data-marpit-svg] { display: block; width: 100%; height: 100%; }
section.slide{font-family:'${t.fonts.family}',sans-serif;font-kerning:normal;font-variant-ligatures:common-ligatures;margin:0}
section.slide *{margin:0;padding:0}`
}

const escHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Pictures only, and only from the given folders (the data folder also
 *  holds the database). */
export function servable(file: string, roots: string[]): boolean {
  const f = path.resolve(file)
  if (!/\.(png|jpe?g|gif|webp|svg)$/i.test(f)) return false
  return roots.some(r => f.startsWith(path.resolve(r) + path.sep)) && fs.existsSync(f) && fs.statSync(f).isFile()
}
