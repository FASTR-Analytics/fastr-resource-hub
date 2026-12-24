/**
 * Library: a module's slides as they look in a deck, and the same slides as
 * a PDF, in a chosen language and version (full or short).
 */
import { Router } from 'express'
import fs from 'fs'
import path from 'path'
import { buildSessionMarkdownWithSources, materializeExternalImages, getModuleSlideFiles, type Language } from '../services/deckBuilder.js'
import { renderMarkdown, getThemeCSSByName } from '../services/marpService.js'
import { getThemeSpec } from '../services/themeTokens.js'
import { getModuleFolder, getModuleName } from '../services/moduleRegistry.js'
import { generatePDF } from '../services/pdfGenerator.js'
import { OUTPUT_DIR } from '../services/storagePaths.js'
import { engineOn, enginePdf, previewSlides, DECK_BASE } from '../engine/export.js'

const router = Router()

const LANGS = new Set(['en', 'fr', 'pt'])

/** Request → validated module id, language and version, or null. */
function parse(req: any): { id: string; lang: Language; version: 'full' | 'condensed' } | null {
  const id = String(req.params.moduleId || '')
  if (!/^m[a-z0-9]+$/i.test(id) || !getModuleFolder(id)) return null
  const lang = (LANGS.has(String(req.query.language)) ? req.query.language : 'en') as Language
  const version = req.query.version === 'condensed' ? 'condensed' : 'full'
  return { id, lang, version }
}

/** The module as one session of a one-day deck, built like any deck session. */
async function moduleMarkdown(id: string, lang: Language, version: 'full' | 'condensed') {
  const theme = getThemeSpec('classic')
  const name = getModuleName(id, lang)
  // A short version only exists for some modules; fall back to the full one.
  const v = version === 'condensed' && getModuleSlideFiles(id, 'condensed', lang).length === 0 ? 'full' : version
  const session: any = { _id: 'library', session: name, module: id, version: v }
  const config: any = { workshop: { name, language: lang, theme: theme.id }, schedule: { days: 1, day1: [session] } }
  const built = await buildSessionMarkdownWithSources(session, config, 1, undefined, lang, new Map())
  return { theme, markdown: built?.markdown || '', version: v }
}

// GET /api/library/:moduleId/slides?language=fr&version=condensed
router.get('/:moduleId/slides', async (req, res) => {
  try {
    const p = parse(req)
    if (!p) return res.status(404).json({ error: 'Module not found' })
    const { theme, markdown, version } = await moduleMarkdown(p.id, p.lang, p.version)
    // The slide engine draws it when switched on (?engine=v2 or SLIDE_ENGINE=v2).
    if (engineOn(req.query.engine)) {
      const { frameCss, slides } = previewSlides(materializeExternalImages(markdown).markdown, '/api/export/engine-file')
      return res.json({ version, css: frameCss, slides: slides.map(s => s.body) })
    }
    const themeCss = getThemeCSSByName(theme.id)
    const frame = renderMarkdown(`---\nmarp: true\ntheme: ${theme.marpTheme}\npaginate: true\n---\n\n# Frame`).css
    const css = `${frame}\n${themeCss}\nhtml, body { margin: 0; padding: 0; overflow: hidden; background: white; }
.marpit { display: flex; justify-content: center; align-items: center; }
svg[data-marpit-svg] { display: block; width: 100%; height: 100%; }`
    const { html } = renderMarkdown(`---\nmarp: true\ntheme: ${theme.marpTheme}\npaginate: true\n---\n\n${markdown}`)
    const slides = (html.match(/<svg[^>]*data-marpit-svg[^>]*>[\s\S]*?<\/svg>/g) || [])
      .map(s => s.replace(/(&quot;)?(\.\.\/)+resources\//g, (_m, q) => `${q || ''}/resources/`))
    res.json({ version, css, slides })
  } catch (error: any) {
    console.error('Library slides failed:', error)
    res.status(500).json({ error: error.message })
  }
})

// POST /api/library/:moduleId/pdf?language=fr&version=full → { downloadUrl }
router.post('/:moduleId/pdf', async (req, res) => {
  try {
    const p = parse(req)
    if (!p) return res.status(404).json({ error: 'Module not found' })
    const { theme, markdown, version } = await moduleMarkdown(p.id, p.lang, p.version)
    const doc = materializeExternalImages(`---\nmarp: true\ntheme: ${theme.marpTheme}\npaginate: true\n---\n\n${markdown}`).markdown
    const name = getModuleName(p.id, p.lang).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || p.id
    const base = `${name}_${version === 'condensed' ? 'short' : 'full'}_${p.lang}`
    fs.mkdirSync(OUTPUT_DIR, { recursive: true })
    if (engineOn(req.query.engine)) {
      await enginePdf(materializeExternalImages(markdown).markdown, DECK_BASE(), path.join(OUTPUT_DIR, `${base}.pdf`), { idPrefix: p.id })
      return res.json({ downloadUrl: `/api/content/export/download/${base}.pdf` })
    }
    const mdPath = path.join(OUTPUT_DIR, `${base}.md`)
    fs.writeFileSync(mdPath, doc, 'utf-8')
    await generatePDF(mdPath, path.join(OUTPUT_DIR, `${base}.pdf`))
    res.json({ downloadUrl: `/api/content/export/download/${base}.pdf` })
  } catch (error: any) {
    console.error('Library PDF failed:', error)
    res.status(500).json({ error: error.message })
  }
})

export default router
