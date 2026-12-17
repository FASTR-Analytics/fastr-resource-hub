import { Router } from 'express'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import yaml from 'js-yaml'
import {
  getAllWorkshops,
  getWorkshop,
  createWorkshop,
  updateWorkshop,
  getWorkshopMeta,
  deleteWorkshop,
  setWorkshopLocked,
  isWorkshopLocked,
  getCustomSlides,
  saveCustomSlide,
  deleteCustomSlide,
  getImportedSlides,
  cloneWorkshop,
  WorkshopConfig
} from '../db/database.js'
import { resolveLibrarySlideContent, hashLibrarySource, type Language } from '../services/deckBuilder.js'
import { checkExpectedUpdatedAt, sqliteTimestampToIso } from '../services/workshopConcurrency.js'
import { matchCountry, getCountries } from '../services/countries.js'
import { listTemplates, getTemplate, blankTemplate, instantiateTemplate, slugId, type TemplateLanguage } from '../services/deckTemplates.js'

// ─────────────────────────────────────────────────────────────────────────────
// Version / conflict contract
//
// The workshop config JSON is returned by GET and echoed back verbatim by PUT,
// so the version stamp travels in headers rather than the body (a body field
// would end up persisted inside the config blob):
//
//   GET  /:id      → body: config          header: X-Workshop-Updated-At (ISO)
//   PUT  /:id      ← header: X-Workshop-Expected-Updated-At (ISO, optional)
//                  → 200 { success, updatedAt } + X-Workshop-Updated-At
//                  → 409 { error, updatedAt } when the row changed since the
//                    client last read it (no write happens)
//   PATCH /:id/lock → { success, locked, updatedAt } + X-Workshop-Updated-At
//
// Clients that omit the expected header (legacy) are not conflict-checked.
// ─────────────────────────────────────────────────────────────────────────────
export const UPDATED_AT_HEADER = 'X-Workshop-Updated-At'
export const EXPECTED_UPDATED_AT_HEADER = 'X-Workshop-Expected-Updated-At'
const CONFLICT_MESSAGE = 'This workshop was changed elsewhere. Reload to see the latest version.'

const router = Router()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
// In dev: __dirname is web-app/server/routes, go up 3 levels
// In prod: __dirname is web-app/dist/server/routes, go up 4 levels
const REPO_ROOT = process.env.NODE_ENV === 'production'
  ? path.resolve(__dirname, '../../../..')
  : path.resolve(__dirname, '../../..')
const WORKSHOPS_PATH = path.join(REPO_ROOT, 'workshops')

// ─────────────────────────────────────────────────────────────────────────────
// Import from file system
// ─────────────────────────────────────────────────────────────────────────────

// POST /api/workshops/import - Import workshops from file system
router.post('/import', async (_req, res) => {
  try {
    if (!fs.existsSync(WORKSHOPS_PATH)) {
      return res.status(404).json({ error: 'Workshops folder not found' })
    }

    const imported: string[] = []
    const skipped: string[] = []

    const folders = fs.readdirSync(WORKSHOPS_PATH)
    for (const folder of folders) {
      const workshopPath = path.join(WORKSHOPS_PATH, folder)
      const yamlPath = path.join(workshopPath, 'workshop.yaml')

      if (!fs.statSync(workshopPath).isDirectory()) continue
      if (!fs.existsSync(yamlPath)) continue

      // Check if already exists
      const existing = await getWorkshop(folder)
      if (existing) {
        skipped.push(folder)
        continue
      }

      // Read and parse YAML
      const yamlContent = fs.readFileSync(yamlPath, 'utf-8')
      const config = yaml.load(yamlContent) as WorkshopConfig

      // Import into database
      await createWorkshop(folder, config)
      imported.push(folder)
    }

    res.json({
      success: true,
      imported,
      skipped,
      message: `Imported ${imported.length} workshop(s), skipped ${skipped.length} existing`
    })
  } catch (error: any) {
    console.error('Error importing workshops:', error)
    res.status(500).json({ error: error.message })
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// Workshop CRUD
// ─────────────────────────────────────────────────────────────────────────────

// GET /api/workshops - List all workshops
router.get('/', async (_req, res) => {
  try {
    const workshops = await getAllWorkshops()
    // Decks saved before country codes existed get one from their country
    // name, so "Benin" and "Bénin" list as the same country.
    res.json(workshops.map(w => ({
      ...w,
      countryCode: w.countryCode || matchCountry(w.country)?.iso3 || null,
      updatedAt: sqliteTimestampToIso(w.updatedAt),
    })))
  } catch (error: any) {
    console.error('Error listing workshops:', error)
    res.status(500).json({ error: error.message })
  }
})

// GET /api/workshops/:id - Get workshop config
// GET /api/workshops/countries - ISO 3166 countries with EN/FR/PT names
router.get('/countries', (_req, res) => {
  res.json(getCountries().map(({ iso3, en, fr, pt }) => ({ iso3, en, fr, pt })))
})

// GET /api/workshops/templates - deck templates, one entry per template and language
router.get('/templates', (_req, res) => {
  res.json(listTemplates().map(t => ({
    id: t.id,
    language: t.language,
    name: t.name,
    draft: !!t.draft,
    days: t.config?.schedule?.days || 1,
  })))
})

// POST /api/workshops/from-template - create a deck from a template.
// Body: { templateId, language, name, countryCode?, location?, start_date?, end_date?, days? }
// templateId "blank" gives empty days (days = how many).
// The id is made from the name, with -2, -3… added when taken.
router.post('/from-template', async (req, res) => {
  try {
    const { templateId, language, name, countryCode, location, start_date, end_date, days } = req.body || {}
    if (!templateId || !language || !name || !String(name).trim()) {
      return res.status(400).json({ error: 'Missing templateId, language or name' })
    }
    if (!['en', 'fr', 'pt'].includes(language)) {
      return res.status(400).json({ error: 'language must be en, fr or pt' })
    }
    const template = templateId === 'blank'
      ? blankTemplate(language as TemplateLanguage, Number(days) || 1)
      : getTemplate(String(templateId), language as TemplateLanguage)
    if (!template) {
      return res.status(404).json({ error: `No template "${templateId}" in ${language}` })
    }
    const config = instantiateTemplate(template, { name: String(name).trim(), countryCode, location, start_date, end_date })
    const base = slugId(config.workshop.name)
    let id = base
    for (let n = 2; await getWorkshop(id); n++) id = `${base}-${n}`
    await createWorkshop(id, config)
    res.status(201).json({ success: true, id, config })
  } catch (error: any) {
    console.error('Error creating workshop from template:', error)
    res.status(500).json({ error: error.message })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const config = await getWorkshop(req.params.id)
    if (!config) {
      return res.status(404).json({ error: 'Workshop not found' })
    }
    const meta = await getWorkshopMeta(req.params.id)
    const updatedAt = sqliteTimestampToIso(meta?.updatedAtRaw)
    if (updatedAt) res.set(UPDATED_AT_HEADER, updatedAt)
    res.json(config)
  } catch (error: any) {
    console.error('Error getting workshop:', error)
    res.status(500).json({ error: error.message })
  }
})

// POST /api/workshops - Create new workshop
router.post('/', async (req, res) => {
  try {
    const { id, config } = req.body as { id: string; config: WorkshopConfig }

    if (!id || !config) {
      return res.status(400).json({ error: 'Missing id or config' })
    }

    // Check if workshop already exists
    const existing = await getWorkshop(id)
    if (existing) {
      return res.status(409).json({ error: 'Workshop already exists' })
    }

    await createWorkshop(id, config)
    res.status(201).json({ success: true, id })
  } catch (error: any) {
    console.error('Error creating workshop:', error)
    res.status(500).json({ error: error.message })
  }
})

// POST /api/workshops/:id/clone - Fork a workshop (deck builder UI's
// "Clone…" button). Body: { newId, name?, country?, location?, date? }.
// Copies the config and any custom_slides; sets newId workshop to unlocked.
router.post('/:id/clone', async (req, res) => {
  try {
    const srcId = req.params.id
    const { newId, name, country, location, date } = req.body as {
      newId: string; name?: string; country?: string; location?: string; date?: string
    }
    if (!newId) {
      return res.status(400).json({ error: 'Missing newId' })
    }
    if (newId === srcId) {
      return res.status(400).json({ error: 'newId must differ from source id' })
    }
    if (await getWorkshop(newId)) {
      return res.status(409).json({ error: `Workshop "${newId}" already exists` })
    }
    const cloned = await cloneWorkshop(srcId, newId, { name, country, location, date })
    if (!cloned) {
      return res.status(404).json({ error: 'Source workshop not found' })
    }
    res.status(201).json({ success: true, id: newId, config: cloned })
  } catch (error: any) {
    console.error('Error cloning workshop:', error)
    res.status(500).json({ error: error.message })
  }
})

// PUT /api/workshops/:id - Update workshop config
router.put('/:id', async (req, res) => {
  try {
    const config = req.body as WorkshopConfig

    // Check if workshop exists
    const existing = await getWorkshop(req.params.id)
    if (!existing) {
      return res.status(404).json({ error: 'Workshop not found' })
    }

    if (await isWorkshopLocked(req.params.id)) {
      return res.status(403).json({ error: 'Workshop is locked. Unlock it to make changes.' })
    }

    // Optimistic concurrency: refuse to overwrite a version the client has not seen.
    const expectedUpdatedAt = req.get(EXPECTED_UPDATED_AT_HEADER) || undefined
    const meta = await getWorkshopMeta(req.params.id)
    const check = checkExpectedUpdatedAt(meta?.updatedAtRaw, expectedUpdatedAt)
    if (check.conflict) {
      return res.status(409).json({ error: CONFLICT_MESSAGE, updatedAt: check.updatedAt })
    }

    // Compare-and-set on the raw stored stamp closes the read/write race window.
    const result = await updateWorkshop(
      req.params.id,
      config,
      expectedUpdatedAt ? meta?.updatedAtRaw ?? null : undefined
    )
    if (!result.updated) {
      return res.status(409).json({ error: CONFLICT_MESSAGE, updatedAt: sqliteTimestampToIso(result.updatedAtRaw) })
    }

    const updatedAt = sqliteTimestampToIso(result.updatedAtRaw)
    if (updatedAt) res.set(UPDATED_AT_HEADER, updatedAt)
    res.json({ success: true, updatedAt })
  } catch (error: any) {
    console.error('Error updating workshop:', error)
    res.status(500).json({ error: error.message })
  }
})

// DELETE /api/workshops/:id - Delete workshop
router.delete('/:id', async (req, res) => {
  try {
    const existing = await getWorkshop(req.params.id)
    if (!existing) {
      return res.status(404).json({ error: 'Workshop not found' })
    }

    const deleted = await deleteWorkshop(req.params.id)
    if (!deleted) {
      return res.status(403).json({ error: 'Workshop is locked and cannot be deleted' })
    }
    res.json({ success: true })
  } catch (error: any) {
    console.error('Error deleting workshop:', error)
    res.status(500).json({ error: error.message })
  }
})

// PATCH /api/workshops/:id/lock - Lock or unlock workshop
router.patch('/:id/lock', async (req, res) => {
  try {
    const { locked } = req.body
    const existing = await getWorkshop(req.params.id)
    if (!existing) {
      return res.status(404).json({ error: 'Workshop not found' })
    }

    await setWorkshopLocked(req.params.id, !!locked)
    // Locking bumps updated_at; return the new stamp so the client that did it
    // does not see its own next save rejected as a conflict.
    const meta = await getWorkshopMeta(req.params.id)
    const updatedAt = sqliteTimestampToIso(meta?.updatedAtRaw)
    if (updatedAt) res.set(UPDATED_AT_HEADER, updatedAt)
    res.json({ success: true, locked: !!locked, updatedAt })
  } catch (error: any) {
    console.error('Error updating workshop lock:', error)
    res.status(500).json({ error: error.message })
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// Custom Slides
// ─────────────────────────────────────────────────────────────────────────────

// GET /api/workshops/:id/custom-slides - List custom slides
router.get('/:id/custom-slides', async (req, res) => {
  try {
    const slides = await getCustomSlides(req.params.id)
    res.json(slides)
  } catch (error: any) {
    console.error('Error getting custom slides:', error)
    res.status(500).json({ error: error.message })
  }
})

// POST /api/workshops/:id/custom-slides - Save custom slide
// Optional sourceRef captures which library slide a fork came from so stale-fork
// detection can later compare against the current library source. The language
// is taken from the workshop config (not the request) so capture and compare
// always hash the same-language source.
router.post('/:id/custom-slides', async (req, res) => {
  try {
    const { filename, content, sourceRef } = req.body

    if (!filename || !content) {
      return res.status(400).json({ error: 'Missing filename or content' })
    }

    let sourceHash: string | null = null
    if (sourceRef) {
      const config = await getWorkshop(req.params.id)
      const configLang = (config?.workshop as any)?.language
      const lang: Language = (configLang === 'fr' || configLang === 'pt') ? configLang : 'en'
      sourceHash = await hashLibrarySource(sourceRef, lang)
    }

    await saveCustomSlide(req.params.id, filename, content, sourceRef ?? null, sourceHash)
    res.json({ success: true })
  } catch (error: any) {
    console.error('Error saving custom slide:', error)
    res.status(500).json({ error: error.message })
  }
})

// DELETE /api/workshops/:id/custom-slides/:filename - Delete custom slide
router.delete('/:id/custom-slides/:filename', async (req, res) => {
  try {
    await deleteCustomSlide(req.params.id, req.params.filename)
    res.json({ success: true })
  } catch (error: any) {
    console.error('Error deleting custom slide:', error)
    res.status(500).json({ error: error.message })
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// Slide content (read-only) — resolves a session.slides[] ref to its raw
// markdown source. Used by EditSessionModal to pre-populate the editor when
// forking a library slide.
// ─────────────────────────────────────────────────────────────────────────────

// GET /api/workshops/:id/slide-content?ref=...&language=en|fr|pt
router.get('/:id/slide-content', async (req, res) => {
  try {
    const ref = String(req.query.ref || '')
    if (!ref) return res.status(400).json({ error: 'Missing ref' })

    const config = await getWorkshop(req.params.id)
    if (!config) return res.status(404).json({ error: 'Workshop not found' })

    const queryLang = req.query.language ? String(req.query.language) : null
    const configLang = (config.workshop as any).language
    const language: Language = (queryLang === 'fr' || queryLang === 'en' || queryLang === 'pt')
      ? queryLang
      : (configLang === 'fr' || configLang === 'pt' ? configLang : 'en')

    // Imported-module slides live in the DB, not on disk: imported:<dbId>:<slideId>
    const importedMatch = ref.match(/^imported:([^:]+):(\d+)$/)
    if (importedMatch) {
      const slides = await getImportedSlides(importedMatch[1])
      const slide = slides.find(s => String(s.id) === importedMatch[2])
      if (!slide) return res.status(404).json({ error: 'Slide not resolvable' })
      return res.json({ ref, filename: ref, content: slide.markdown, source: 'imported' })
    }

    // For `custom_slides/...` refs, pre-build the lookup map from DB.
    let customSlideMap: Map<string, string> | undefined
    if (ref.startsWith('custom_slides/')) {
      const slides = await getCustomSlides(req.params.id)
      customSlideMap = new Map(slides.map(s => [s.filename, s.content]))
    }

    const resolved = resolveLibrarySlideContent(ref, language, customSlideMap)
    if (!resolved) return res.status(404).json({ error: 'Slide not resolvable' })

    res.json({ ref, ...resolved })
  } catch (error: any) {
    console.error('Error reading slide content:', error)
    res.status(500).json({ error: error.message })
  }
})

export default router
