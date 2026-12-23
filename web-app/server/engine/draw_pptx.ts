/**
 * Draws laid-out slides as a PowerPoint file: native, editable text boxes,
 * tables and pictures at the positions the engine computed, in the brand
 * font, with auto-fit off. Lines the engine broke on purpose (balanced titles,
 * no lone last word) get explicit line breaks so PowerPoint keeps them; other
 * text wraps by itself in a box a hair wider than measured.
 */
import PptxGenJS from 'pptxgenjs'
import type { Chrome } from './model.js'
import type { El, SlideLayout, TableEl, TextEl } from './layout.js'
import type { Line } from './measure.js'
import type { Theme } from './theme.js'
import { fillSvgFallbacks } from '../services/pptxGenerator.js'

const IN = (px: number) => px / 96
const PT = (px: number) => px * 0.75
const SLACK = 3 // px of extra width so rounding never adds a line

type TextRun = PptxGenJS.TextProps

// One paragraph per text element: lines the engine broke on purpose are
// joined with soft line breaks (<a:br/>), so a bulleted item keeps one bullet.
function runsFor(t: Theme, lines: Line[], natural: boolean, base: { bold: boolean; italic: boolean; color: string }, para: PptxGenJS.TextPropsOptions = {}): TextRun[] {
  const out: TextRun[] = []
  lines.forEach((line, i) => {
    line.frags.forEach((f, k) => {
      let text = f.text
      if (!natural && k === line.frags.length - 1) text = text.replace(/\s+$/, '')
      if (natural && k === line.frags.length - 1 && i < lines.length - 1 && !/\s$/.test(text)) text += ' '
      out.push({
        text,
        options: {
          ...para,
          bold: f.run.bold || base.bold,
          italic: f.run.italic || base.italic,
          color: f.run.link ? t.colors.link : base.color,
          ...(f.run.link ? { hyperlink: { url: f.run.link } } : {}),
          ...(f.run.code ? { fontFace: 'Menlo' } : {}),
          ...(k === 0 && i > 0 && !natural ? { softBreakBefore: true } : {}),
        },
      })
    })
  })
  return out
}

function addText(slide: PptxGenJS.Slide, t: Theme, e: TextEl) {
  const st = e.style
  const indent = e.marker ? e.x - e.marker.x : 0
  const bullet = e.marker ? (/^\d/.test(e.marker.text) ? { type: 'number' as const, indent: PT(indent) } : { characterCode: e.marker.text === '–' ? '2013' : '2022', indent: PT(indent) }) : undefined
  const runs = runsFor(t, e.lines, e.natural ?? false, { bold: st.weight >= 600, italic: !!st.italic, color: st.color }, bullet ? { bullet } : {})
  slide.addText(runs, {
    x: IN(e.x - indent), y: IN(e.y), w: IN(e.w + indent + SLACK), h: IN(Math.max(1, e.lines.length) * st.lineHeight),
    fontFace: t.fonts.family, fontSize: PT(st.size), color: st.color,
    margin: 0, valign: 'top', align: 'left', lineSpacing: PT(st.lineHeight), paraSpaceAfter: 0, paraSpaceBefore: 0,
    fit: 'none', wrap: true,
    ...(bullet ? { bullet } : {}),
    objectName: e.role,
  })
}

function addTable(slide: PptxGenJS.Slide, t: Theme, e: TableEl) {
  const rows: PptxGenJS.TableRow[] = e.cells.map((row, r) => row.map(cell => {
    const head = e.hasHeader && r === 0
    return {
      // An empty cell still needs one (empty) paragraph, or PowerPoint asks to repair the file.
      text: cell.lines.length ? runsFor(t, cell.lines, cell.natural ?? false, { bold: cell.style.weight >= 600, italic: false, color: cell.style.color }) : [{ text: ' ', options: { color: cell.style.color } }],
      options: {
        fontFace: t.fonts.family, fontSize: PT(cell.style.size), color: cell.style.color,
        valign: 'middle', align: 'left', lineSpacing: PT(cell.style.lineHeight),
        // pptxgenjs 3.12 reads table cell margins in points.
        // Right padding gives back SLACK px so PowerPoint's rounding never wraps a word that fits.
        margin: [PT(e.padY), PT(Math.max(0, e.padX - SLACK)), PT(e.padY), 0],
        border: [
          { type: 'none' }, { type: 'none' },
          { type: 'solid', pt: head ? 1.5 : 0.5, color: head ? t.colors.tableHead : t.colors.hairline },
          { type: 'none' },
        ],
        fill: { color: t.colors.background },
      },
    }
  }))
  slide.addTable(rows, { x: IN(e.x), y: IN(e.y), colW: e.colW.map(IN), rowH: e.rowH.map(IN), autoPage: false })
}

function addChrome(slide: PptxGenJS.Slide, t: Theme, c: Chrome) {
  const ch = t.type.chrome, m = t.grid.margin
  const box = { fontFace: t.fonts.family, fontSize: PT(ch.size), margin: 0, valign: 'middle' as const, fit: 'none' as const }
  const w = t.page.w - 2 * m
  if (c.kicker) slide.addText(c.kicker, { ...box, x: IN(m), y: 0, w: IN(w / 2), h: IN(t.chrome.headerH), color: ch.kickerColor, objectName: 'running head' })
  if (c.locator) slide.addText(c.locator, { ...box, x: IN(m + w / 2), y: 0, w: IN(w / 2), h: IN(t.chrome.headerH), color: ch.color, align: 'right', objectName: 'running head' })
  if (c.footer || c.page) {
    slide.addShape('line', { x: IN(m), y: IN(t.chrome.footerTop), w: IN(w), h: 0, line: { color: t.colors.rule, width: 0.75 } })
    if (c.footer) slide.addText(c.footer, { ...box, x: IN(m), y: IN(t.chrome.footerTop), w: IN(w * 0.8), h: IN(t.chrome.footerH), color: ch.color, objectName: 'footer' })
    if (c.page) slide.addText(String(c.page), { ...box, x: IN(m + w * 0.8), y: IN(t.chrome.footerTop), w: IN(w * 0.2), h: IN(t.chrome.footerH), color: ch.color, align: 'right', objectName: 'slide number' })
  }
}

function addEl(slide: PptxGenJS.Slide, t: Theme, e: El) {
  switch (e.type) {
    case 'text': return addText(slide, t, e)
    case 'table': return addTable(slide, t, e)
    case 'image':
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
}

export async function writePptx(t: Theme, layouts: SlideLayout[], outFile: string, meta: PptxMeta = {}): Promise<void> {
  const pptx = new PptxGenJS()
  pptx.defineLayout({ name: t.name, width: IN(t.page.w), height: IN(t.page.h) })
  pptx.layout = t.name
  if (meta.title) pptx.title = meta.title
  if (meta.author) pptx.author = meta.author
  for (const l of layouts) {
    const slide = pptx.addSlide()
    slide.background = { color: t.colors.background }
    if (l.slide.background) slide.addImage({ path: l.slide.background, x: 0, y: 0, w: IN(t.page.w), h: IN(t.page.h), altText: 'Background' } as PptxGenJS.ImageProps)
    if (meta.chrome !== false) addChrome(slide, t, l.slide.chrome)
    for (const e of l.els) addEl(slide, t, e)
    if (l.slide.notes && meta.notes !== false) slide.addNotes(l.slide.notes.replace(/^PRESENTER NOTES:\s*/i, ''))
  }
  await pptx.writeFile({ fileName: outFile })
  if (meta.svgFallbacks !== false) await fillSvgFallbacks(outFile)
}
