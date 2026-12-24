/**
 * Draws laid-out slides as HTML: every element at its computed position and
 * every line exactly as measured, so the screen shows what the PDF and the
 * PowerPoint show. The PDF is Chrome printing this page.
 */
import path from 'path'
import { pathToFileURL } from 'url'
import type { Chrome } from './model.js'
import { diagramToSvg } from '../shared/diagram.js'
import { DIAGRAM_SRC } from './read_markdown.js'
import type { El, SlideLayout, TextEl, TextStyleOut } from './layout.js'
import type { Line } from './measure.js'
import { type Theme, repoRoot } from './theme.js'

export interface HtmlOptions {
  /** Font files as site paths (/resources/fonts/...) instead of file:// (PDF). */
  webFonts?: boolean
  /** Turns a picture's file path into a URL the page can load. */
  imageUrl?: (file: string) => string
  /** Draw the candidate scores under each slide (for review). */
  debug?: boolean
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const px = (n: number) => `${Math.round(n * 100) / 100}px`
const hex = (c: string) => (c.startsWith('#') ? c : `#${c}`)

/** CSS font-family list: the main font, then the symbol font for the
 *  characters the main font lacks (the browser falls back per character). */
export function familyCss(t: Theme): string {
  return `'${t.fonts.family}',${t.fonts.symbols ? `'${t.fonts.symbols.family}',` : ''}sans-serif`
}

export function fontFaces(t: Theme, web = false): string {
  const url = (d: string) => web ? '/' + d.split(path.sep).join('/') : pathToFileURL(path.join(repoRoot(), d)).href
  const faces = (fam: { family: string; dir: string; files: Record<string, string> }) => Object.entries(fam.files).map(([k, file]) => {
    const weight = parseInt(k, 10), italic = k.endsWith('i')
    return `@font-face{font-family:'${fam.family}';src:url('${url(fam.dir)}/${file}') format('truetype');font-weight:${weight};font-style:${italic ? 'italic' : 'normal'};}`
  })
  return [...faces(t.fonts), ...(t.fonts.symbols ? faces(t.fonts.symbols) : [])].join('\n')
}

function lineHtml(t: Theme, line: Line, st: TextStyleOut): string {
  return line.frags.map(f => {
    const css: string[] = []
    if (f.run.bold && st.weight < 700) css.push('font-weight:700')
    if (f.run.bold && st.boldColor) css.push(`color:${hex(st.boldColor)}`)
    if (f.run.italic && !st.italic) css.push('font-style:italic')
    if (f.run.italic && st.italicColor) css.push(`color:${hex(st.italicColor)}`)
    if (f.run.code) css.push(`font-family:ui-monospace,Menlo,monospace;font-size:${px(st.size * 0.9)}`)
    if (f.run.link) css.push(`color:${hex(t.colors.link)};text-decoration:underline`)
    const text = esc(f.text)
    return css.length ? `<span style="${css.join(';')}">${text}</span>` : text
  }).join('')
}

function textHtml(t: Theme, e: TextEl): string {
  const st = e.style
  const base = `position:absolute;left:${px(e.x)};width:${px(e.w + 2)};height:${px(st.lineHeight)};line-height:${px(st.lineHeight)};font-size:${px(st.size)};font-weight:${st.weight};${st.italic ? 'font-style:italic;' : ''}${st.tracking ? `letter-spacing:${px(st.tracking)};` : ''}color:${hex(st.color)};white-space:pre`
  const left = (l: Line) => (e.align === 'center' ? `left:${px(e.x + (e.w - l.w) / 2)};` : '')
  const lines = e.lines.map((l, i) => `<div class="ln" style="${base};${left(l)}top:${px(e.y + i * st.lineHeight)}">${lineHtml(t, l, st)}</div>`).join('')
  const marker = e.marker ? `<div style="${base};left:${px(e.marker.x)};top:${px(e.y)};color:${hex(e.marker.color)};width:auto">${esc(e.marker.text)}</div>` : ''
  return marker + lines
}

function elHtml(t: Theme, e: El, opt: HtmlOptions): string {
  switch (e.type) {
    case 'text': return textHtml(t, e)
    case 'image': {
      if (e.src.startsWith(DIAGRAM_SRC)) {
        return `<div style="position:absolute;left:${px(e.x)};top:${px(e.y)};width:${px(e.w)};height:${px(e.h)}">${diagramToSvg(JSON.parse(e.src.slice(DIAGRAM_SRC.length)))}</div>`
      }
      const src = opt.imageUrl ? opt.imageUrl(e.src) : pathToFileURL(e.src).href
      return `<img src="${esc(src)}" alt="${esc(e.alt)}" style="position:absolute;left:${px(e.x)};top:${px(e.y)};width:${px(e.w)};height:${px(e.h)};${e.outline ? 'outline:0.67px solid #000;' : ''}">`
    }
    case 'rule': return `<div style="position:absolute;left:${px(e.x)};top:${px(e.y)};width:${px(e.w)};border-top:${px(e.weight)} solid ${hex(e.color)}"></div>`
    case 'table': {
      let out = ''
      let y = e.y
      e.rowH.forEach((h, r) => {
        let x = e.x
        e.colW.forEach((w, c) => {
          const cell = e.cells[r][c]
          const ty = y + (h - cell.lines.length * cell.style.lineHeight) / 2
          out += textHtml(t, { type: 'text', x, y: ty, w: w - e.padX, lines: cell.lines, style: cell.style, role: 'cell' })
          x += w
        })
        const head = e.hasHeader && r === 0
        const tw = e.colW.reduce((a, v) => a + v, 0)
        out += `<div style="position:absolute;left:${px(e.x)};top:${px(y + h - (head ? 2 : 0.67))};width:${px(tw)};border-top:${head ? '2px' : '0.67px'} solid ${hex(head ? t.colors.tableHead : t.colors.hairline)}"></div>`
        y += h
      })
      return out
    }
  }
}

function chromeHtml(t: Theme, c: Chrome, dark = false): string {
  const ch = dark ? { ...t.type.chrome, color: t.kinds.activity.chromeColor, kickerColor: t.kinds.activity.chromeColor } : t.type.chrome
  const ruleColor = dark ? t.kinds.activity.ruleColor : t.colors.rule
  const m = t.grid.margin
  const base = `position:absolute;font-size:${px(ch.size)};color:${hex(ch.color)};white-space:nowrap`
  let out = ''
  if (c.kicker || c.locator) {
    out += `<div style="${base};left:${px(m)};top:0;height:${px(t.chrome.headerH)};line-height:${px(t.chrome.headerH)};color:${hex(ch.kickerColor)}">${esc(c.kicker ?? '')}</div>`
    out += `<div style="${base};right:${px(m)};top:0;height:${px(t.chrome.headerH)};line-height:${px(t.chrome.headerH)}">${esc(c.locator ?? '')}</div>`
  }
  if (c.footer || c.page) {
    out += `<div style="position:absolute;left:${px(m)};right:${px(m)};top:${px(t.chrome.footerTop)};border-top:1px solid ${hex(ruleColor)}"></div>`
    out += `<div style="${base};left:${px(m)};top:${px(t.chrome.footerTop)};height:${px(t.chrome.footerH)};line-height:${px(t.chrome.footerH)}">${esc(c.footer ?? '')}</div>`
    if (c.page) out += `<div style="${base};right:${px(m)};top:${px(t.chrome.footerTop)};height:${px(t.chrome.footerH)};line-height:${px(t.chrome.footerH)}">${c.page}</div>`
  }
  return out
}

export function slideHtml(t: Theme, l: SlideLayout, opt: HtmlOptions = {}): string {
  const s = l.slide
  const bg = s.background ? `<img src="${esc(opt.imageUrl ? opt.imageUrl(s.background) : pathToFileURL(s.background).href)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:${s.backgroundFit ?? 'cover'}">` : ''
  const body = l.els.map(e => elHtml(t, e, opt)).join('')
  return `<section class="slide" data-id="${esc(s.id)}" style="position:relative;width:${t.page.w}px;height:${t.page.h}px;overflow:hidden;background:${hex(l.fill ?? t.colors.background)}">${bg}${chromeHtml(t, l.chrome, l.dark)}${body}</section>`
}

export function deckHtml(t: Theme, layouts: SlideLayout[], opt: HtmlOptions = {}): string {
  const debug = (l: SlideLayout) => !opt.debug ? '' : `<pre class="dbg">${esc(l.slide.id)}  chosen: ${l.chosen.name} @${l.chosen.bodySize.toFixed(1)}px  score ${l.chosen.score.toFixed(3)}\n${l.candidates.slice().sort((a, b) => a.score - b.score).slice(0, 6).map(c => `  ${c.fits ? ' ' : '✗'} ${c.name.padEnd(20)} ${c.score.toFixed(3)}  ${Object.entries(c.parts).filter(([, v]) => v).map(([k, v]) => `${k}=${v.toFixed(2)}`).join(' ')}`).join('\n')}${l.issues.length ? '\n  issues: ' + l.issues.map(i => `${i.rule} (${i.detail})`).join('; ') : ''}</pre>`
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${fontFaces(t, opt.webFonts)}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#ddd;font-family:${familyCss(t)};font-kerning:normal;font-variant-ligatures:common-ligatures}
section.slide{font-family:${familyCss(t)};margin:0 auto 24px}
.dbg{width:1280px;margin:-16px auto 28px;font:12px/1.4 ui-monospace,Menlo,monospace;color:#333;white-space:pre-wrap}
@page{size:${t.page.w}px ${t.page.h}px;margin:0}
@media print{body{background:none}section.slide{margin:0;page-break-after:always}.dbg{display:none}}
</style></head><body>
${layouts.map(l => slideHtml(t, l, opt) + debug(l)).join('\n')}
</body></html>`
}
