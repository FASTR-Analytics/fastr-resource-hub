/**
 * Draws laid-out slides as a PowerPoint file: native, editable text boxes,
 * tables and pictures at the positions the engine computed, in the brand
 * font, with auto-fit off. Lines the engine broke on purpose (balanced titles,
 * no lone last word) get explicit line breaks so PowerPoint keeps them; other
 * text wraps by itself in a box a hair wider than measured.
 */
import fs from 'fs'
import path from 'path'
import JSZip from 'jszip'
import PptxGenJS from 'pptxgenjs'
import type { Chrome } from './model.js'
import type { El, SlideLayout, TableEl, TextEl } from './layout.js'
import { type Line, symbolPieces } from './measure.js'
import { type Theme, repoRoot } from './theme.js'
import { embedFonts } from './embed_fonts.js'
import { fillSvgFallbacks } from '../services/pptxGenerator.js'
import { addDiagram } from '../services/pptxDiagram.js'
import { DIAGRAM_SRC, naturalSize } from './read_markdown.js'

const IN = (px: number) => px / 96
const PT = (px: number) => px * 0.75
// Every line the engine measured is written with an explicit line break, so
// PowerPoint never re-wraps (its widths differ from ours by a pixel or two).
// Boxes get spare width so a line that fits is never wrapped again.
const SLACK = 12

type TextRun = PptxGenJS.TextProps

// One paragraph per text element: lines the engine broke on purpose are
// joined with soft line breaks (<a:br/>), so a bulleted item keeps one bullet.
function runsFor(t: Theme, lines: Line[], natural: boolean, base: { bold: boolean; italic: boolean; color: string; boldColor?: string; italicColor?: string }, para: PptxGenJS.TextPropsOptions = {}): TextRun[] {
  const out: TextRun[] = []
  lines.forEach((line, i) => {
    line.frags.forEach((f, k) => {
      let text = f.text
      if (!natural && k === line.frags.length - 1) text = text.replace(/\s+$/, '')
      if (natural && k === line.frags.length - 1 && i < lines.length - 1 && !/\s$/.test(text)) text += ' '
      const bold = f.run.bold || base.bold
      const opts: PptxGenJS.TextPropsOptions = {
        ...para,
        bold,
        italic: f.run.italic || base.italic,
        color: f.run.link ? t.colors.link : f.run.bold && base.boldColor ? base.boldColor : f.run.italic && base.italicColor ? base.italicColor : base.color,
        ...(f.run.link ? { hyperlink: { url: f.run.link } } : {}),
        ...(f.run.code ? { fontFace: 'Menlo' } : {}),
      }
      const breakFirst = k === 0 && i > 0 && !natural
      // PowerPoint does not fall back per character: characters the main
      // font lacks go in their own run in the symbol font.
      const pieces = f.run.code ? [{ text, symbol: false }] : symbolPieces(t, text, bold ? 700 : 400)
      pieces.forEach((p, j) => out.push({
        text: p.text,
        options: { ...opts, ...(breakFirst && j === 0 ? { softBreakBefore: true } : {}), ...(p.symbol ? { fontFace: t.fonts.symbols!.family } : {}) },
      }))
    })
  })
  return out
}

function addText(slide: PptxGenJS.Slide, t: Theme, e: TextEl) {
  const st = e.style
  const indent = e.marker ? e.x - e.marker.x : 0
  const bullet = e.marker ? (/^\d/.test(e.marker.text) ? { type: 'number' as const, numberStartAt: parseInt(e.marker.text, 10), indent: PT(indent) } : { characterCode: e.marker.text === '–' ? '2013' : '2022', indent: PT(indent) }) : undefined
  const runs = runsFor(t, e.lines, false, { bold: st.weight >= 600, italic: !!st.italic, color: st.color, boldColor: st.boldColor, italicColor: st.italicColor }, bullet ? { bullet } : {})
  slide.addText(runs, {
    // Centred text gets its slack on both sides, so the centre stays put.
    x: IN(e.x - indent - (e.align === 'center' ? SLACK / 2 : 0)), y: IN(e.y), w: IN(e.w + indent + SLACK), h: IN(Math.max(1, e.lines.length) * st.lineHeight),
    fontFace: t.fonts.family, fontSize: PT(st.size), color: st.color,
    ...(st.tracking ? { charSpacing: PT(st.tracking) } : {}),
    margin: 0, valign: 'top', align: e.align === 'center' ? 'center' : 'left', lineSpacing: PT(st.lineHeight), paraSpaceAfter: 0, paraSpaceBefore: 0,
    fit: 'none', wrap: true,
    ...(bullet ? { bullet } : {}),
    objectName: e.role,
  })
}

function addTable(slide: PptxGenJS.Slide, t: Theme, e: TableEl, fill: string) {
  const rows: PptxGenJS.TableRow[] = e.cells.map((row, r) => row.map(cell => {
    const head = e.hasHeader && r === 0
    return {
      // An empty cell still needs one (empty) paragraph, or PowerPoint asks to repair the file.
      text: cell.lines.length ? runsFor(t, cell.lines, false, { bold: cell.style.weight >= 600, italic: false, color: cell.style.color, boldColor: cell.style.boldColor, italicColor: cell.style.italicColor }) : [{ text: ' ', options: { color: cell.style.color } }],
      options: {
        fontFace: t.fonts.family, fontSize: PT(cell.style.size), color: cell.style.color,
        valign: 'middle', align: 'left', lineSpacing: PT(cell.style.lineHeight),
        // pptxgenjs 3.12 reads cell margins as points when the first value is
        // 1 or more and as inches otherwise; padding is always far under an
        // inch, so give inches and the guess always lands on inches.
        // No right padding: the column's padding is spare width for the measured lines.
        margin: [IN(e.padY), 0, IN(e.padY), 0],
        border: [
          { type: 'none' }, { type: 'none' },
          { type: 'solid', pt: head ? 1.5 : 0.5, color: head ? t.colors.tableHead : t.colors.hairline },
          { type: 'none' },
        ],
        fill: { color: fill },
      },
    }
  }))
  slide.addTable(rows, { x: IN(e.x), y: IN(e.y), colW: e.colW.map(IN), rowH: e.rowH.map(IN), autoPage: false })
}

function addChrome(slide: PptxGenJS.Slide, t: Theme, c: Chrome, dark = false) {
  const ch = dark ? { ...t.type.chrome, color: t.kinds.activity.chromeColor, kickerColor: t.kinds.activity.chromeColor } : t.type.chrome
  const m = t.grid.margin
  const box = { fontFace: t.fonts.family, fontSize: PT(ch.size), margin: 0, valign: 'middle' as const, fit: 'none' as const }
  const w = t.page.w - 2 * m
  if (c.kicker) slide.addText(c.kicker, { ...box, x: IN(m), y: 0, w: IN(w / 2), h: IN(t.chrome.headerH), color: ch.kickerColor, objectName: 'running head' })
  if (c.locator) slide.addText(c.locator, { ...box, x: IN(m + w / 2), y: 0, w: IN(w / 2), h: IN(t.chrome.headerH), color: ch.color, align: 'right', objectName: 'running head' })
  if (c.footer || c.page) {
    slide.addShape('line', { x: IN(m), y: IN(t.chrome.footerTop), w: IN(w), h: 0, line: { color: dark ? t.kinds.activity.ruleColor : t.colors.rule, width: 0.75 } })
    if (c.footer) slide.addText(c.footer, { ...box, x: IN(m), y: IN(t.chrome.footerTop), w: IN(w * 0.8), h: IN(t.chrome.footerH), color: ch.color, objectName: 'footer' })
    // A slide-number field, not typed text: PowerPoint renumbers when slides
    // are moved, added or deleted. It shows the slide's place in the file,
    // which is what chrome.page holds.
    if (c.page) slide.slideNumber = { ...box, x: IN(m + w * 0.8), y: IN(t.chrome.footerTop), w: IN(w * 0.2), h: IN(t.chrome.footerH), color: ch.color, align: 'right' } as PptxGenJS.SlideNumberProps
  }
}

function addEl(pptx: PptxGenJS, slide: PptxGenJS.Slide, t: Theme, e: El, fill: string) {
  switch (e.type) {
    case 'text': return addText(slide, t, e)
    case 'table': return addTable(slide, t, e, fill)
    case 'image':
      if (e.src.startsWith(DIAGRAM_SRC)) {
        addDiagram(pptx, slide, JSON.parse(e.src.slice(DIAGRAM_SRC.length)), { x: IN(e.x), y: IN(e.y), w: IN(e.w), h: IN(e.h) }, t.fonts.family)
        return
      }
      slide.addImage({ path: e.src, x: IN(e.x), y: IN(e.y), w: IN(e.w), h: IN(e.h), altText: e.alt || 'Slide picture', objectName: e.kind } as PptxGenJS.ImageProps)
      if (e.outline) slide.addShape('rect', { x: IN(e.x), y: IN(e.y), w: IN(e.w), h: IN(e.h), fill: { type: 'none' } as never, line: { color: '000000', width: 0.5 }, objectName: 'picture outline' } as never)
      return
    case 'rule':
      slide.addShape('line', { x: IN(e.x), y: IN(e.y), w: IN(e.w), h: 0, line: { color: e.color, width: PT(e.weight) } })
  }
}

export interface PptxMeta {
  title?: string
  author?: string
  /** Switches for isolating problems; all on by default. */
  chrome?: boolean
  notes?: boolean
  svgFallbacks?: boolean
  /** Poppins inside the file, for computers without it (on by default). */
  embedFonts?: boolean
}

export async function writePptx(t: Theme, layouts: SlideLayout[], outFile: string, meta: PptxMeta = {}): Promise<void> {
  const pptx = new PptxGenJS()
  pptx.defineLayout({ name: t.name, width: IN(t.page.w), height: IN(t.page.h) })
  pptx.layout = t.name
  if (meta.title) pptx.title = meta.title
  if (meta.author) pptx.author = meta.author
  for (const l of layouts) {
    const slide = pptx.addSlide()
    const fill = l.fill ?? t.colors.background
    slide.background = { color: fill }
    if (l.slide.background) {
      const nat = naturalSize(l.slide.background)
      if (l.slide.backgroundFit === 'contain' && nat) {
        // Shown whole, centred (pptxgenjs's own 'contain' sizing crops wrongly).
        const k = Math.min(t.page.w / nat.width, t.page.h / nat.height)
        const w = nat.width * k, h = nat.height * k
        slide.addImage({ path: l.slide.background, x: IN((t.page.w - w) / 2), y: IN((t.page.h - h) / 2), w: IN(w), h: IN(h), altText: 'Imported page' } as PptxGenJS.ImageProps)
      } else {
        slide.addImage({ path: l.slide.background, x: 0, y: 0, w: IN(t.page.w), h: IN(t.page.h), sizing: { type: 'cover', w: IN(t.page.w), h: IN(t.page.h) }, altText: 'Background' } as PptxGenJS.ImageProps)
      }
    }
    if (meta.chrome !== false) addChrome(slide, t, l.chrome, l.dark)
    for (const e of l.els) addEl(pptx, slide, t, e, fill)
    if (l.slide.notes && meta.notes !== false) slide.addNotes(l.slide.notes.replace(/^PRESENTER NOTES:\s*/i, ''))
  }
  await pptx.writeFile({ fileName: outFile })
  await tidySlides(outFile, layouts, meta.embedFonts !== false ? t : undefined)
  if (meta.svgFallbacks !== false) await fillSvgFallbacks(outFile)
}

/**
 * Two fixes to pptxgenjs's slide XML, on every slide:
 * - it writes the paragraph properties (<a:pPr>) again before every run of a
 *   paragraph; only one is allowed, first in the paragraph, so later ones go;
 * - arrowheads get the large size, as on screen;
 * - shape ids are made unique on each slide (tables can repeat one);
 * - it cannot colour bullets: <a:buClr> is added in the place the schema
 *   requires (before the bullet size, font and character).
 */
/** True when some text on the slide is drawn in the symbol font. */
function usesSymbols(t: Theme, l: SlideLayout): boolean {
  const texts: string[] = []
  for (const e of l.els) {
    if (e.type === 'text') for (const line of e.lines) for (const f of line.frags) texts.push(f.text)
    if (e.type === 'table') for (const row of e.cells) for (const c of row) for (const line of c.lines) for (const f of line.frags) texts.push(f.text)
  }
  return texts.some(s => symbolPieces(t, s).some(p => p.symbol))
}

async function tidySlides(file: string, layouts: SlideLayout[], embedFrom?: Theme) {
  const zip = await JSZip.loadAsync(fs.readFileSync(file))
  for (let i = 0; i < layouts.length; i++) {
    const name = `ppt/slides/slide${i + 1}.xml`
    const f = zip.file(name)
    if (!f) continue
    const colour = layouts[i].els.find((e): e is TextEl => e.type === 'text' && !!e.marker)?.marker?.color
    const xml = await f.async('string')
    const out = xml.replace(/<a:p>([\s\S]*?)<\/a:p>/g, (_, inner: string) => {
      let seen = false
      let body = inner.replace(/<a:pPr\b[^>]*?(?:\/>|>[\s\S]*?<\/a:pPr>)/g, (pPr: string) => (seen ? '' : ((seen = true), pPr)))
      if (colour) body = body.replace(/<a:pPr\b[^>]*>[\s\S]*?<\/a:pPr>/, (pPr: string) =>
        /<a:(buChar|buAutoNum)\b/.test(pPr) && !pPr.includes('<a:buClr>')
          ? pPr.replace(/<a:(buSzPct|buSzPts|buFont|buChar|buAutoNum)\b/, `<a:buClr><a:srgbClr val="${colour}"/></a:buClr><a:$1`)
          : pPr)
      return `<a:p>${body}</a:p>`
    })
    // pptxgenjs writes arrowheads at PowerPoint's default (small) size; the
    // screen drawing's arrowheads match the large size.
    // pptxgenjs can give a table the same shape id as a text box; ids must
    // be unique on a slide (PowerPoint may ask to repair the file).
    const seen = new Set<string>()
    let next = Math.max(0, ...[...out.matchAll(/<p:cNvPr id="(\d+)"/g)].map(m => +m[1])) + 1
    const unique = out.replace(/<p:cNvPr id="(\d+)"/g, (m0, id: string) => seen.has(id) ? `<p:cNvPr id="${next++}"` : (seen.add(id), m0))
    const sized = unique.replace(/<a:(headEnd|tailEnd) type="(triangle|arrow|stealth)"\/>/g, '<a:$1 type="$2" w="lg" len="lg"/>')
    if (sized !== xml) zip.file(name, sized)
  }
  if (embedFrom) {
    const f = embedFrom.fonts, at = (k: string) => f.files[k] ? path.join(repoRoot(), f.dir, f.files[k]) : undefined
    await embedFonts(zip, f.family, { regular: at('400')!, bold: at('700'), italic: at('400i'), boldItalic: at('700i') })
    const s = f.symbols
    if (s && layouts.some(l => usesSymbols(embedFrom, l))) {
      const sat = (k: string) => s.files[k] ? path.join(repoRoot(), s.dir, s.files[k]) : undefined
      await embedFonts(zip, s.family, { regular: sat('400')!, bold: sat('700') })
    }
  }
  fs.writeFileSync(file, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }))
}
