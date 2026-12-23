#!/usr/bin/env node
/**
 * Picture check: finds slides where a picture is drawn small.
 *
 * Renders every core_content slide (EN/FR/PT) the way the Deck Builder preview
 * does (deck theme + web-app/server/services/deckBrand.css, compact class from
 * overflow_map.json) and measures each picture that is not an icon:
 *
 *   fill     share of the picture's space that the drawn picture covers. The
 *            space is its column (two-column layouts) or the body space left
 *            under the text (a picture on its own line).
 *   shot     screenshots (resources/screenshots/): drawn width / file width.
 *   text     diagrams (.svg): smallest font-size in the file x drawn scale,
 *            i.e. the smallest text as drawn on the 1280x720 slide.
 *
 * A picture is listed when fill < --fill (default 0.6), a screenshot is drawn
 * at less than --shot (default 0.45) of its size, or a diagram's smallest text
 * is under --text px (default 12; body text is 24 px).
 *
 * Usage:
 *   node tools/check_pictures.mjs [--only=a.md,b.md] [--lang=fr] [--json=out.json]
 *        [--fill=0.6] [--shot=0.45] [--text=12] [--theme=fastr-theme.css]
 *
 * Exit code 1 when anything is listed, so it can run in CI.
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
const MIN_FILL = Number(opt('fill', '0.6'))
const MIN_SHOT = Number(opt('shot', '0.45'))
const MIN_TEXT = Number(opt('text', '12'))
const themeFile = opt('theme', 'fastr-theme.css')
// --nosize: preview what the slides look like without hand-set w:/h: sizes.
const NOSIZE = args.includes('--nosize')
const stripSizes = (b) => b.replace(/!\[([^\]]*)\]/g, (m, alt) => '![' + alt.replace(/(^|\s+)(?:w|h|width|height):\s*\d+(?:px|%)?(?=\s|$)/g, '').trim() + ']')

const themeText = fs.readFileSync(path.join(REPO_ROOT, themeFile), 'utf8')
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

const requireWeb = createRequire(path.join(REPO_ROOT, 'web-app', 'package.json'))
const { Marp } = requireWeb('@marp-team/marp-core')
const marp = new Marp({ inlineSVG: true, html: true })
marp.themeSet.add(themeText + '\n' + brandText)
const wrap = (body) => `---\nmarp: true\ntheme: ${themeName}\npaginate: true\n---\n\n${body}`

// Smallest font-size and viewBox width of each SVG, read once.
const svgInfo = new Map()
function svgStats(file) {
  if (svgInfo.has(file)) return svgInfo.get(file)
  let info = null
  try {
    const s = fs.readFileSync(file, 'utf8')
    const vb = s.match(/viewBox="[\d.\-]+[ ,]+[\d.\-]+[ ,]+([\d.]+)[ ,]+([\d.]+)"/)
    const sizes = [...s.matchAll(/font-size[=:]\s*"?([\d.]+)/g)].map(m => Number(m[1])).filter(n => n > 0)
    // Heading: the text lines in the top 12% of the drawing.
    const vbH = vb ? Number(vb[2]) : 0
    const head = [...s.matchAll(/<text\b[^>]*\by="([\d.]+)"[^>]*>([^<]*)<\/text>/g)]
      .filter(m => vbH && Number(m[1]) < vbH * 0.12).map(m => m[2]).join(' ')
    if (vb && sizes.length) info = { vbW: Number(vb[1]), minFont: Math.min(...sizes), head }
  } catch {}
  svgInfo.set(file, info)
  return info
}

// Ashley's OG figures are never changed, so they are not listed.
const KEEP = /GFF-Rapid-Cycle|four_pillars|gff_cycle|steps_chart|rapid_cycle_analytics|what_is_fastr/i
const words = (t) => new Set((t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]{4,}/g) || []))
// Share of the diagram heading's words that the slide already says.
function repeats(head, slideText) {
  const h = words(head); if (h.size < 3) return 0
  const t = words(slideText); let n = 0
  for (const w of h) if (t.has(w)) n++
  return n / h.size
}

const files = []
for (const { lang, dir } of LANGS) {
  const root = path.join(REPO_ROOT, dir)
  for (const folder of fs.readdirSync(root)) {
    const fp = path.join(root, folder)
    if (!fs.statSync(fp).isDirectory()) continue
    for (const f of fs.readdirSync(fp)) {
      if (!f.endsWith('.md') || (ONLY && !ONLY.has(f))) continue
      let body = stripFrontmatter(fs.readFileSync(path.join(fp, f), 'utf8'))
      if (!/!\[[^\]]*\]\(|<img\b/.test(body)) continue
      if (NOSIZE) body = stripSizes(body)
      if ((overflowMap[lang]?.compact || []).includes(f)) body = applyCompact(body)
      const sections = (marp.render(wrap(body)).html.match(/<svg[^>]*data-marpit-svg/g) || []).length
      if (sections) files.push({ lang, folder, file: f, dir, body, sections })
    }
  }
}

const puppeteer = (await import(pathToFileURL(requireWeb.resolve('puppeteer').replace('/lib/cjs/', '/lib/esm/')).href)).default
const browser = await puppeteer.launch()
const tmpDir = path.join(REPO_ROOT, '.measure_tmp', 'deck')
fs.mkdirSync(tmpDir, { recursive: true })

// Render one language at a time so relative paths stay the same depth.
const findings = []
for (const { lang } of LANGS) {
  const group = files.filter(f => f.lang === lang)
  if (!group.length) continue
  const { html, css } = marp.render(wrap(group.map(f => f.body).join('\n\n---\n\n')))
  const tmpFile = path.join(tmpDir, `pictures-${process.pid}-${lang}.html`)
  fs.writeFileSync(tmpFile, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${html}</body></html>`)
  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 720 })
  await page.goto(pathToFileURL(tmpFile).href, { waitUntil: 'networkidle0', timeout: 180000 })
  fs.rmSync(tmpFile, { force: true })
  await page.evaluate(() => document.fonts.ready)
  await new Promise(r => setTimeout(r, 200))
  const perSection = await page.$$eval('svg[data-marpit-svg] foreignObject > section', (secs) => secs.map((sec) => {
    const out = []
    const sr = sec.getBoundingClientRect()
    const cs = getComputedStyle(sec)
    const pb = parseFloat(cs.paddingBottom) || 0
    for (const img of sec.querySelectorAll('img')) {
      const src = img.getAttribute('src') || ''
      if (/\/icons\/|\/logos?\//.test(src) || !img.naturalWidth) continue
      const r = img.getBoundingClientRect()
      if (r.width < 2 || r.height < 2) continue
      // Drawn picture inside the element box (object-fit: contain keeps shape).
      const fit = getComputedStyle(img).objectFit
      let dw = r.width, dh = r.height
      if (fit === 'contain') {
        const k = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight)
        dw = img.naturalWidth * k; dh = img.naturalHeight * k
      }
      // Its space: the column it sits in, or the body space down to the
      // bottom padding of the slide for a picture on its own line.
      const col = img.closest('.columns > div, .columns-text-left > div, .columns-image-right > div, .columns-3 > div, .output-layout > div')
      let space
      if (col) {
        const cr = col.getBoundingClientRect()
        space = { w: cr.width, h: Math.max(cr.height, sr.bottom - pb - cr.top) }
      } else {
        const host = img.parentElement
        const hr = host.getBoundingClientRect()
        space = { w: Math.max(hr.width, sr.width - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0)), h: Math.max(hr.height, sr.bottom - pb - hr.top) }
      }
      // Only what is left to the picture: subtract siblings stacked in the column.
      if (col) {
        let other = 0
        for (const ch of col.children) if (!ch.contains(img)) other += ch.getBoundingClientRect().height
        space.h = Math.max(dh, space.h - other)
      }
      const fill = Math.min(1, (dw * dh) / Math.max(1, space.w * space.h))
      out.push({ src, natW: img.naturalWidth, dw: Math.round(dw), dh: Math.round(dh), sw: Math.round(space.w), sh: Math.round(space.h), fill, sized: /width|height/.test(img.getAttribute('style') || '') })
    }
    return out
  }))
  await page.close()
  let idx = 0
  for (const f of group) {
    const pics = perSection.slice(idx, idx + f.sections).flat()
    idx += f.sections
    for (const p of pics) {
      const reasons = []
      const abs = p.src.startsWith('file:') ? decodeURIComponent(new URL(p.src).pathname) : path.resolve(REPO_ROOT, f.dir, f.folder, p.src)
      if (p.fill < MIN_FILL) reasons.push(`fills ${Math.round(p.fill * 100)}% of its space`)
      if (/\/screenshots\//.test(abs) && p.dw / p.natW < MIN_SHOT) reasons.push(`screenshot at ${Math.round(100 * p.dw / p.natW)}% of its size`)
      if (abs.endsWith('.svg')) {
        const s = svgStats(abs)
        if (s) { const px = s.minFont * p.dw / s.vbW; if (px < MIN_TEXT) reasons.push(`smallest text ${px.toFixed(1)} px`) }
        if (s && s.head && !KEEP.test(abs)) {
          const slideText = f.body.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ')
          const r = repeats(s.head, slideText)
          if (r >= 0.5) reasons.push(`heading repeats the slide: "${s.head.slice(0, 60)}"`)
        }
      }
      if (reasons.length) findings.push({ lang: f.lang, file: f.file, picture: path.relative(REPO_ROOT, abs), drawn: `${p.dw}x${p.dh}`, space: `${p.sw}x${p.sh}`, handSized: p.sized, reasons })
    }
  }
}
await browser.close()

const jsonOut = opt('json')
if (jsonOut) fs.writeFileSync(path.resolve(jsonOut), JSON.stringify(findings, null, 2) + '\n')
console.log(`checked ${files.length} slide files with pictures · ${findings.length} pictures listed`)
for (const f of findings) console.log(`  ${f.lang}  ${f.file}  ${path.basename(f.picture)}  drawn ${f.drawn} in ${f.space}${f.handSized ? ' (w:/h: set)' : ''}: ${f.reasons.join('; ')}`)
process.exit(findings.length ? 1 : 0)
