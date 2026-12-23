#!/usr/bin/env node
/**
 * Slide check: renders every core_content slide (EN/FR/PT) the way the Deck
 * Builder shows it (deck theme + web-app/server/services/deckBrand.css,
 * running head and footer, compact class from overflow_map.json) and lists
 * the slides with layout problems, so nobody has to look at each slide.
 *
 * Checks (id: what is listed)
 *   cut-off      content taller or wider than the slide
 *   overlap      two blocks drawn over each other, or content in the footer
 *   orphan       a line that holds only punctuation or one short word
 *                (title or text), e.g. a lone ":" or "?"
 *   long-title   a title on three lines or more
 *   small-text   text drawn under 16 px (body 24 px, tables 18.7 px)
 *   lopsided     two columns where one is under a third of the other's height
 *   narrow       a table using under 80% of the width it has
 *   pic-space    a picture covering under 60% of its space
 *   pic-shot     a screenshot drawn under 45% of its size
 *   pic-text     a diagram whose smallest text is drawn under 12 px
 *   pic-heading  a diagram heading that repeats the slide's words
 *   pic-panel    a diagram drawn on a white panel (shows as a box on the
 *                cream slide)
 *   markup       hand-set picture sizes, inline style, <style>, border-left
 *
 * Ashley's figures (GFF cycle, four pillars, steps chart, rapid-cycle figure,
 * what_is_fastr) are never changed, so their own drawing is not checked.
 *
 * Output: a summary in the terminal, and with --sheet a page of thumbnails of
 * the listed slides grouped by check: outputs/slide_check/index.html.
 *
 * Usage:
 *   node tools/check_slides.mjs [--only=a.md,b.md] [--lang=fr] [--checks=orphan,cut-off]
 *        [--sheet] [--json=out.json] [--nosize]
 *
 * Exit code 1 when anything is listed.
 */
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const REPO_ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const args = process.argv.slice(2)
const opt = (k, d) => { const a = args.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d }
const ONLY = opt('only') ? new Set(opt('only').split(',').filter(Boolean)) : null
const LANG = opt('lang')
const CHECKS = opt('checks') ? new Set(opt('checks').split(',')) : null
const SHEET = args.includes('--sheet')
const NOSIZE = args.includes('--nosize')
const MIN_FILL = 0.6, MIN_SHOT = 0.45, MIN_DIAGRAM_TEXT = 12, MIN_TEXT = 16

const themeText = fs.readFileSync(path.join(REPO_ROOT, 'fastr-theme.css'), 'utf8')
const brandText = fs.readFileSync(path.join(REPO_ROOT, 'web-app', 'server', 'services', 'deckBrand.css'), 'utf8')
const themeName = (themeText.match(/@theme\s+([\w-]+)/) || [])[1]
const overflowMap = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tools', 'overflow_map.json'), 'utf8'))

const LANGS = [
  { lang: 'en', dir: 'core_content' },
  { lang: 'fr', dir: 'core_content_fr' },
  { lang: 'pt', dir: 'core_content_pt' },
].filter(l => !LANG || l.lang === LANG)

const stripFrontmatter = (raw) => raw.replace(/^---[\s\S]*?---\s*/m, '').trim()
// Same transform as deckBuilder.applyCompactClass / measure_overflow.mjs.
function applyCompact(body) {
  const m = body.match(/^<!--\s*_class:\s*(.+?)\s*-->/m)
  if (m) {
    const classes = m[1].replace(/['"]/g, '').trim().split(/\s+/)
    if (!classes.includes('compact')) classes.push('compact')
    return body.replace(m[0], `<!-- _class: ${classes.join(' ')} -->`)
  }
  return `<!-- _class: compact -->\n\n${body}`
}
const SIZE_TOKEN = /(^|\s+)(?:w|h|width|height):\s*\d+(?:px|%)?(?=\s|$)/g
const stripSizes = (b) => b.replace(/!\[([^\]]*)\]/g, (m, alt) => '![' + alt.replace(SIZE_TOKEN, '').trim() + ']')
const CONTENT_PIC = /\/(diagrams(_fr|_pt)?|screenshots|default_outputs)\//

const requireWeb = createRequire(path.join(REPO_ROOT, 'web-app', 'package.json'))
const { Marp } = requireWeb('@marp-team/marp-core')
const marp = new Marp({ inlineSVG: true, html: true })
marp.themeSet.add(themeText + '\n' + brandText)
// The app's running head and footer (deckBuilder.sessionChrome), so content
// that runs into them is caught.
const CHROME = `<!-- header: '<span class="kick">Data quality assessment</span><span class="loc">Day 1/3 · Session 4</span>' -->\n<!-- footer: 'FASTR · Country · 1 January 2027' -->\n\n`
const wrap = (body) => `---\nmarp: true\ntheme: ${themeName}\npaginate: true\n---\n\n${CHROME}${body}`

// Ashley's figures: never restyled, so not judged.
const KEEP = /GFF-Rapid-Cycle|four_pillars|gff_cycle|steps_chart|rapid_cycle_analytics|what_is_fastr/i

// SVG facts, read once: smallest font, viewBox, top-line heading, white panel.
const svgInfo = new Map()
function svgStats(file) {
  if (svgInfo.has(file)) return svgInfo.get(file)
  let info = null
  try {
    const s = fs.readFileSync(file, 'utf8')
    const vb = s.match(/viewBox="[\d.\-]+[ ,]+[\d.\-]+[ ,]+([\d.]+)[ ,]+([\d.]+)"/)
    const vbW = vb ? Number(vb[1]) : 0, vbH = vb ? Number(vb[2]) : 0
    const sizes = [...s.matchAll(/font-size[=:]\s*"?([\d.]+)/g)].map(m => Number(m[1])).filter(n => n > 0)
    const head = [...s.matchAll(/<text\b[^>]*\by="([\d.]+)"[^>]*>([^<]*)<\/text>/g)]
      .filter(m => vbH && Number(m[1]) < vbH * 0.12).map(m => m[2]).join(' ')
    // A full-size rect filled white = a white panel behind the drawing.
    const panel = [...s.matchAll(/<rect\b([^>]*)\/?>/g)].some(m => {
      const a = m[1]
      const w = Number((a.match(/\bwidth="([\d.]+)"/) || [])[1])
      const h = Number((a.match(/\bheight="([\d.]+)"/) || [])[1])
      const fill = ((a.match(/\bfill="([^"]+)"/) || [])[1] || '').toLowerCase()
      return vbW && w >= vbW * 0.95 && h >= vbH * 0.95 && /^(#fff|#ffffff|white)$/.test(fill)
    })
    info = { vbW, minFont: sizes.length ? Math.min(...sizes) : 0, head, panel }
  } catch {}
  svgInfo.set(file, info)
  return info
}
const words = (t) => new Set((t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]{4,}/g) || []))
function repeats(head, slideText) {
  const h = words(head); if (h.size < 3) return 0
  const t = words(slideText); let n = 0
  for (const w of h) if (t.has(w)) n++
  return n / h.size
}

// ── Collect slide files ────────────────────────────────────────────────────
const files = []
for (const { lang, dir } of LANGS) {
  const root = path.join(REPO_ROOT, dir)
  for (const folder of fs.readdirSync(root)) {
    const fp = path.join(root, folder)
    if (!fs.statSync(fp).isDirectory()) continue
    for (const f of fs.readdirSync(fp)) {
      if (!f.endsWith('.md') || (ONLY && !ONLY.has(f))) continue
      const raw = stripFrontmatter(fs.readFileSync(path.join(fp, f), 'utf8'))
      if (!raw) continue
      let body = NOSIZE ? stripSizes(raw) : raw
      if ((overflowMap[lang]?.compact || []).includes(f)) body = applyCompact(body)
      const sections = (marp.render(wrap(body)).html.match(/<svg[^>]*data-marpit-svg/g) || []).length
      if (sections) files.push({ lang, folder, file: f, dir, raw, body, sections })
    }
  }
}

// ── Static checks on the markdown ─────────────────────────────────────────
const findings = []  // { lang, file, slide, check, detail }
const add = (f, slide, check, detail) => { if (!CHECKS || CHECKS.has(check)) findings.push({ lang: f.lang, file: f.file, folder: f.folder, slide, check, detail }) }
for (const f of files) {
  const md = f.raw.replace(/<!--[\s\S]*?-->/g, '')
  const sized = [...md.matchAll(/!\[([^\]]*)\]\(([^)\s]+)\)/g)].filter(m => CONTENT_PIC.test(m[2]) && !KEEP.test(m[2]) && SIZE_TOKEN.test(' ' + m[1]))
  SIZE_TOKEN.lastIndex = 0
  if (sized.length) add(f, 0, 'markup', `hand-set size on ${sized.map(m => path.basename(m[2])).join(', ')}`)
  if (/\sstyle="/.test(md)) add(f, 0, 'markup', 'inline style="…"')
  if (/<style\b/.test(md)) add(f, 0, 'markup', '<style> block')
  if (/border-left|border-inline-start/.test(md)) add(f, 0, 'markup', 'border-left')
}

// ── Render and measure ────────────────────────────────────────────────────
const puppeteer = (await import(pathToFileURL(requireWeb.resolve('puppeteer').replace('/lib/cjs/', '/lib/esm/')).href)).default
// GitHub's Ubuntu runners block Chrome's sandbox, so CI runs without it.
const browser = await puppeteer.launch(process.env.CI ? { args: ['--no-sandbox', '--disable-setuid-sandbox'] } : {})
const tmpDir = path.join(REPO_ROOT, '.measure_tmp', 'deck')
fs.mkdirSync(tmpDir, { recursive: true })
const sheetDir = path.join(REPO_ROOT, 'outputs', 'slide_check')
if (SHEET) { fs.rmSync(sheetDir, { recursive: true, force: true }); fs.mkdirSync(sheetDir, { recursive: true }) }

for (const { lang } of LANGS) {
  const group = files.filter(f => f.lang === lang)
  if (!group.length) continue
  const { html, css } = marp.render(wrap(group.map(f => f.body).join('\n\n---\n\n')))
  const tmpFile = path.join(tmpDir, `slides-${process.pid}-${lang}.html`)
  fs.writeFileSync(tmpFile, `<!doctype html><html><head><meta charset="utf-8"><style>${css}
body{margin:0} svg[data-marpit-svg]{display:block;width:1280px;height:720px}
section.measuring::after, section.measuring > header, section.measuring > footer{display:none!important}</style></head><body>${html}</body></html>`)
  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 720 })
  await page.goto(pathToFileURL(tmpFile).href, { waitUntil: 'networkidle0', timeout: 300000 })
  fs.rmSync(tmpFile, { force: true })
  await page.evaluate(() => document.fonts.ready)
  await new Promise(r => setTimeout(r, 300))

  const perSection = await page.$$eval('svg[data-marpit-svg] foreignObject > section', (secs, MIN_TEXT) => secs.map((sec) => {
    const r = {}
    const sr = sec.getBoundingClientRect()
    const cs = getComputedStyle(sec)
    const padB = parseFloat(cs.paddingBottom) || 0
    // Content overflow only: the running head and footer sit in the margins
    // and may extend past the edge by design, so hide them while measuring.
    // (the page number, section::after, too).
    sec.classList.add('measuring')
    r.overY = Math.round(sec.scrollHeight - sec.clientHeight)
    r.overX = Math.round(sec.scrollWidth - sec.clientWidth)
    sec.classList.remove('measuring')
    const isChrome = (el) => el.tagName === 'HEADER' || el.tagName === 'FOOTER'
    const blocks = [...sec.children].filter(el => !isChrome(el) && el.getBoundingClientRect().height > 0)
    // overlap between top-level blocks, and content running into the footer
    r.overlaps = []
    for (let i = 0; i < blocks.length; i++) for (let j = i + 1; j < blocks.length; j++) {
      const a = blocks[i].getBoundingClientRect(), b = blocks[j].getBoundingClientRect()
      const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left)
      const iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
      if (ix > 4 && iy > 4) r.overlaps.push(`${blocks[i].tagName.toLowerCase()} / ${blocks[j].tagName.toLowerCase()}`)
    }
    const footer = sec.querySelector(':scope > footer')
    if (footer && footer.getBoundingClientRect().height) {
      const ft = footer.getBoundingClientRect().top
      const low = Math.max(...blocks.map(b => b.getBoundingClientRect().bottom), 0)
      if (low > ft + 2) r.overlaps.push('content in the footer')
    }
    // lines of a block: group client rects by line
    const linesOf = (el) => {
      const range = document.createRange(); range.selectNodeContents(el)
      const rects = [...range.getClientRects()].filter(x => x.width > 0.5 && x.height > 4)
      const lines = []
      for (const x of rects) {
        const l = lines.find(l => Math.abs(l.top - x.top) < x.height * 0.5)
        if (l) { l.left = Math.min(l.left, x.left); l.right = Math.max(l.right, x.right) } else lines.push({ top: x.top, left: x.left, right: x.right })
      }
      return lines.sort((a, b) => a.top - b.top)
    }
    const h2 = sec.querySelector(':scope > h1, :scope > h2')
    r.titleLines = h2 ? linesOf(h2).length : 0
    r.orphans = []
    for (const el of sec.querySelectorAll('h1, h2, h3, p, li, td, th')) {
      if (el.closest('header, footer') || el.querySelector('img, p, li')) continue
      const txt = el.textContent.trim()
      if (txt.length < 12) continue
      const lines = linesOf(el)
      if (lines.length < 2) continue
      const last = lines[lines.length - 1]
      const fs_ = parseFloat(getComputedStyle(el).fontSize)
      const lastText = txt.split(/\s+/).slice(-1)[0]
      if (/^[:;?!»)–—.,]+$/.test(lastText) && last.right - last.left < fs_ * 1.2) r.orphans.push(`lone "${lastText}" in "${txt.slice(0, 50)}…"`)
      else if (/^H[123]$/.test(el.tagName) && last.right - last.left < fs_ * 3) r.orphans.push(`title ends with one short word: "${txt.slice(-30)}"`)
    }
    // smallest text drawn (content only)
    let minFs = 99, minTxt = ''
    const walker = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const n = walker.currentNode, p = n.parentElement
      if (!n.textContent.trim() || !p || p.closest('header, footer') || !p.getClientRects().length) continue
      const v = parseFloat(getComputedStyle(p).fontSize)
      if (v < minFs) { minFs = v; minTxt = n.textContent.trim().slice(0, 40) }
    }
    r.minFont = minFs < 99 ? { px: Math.round(minFs * 10) / 10, text: minTxt } : null
    // lopsided columns
    r.lopsided = null
    for (const grid of sec.querySelectorAll('.columns, .columns-text-left, .columns-image-right, .output-layout')) {
      const cols = [...grid.children].filter(c => c.tagName === 'DIV')
      if (cols.length !== 2 || cols.some(c => c.querySelector('img'))) continue
      const hs = cols.map(c => { const k = [...c.children]; if (!k.length) return 0; return k[k.length - 1].getBoundingClientRect().bottom - k[0].getBoundingClientRect().top })
      const [lo, hi] = [Math.min(...hs), Math.max(...hs)]
      if (hi > 200 && lo < hi / 3) r.lopsided = `columns ${Math.round(hs[0])} px and ${Math.round(hs[1])} px tall`
    }
    // tables that don't use the width they have
    r.narrow = []
    for (const t of sec.querySelectorAll('table')) {
      const row = t.querySelector('tr'), tw = row ? row.getBoundingClientRect().width : t.getBoundingClientRect().width, pw = t.parentElement.getBoundingClientRect().width
      if (pw > 0 && tw < 0.8 * pw) r.narrow.push(`table ${Math.round(tw)} px wide in ${Math.round(pw)} px`)
    }
    // pictures
    r.pics = []
    for (const img of sec.querySelectorAll('img')) {
      const src = img.getAttribute('src') || ''
      if (/\/icons\/|\/logos?\//.test(src) || !img.naturalWidth) continue
      const ir = img.getBoundingClientRect()
      if (ir.width < 2 || ir.height < 2) continue
      let dw = ir.width, dh = ir.height
      if (getComputedStyle(img).objectFit === 'contain') {
        const k = Math.min(ir.width / img.naturalWidth, ir.height / img.naturalHeight)
        dw = img.naturalWidth * k; dh = img.naturalHeight * k
      }
      const col = img.closest('.columns > div, .columns-text-left > div, .columns-image-right > div, .columns-3 > div, .output-layout > div')
      let space
      if (col) {
        const cr = col.getBoundingClientRect()
        space = { w: cr.width, h: Math.max(cr.height, sr.bottom - padB - cr.top) }
        let other = 0
        for (const ch of col.children) if (!ch.contains(img)) other += ch.getBoundingClientRect().height
        space.h = Math.max(dh, space.h - other)
      } else {
        const hr = img.parentElement.getBoundingClientRect()
        space = { w: Math.max(hr.width, sr.width - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0)), h: Math.max(hr.height, sr.bottom - padB - hr.top) }
      }
      r.pics.push({ src, natW: img.naturalWidth, dw, dh, fill: Math.min(1, (dw * dh) / Math.max(1, space.w * space.h)) })
    }
    return r
  }), MIN_TEXT)

  // attribute sections to files
  const shotTargets = []
  let idx = 0
  for (const f of group) {
    for (let k = 0; k < f.sections; k++, idx++) {
      const r = perSection[idx]
      if (!r) continue
      const before = findings.length
      if (r.overY > 8 || r.overX > 8) add(f, k, 'cut-off', `${r.overY > 8 ? `${r.overY} px too tall` : ''}${r.overX > 8 ? ` ${r.overX} px too wide` : ''}`.trim())
      for (const o of r.overlaps) add(f, k, 'overlap', o)
      for (const o of r.orphans) add(f, k, 'orphan', o)
      if (r.titleLines >= 3) add(f, k, 'long-title', `title on ${r.titleLines} lines`)
      if (r.minFont && r.minFont.px < MIN_TEXT) add(f, k, 'small-text', `${r.minFont.px} px: "${r.minFont.text}"`)
      if (r.lopsided) add(f, k, 'lopsided', r.lopsided)
      for (const o of r.narrow) add(f, k, 'narrow', o)
      const slideText = f.raw.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ')
      for (const p of r.pics) {
        const abs = p.src.startsWith('file:') ? decodeURIComponent(new URL(p.src).pathname) : path.resolve(REPO_ROOT, f.dir, f.folder, p.src)
        const name = path.basename(abs)
        if (p.fill < MIN_FILL) add(f, k, 'pic-space', `${name} covers ${Math.round(p.fill * 100)}% of its space`)
        if (/\/screenshots\//.test(abs) && p.dw / p.natW < MIN_SHOT) add(f, k, 'pic-shot', `${name} drawn at ${Math.round(100 * p.dw / p.natW)}% of its size`)
        if (abs.endsWith('.svg') && !KEEP.test(abs)) {
          const s = svgStats(abs)
          if (s && s.minFont && s.vbW) { const px = s.minFont * p.dw / s.vbW; if (px < MIN_DIAGRAM_TEXT) add(f, k, 'pic-text', `${name}: smallest text ${px.toFixed(1)} px`) }
          if (s && s.head && repeats(s.head, slideText) >= 0.5) add(f, k, 'pic-heading', `${name}: "${s.head.slice(0, 70)}"`)
          if (s && s.panel) add(f, k, 'pic-panel', `${name} has a white panel`)
        }
      }
      if (SHEET && findings.length > before) shotTargets.push({ idx, f, k })
    }
  }

  // thumbnails of listed slides
  if (SHEET) {
    const svgs = await page.$$('svg[data-marpit-svg]')
    for (const t of shotTargets) {
      const out = path.join(sheetDir, `${lang}_${t.f.file.replace(/\.md$/, '')}_${t.k}.png`)
      await svgs[t.idx].screenshot({ path: out })
      t.f[`shot${t.k}`] = path.basename(out)
    }
  }
  await page.close()
}
await browser.close()

// ── Report ────────────────────────────────────────────────────────────────
const ORDER = ['cut-off', 'overlap', 'orphan', 'long-title', 'small-text', 'lopsided', 'narrow', 'pic-space', 'pic-shot', 'pic-text', 'pic-heading', 'pic-panel', 'markup']
const LABEL = {
  'cut-off': 'Cut off', overlap: 'Overlapping', orphan: 'Lone word or punctuation on a line', 'long-title': 'Title on three lines',
  'small-text': 'Text under 16 px', lopsided: 'Lopsided columns', narrow: 'Table not using the width', 'pic-space': 'Picture small in its space',
  'pic-shot': 'Screenshot shrunk too much', 'pic-text': 'Diagram text too small', 'pic-heading': 'Diagram heading repeats the slide',
  'pic-panel': 'Diagram on a white panel', markup: 'Hand-set sizes or custom styling',
}
const slidesListed = new Set(findings.map(x => `${x.lang}/${x.file}/${x.slide}`))
console.log(`checked ${files.reduce((a, f) => a + f.sections, 0)} slides in ${files.length} files · ${slidesListed.size} slides listed`)
for (const c of ORDER) {
  const rows = findings.filter(x => x.check === c)
  if (!rows.length) continue
  const per = { en: 0, fr: 0, pt: 0 }; for (const x of rows) per[x.lang]++
  console.log(`\n${LABEL[c]} (${c}): ${rows.length}  [en ${per.en} · fr ${per.fr} · pt ${per.pt}]`)
  for (const x of rows.slice(0, 400)) console.log(`  ${x.lang}  ${x.file}${x.slide ? ` #${x.slide + 1}` : ''}  ${x.detail}`)
}
if (opt('json')) fs.writeFileSync(path.resolve(opt('json')), JSON.stringify(findings, null, 2) + '\n')

if (SHEET) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const fileShot = new Map(files.flatMap(f => Object.keys(f).filter(k => k.startsWith('shot')).map(k => [`${f.lang}/${f.file}/${k.slice(4)}`, f[k]])))
  let body = `<h1>Slide check</h1><p>${slidesListed.size} slides listed · ${new Date().toLocaleString()}</p>`
  for (const c of ORDER) {
    const rows = findings.filter(x => x.check === c && fileShot.has(`${x.lang}/${x.file}/${x.slide}`))
    if (!rows.length) continue
    body += `<h2>${LABEL[c]} · ${rows.length}</h2><div class="g">`
    for (const x of rows) body += `<figure><img loading="lazy" src="${fileShot.get(`${x.lang}/${x.file}/${x.slide}`)}"><figcaption><b>${x.lang} · ${esc(x.file)}</b><br>${esc(x.detail)}</figcaption></figure>`
    body += '</div>'
  }
  fs.writeFileSync(path.join(sheetDir, 'index.html'), `<!doctype html><meta charset="utf-8"><title>Slide check</title><style>
body{font:14px/1.4 Poppins,Arial,sans-serif;margin:24px;color:#1F2A2E}h2{margin:32px 0 8px;color:#00413C}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:16px}
figure{margin:0}img{width:100%;border:1px solid #D5DDDC}figcaption{font-size:12px;margin-top:4px}</style>${body}`)
  console.log(`\nthumbnails: ${path.join(sheetDir, 'index.html')}`)
}
process.exit(findings.length ? 1 : 0)
