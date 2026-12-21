import { Router } from 'express'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import yaml from 'js-yaml'
import { fileURLToPath } from 'url'
import { renderMarkdown } from '../services/marpService.js'
import { getThemeSpec } from '../services/themeTokens.js'
import {
  loadModulesRegistry,
  loadModuleMeta,
  loadSessionsRegistry,
  getModuleNamesDict,
  getModuleFolder,
  loadImportedModules,
} from '../services/moduleRegistry.js'
import { getAllExternalDecks } from '../db/database.js'

const router = Router()

/** Deduplicate topic arrays by id, keeping first occurrence */
function dedupeById<T extends { id: string }>(arr: T[]): T[] {
  const seen = new Set<string>()
  return arr.filter(item => {
    if (seen.has(item.id)) return false
    seen.add(item.id)
    return true
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// Server-side Marp render cache
// ─────────────────────────────────────────────────────────────────────────────
interface CacheEntry {
  html: string
  presenterNotes: string[]
  timestamp: number
}

const renderCache = new Map<string, CacheEntry>()
const CACHE_MAX_SIZE = 500  // Max number of cached renders
const CACHE_TTL = 60 * 60 * 1000  // 1 hour TTL

function getCacheKey(markdown: string): string {
  return crypto.createHash('md5').update(markdown).digest('hex')
}

function cleanupCache() {
  const now = Date.now()
  // Remove expired entries
  for (const [key, entry] of renderCache.entries()) {
    if (now - entry.timestamp > CACHE_TTL) {
      renderCache.delete(key)
    }
  }
  // If still too large, remove oldest entries
  if (renderCache.size > CACHE_MAX_SIZE) {
    const entries = Array.from(renderCache.entries())
      .sort((a, b) => a[1].timestamp - b[1].timestamp)
    const toRemove = entries.slice(0, entries.length - CACHE_MAX_SIZE)
    for (const [key] of toRemove) {
      renderCache.delete(key)
    }
  }
}

// Clean cache periodically
setInterval(cleanupCache, 5 * 60 * 1000)  // Every 5 minutes

// ─────────────────────────────────────────────────────────────────────────────
// Content library metadata cache (avoids scanning files on every request)
// ─────────────────────────────────────────────────────────────────────────────
interface ModulesCache {
  data: any[]
  timestamp: number
}

// modulesCache moved to modulesCacheByLang in /modules endpoint
const MODULES_CACHE_TTL = 5 * 60 * 1000  // 5 minutes - content rarely changes

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Output directory for generated files
const OUTPUT_DIR = path.resolve(__dirname, '../../outputs')

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true })
}

// Paths to content directories (relative to web-app folder, up to repo root)
// In dev: __dirname is web-app/server/routes, go up 3 levels
// In prod: __dirname is web-app/dist/server/routes, go up 4 levels
const REPO_ROOT = process.env.NODE_ENV === 'production'
  ? path.resolve(__dirname, '../../../..')
  : path.resolve(__dirname, '../../..')
const TEMPLATES_PATH = path.join(REPO_ROOT, 'templates')
const TEMPLATES_FR_PATH = path.join(REPO_ROOT, 'templates_fr')

// Get templates path for a specific language
function getTemplatesPath(language: Language = 'en'): string {
  if (language === 'fr' && fs.existsSync(TEMPLATES_FR_PATH)) {
    return TEMPLATES_FR_PATH
  }
  return TEMPLATES_PATH
}

// Supported languages
type Language = 'en' | 'fr' | 'pt'

// Get core content path for a specific language
function getCoreContentPath(language: Language = 'en'): string {
  const suffix = language === 'en' ? '' : `_${language}`
  return path.join(REPO_ROOT, `core_content${suffix}`)
}

// Default English path for backward compatibility
const CORE_CONTENT_PATH = getCoreContentPath('en')

// Module names loaded from modules.yaml via registry
// (replaces hardcoded MODULE_NAMES dict)

// ─────────────────────────────────────────────────────────────────────────────
// Content Library
// ─────────────────────────────────────────────────────────────────────────────

// Cache per language
const modulesCacheByLang: Record<string, ModulesCache> = {}

// GET /api/content/modules - Get all modules and topics (with caching)
// Query params: ?language=fr (default: en)
router.get('/modules', async (req, res) => {
  try {
    const language = (req.query.language as Language) || 'en'
    const coreContentPath = getCoreContentPath(language)
    const cacheKey = language

    // Return cached data if still valid
    if (modulesCacheByLang[cacheKey] && Date.now() - modulesCacheByLang[cacheKey].timestamp < MODULES_CACHE_TTL) {
      return res.json(modulesCacheByLang[cacheKey].data)
    }

    const modules: any[] = []

    if (!fs.existsSync(coreContentPath)) {
      // Fallback to English if requested language not available
      if (language !== 'en' && fs.existsSync(CORE_CONTENT_PATH)) {
        console.warn(`Content for language '${language}' not found, falling back to English`)
        return res.redirect(`/api/content/modules?language=en`)
      }
      return res.json(modules)
    }

    // Load module definitions from registry (modules.yaml)
    const registryModules = loadModulesRegistry()
    const moduleNames = getModuleNamesDict(language)

    for (const regMod of registryModules) {
      if (regMod.deprecated) continue   // hidden from the export picker
      const modulePath = path.join(coreContentPath, regMod.folder)
      if (!fs.existsSync(modulePath) || !fs.statSync(modulePath).isDirectory()) continue

      const modNum: number | string = /^\d+$/.test(regMod.number) ? parseInt(regMod.number) : regMod.number
      const modId = regMod.id

      const fullTopics: any[] = []
      const condensedTopics: any[] = []

      // Try _meta.yaml first for slide ordering
      const meta = loadModuleMeta(coreContentPath, regMod.folder)

      if (meta?.slides) {
        // Use metadata-driven discovery, sorted by order field
        const sortedSlides = [...meta.slides].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        for (const entry of sortedSlides) {
          const file = entry.file
          const filePath = path.join(modulePath, file)
          if (!fs.existsSync(filePath)) continue

          const content = fs.readFileSync(filePath, 'utf-8')

          // Count slides
          const slides = content.split(/^---$/m).filter(s => s.trim() && !s.trim().startsWith('marp:'))
          const slideCount = slides.length

          // Use title from meta, fall back to file parsing
          let title = entry.title || ''
          if (!title) {
            const titleMatch = content.match(/^##\s+(.+)$/m)
            title = titleMatch ? titleMatch[1].replace(/\s*-\s*Module\s*\d+$/i, '').trim() : ''
          }
          if (!title) {
            title = file.replace('.md', '').replace(/^m\d+[a-z]?_s?\d+[a-z]*\d*_/, '').replace(/^mai_\d+[a-z]?_/, '').replace(/^\d+[a-z]?_/, '').replace(/_/g, ' ')
            title = title.charAt(0).toUpperCase() + title.slice(1)
          }

          // Topic ID = full filename stem (unique). Using a truncated prefix
          // here caused prefix-colliding files (e.g. m4_1b_*, m4_1c_*) to share
          // an ID and get silently dropped by dedupeById.
          const topicId = file.replace(/\.md$/, '')

          // Extract slide titles
          const slideTitles = content.match(/^##\s+(.+)$/gm)?.map(h => h.replace(/^##\s+/, '')) || []

          // Extract key points
          const keyPoints = content.match(/^\*\*([^*]+)\*\*/gm)?.slice(0, 4).map(b => b.replace(/\*\*/g, '')) ||
                          content.match(/^[-*]\s+(.+)$/gm)?.slice(0, 4).map(b => b.replace(/^[-*]\s+/, '')) || []

          const isCondensed = entry.variant === 'condensed'

          const topic = {
            id: topicId,
            file: file,
            title: title,
            slideCount: slideCount,
            slideTitles: slideTitles.slice(0, 5),
            preview: keyPoints,
            isCondensed: isCondensed,
            status: entry.status || undefined,
          }

          if (isCondensed) {
            condensedTopics.push(topic)
          } else {
            fullTopics.push(topic)
          }
        }
      } else {
        // Fallback: regex-based discovery (safety net if _meta.yaml missing)
        const files = fs.readdirSync(modulePath)
          .filter(f => f.endsWith('.md'))
          .sort((a, b) => {
            const aMatch = a.match(/^(?:m\d+[a-z]?_s?)?(\d+)/)
            const bMatch = b.match(/^(?:m\d+[a-z]?_s?)?(\d+)/)
            const aNum = aMatch ? parseInt(aMatch[1]) : 0
            const bNum = bMatch ? parseInt(bMatch[1]) : 0
            if (aNum !== bNum) return aNum - bNum
            return a.localeCompare(b)
          })

        for (const file of files) {
          let topicMatch = file.match(/^(m\d+[a-z]?_s?\d+[a-z]*\d*)_/) || file.match(/^(mai_\d+[a-z]?)_/)
          if (!topicMatch) continue
          // Topic ID = full filename stem (unique); condensed detected from the prefix.
          const topicId = file.replace(/\.md$/, '')
          const isCondensed = topicMatch[1].includes('_s')
          const filePath = path.join(modulePath, file)
          const content = fs.readFileSync(filePath, 'utf-8')

          const slides = content.split(/^---$/m).filter(s => s.trim() && !s.trim().startsWith('marp:'))
          const slideCount = slides.length

          const titleMatch = content.match(/^##\s+(.+)$/m)
          let title = titleMatch ? titleMatch[1] : ''
          title = title.replace(/\s*-\s*Module\s*\d+$/i, '').trim()

          if (!title) {
            title = file.replace('.md', '').replace(/^m\d+[a-z]?_s?\d+[a-z]*\d*_/, '').replace(/_/g, ' ')
            title = title.charAt(0).toUpperCase() + title.slice(1)
          }

          const slideTitles = content.match(/^##\s+(.+)$/gm)?.map(h => h.replace(/^##\s+/, '')) || []
          const keyPoints = content.match(/^\*\*([^*]+)\*\*/gm)?.slice(0, 4).map(b => b.replace(/\*\*/g, '')) ||
                          content.match(/^[-*]\s+(.+)$/gm)?.slice(0, 4).map(b => b.replace(/^[-*]\s+/, '')) || []

          const topic = {
            id: topicId,
            file: file,
            title: title,
            slideCount: slideCount,
            slideTitles: slideTitles.slice(0, 5),
            preview: keyPoints,
            isCondensed: isCondensed,
          }

          if (isCondensed) {
            condensedTopics.push(topic)
          } else {
            fullTopics.push(topic)
          }
        }
      }

      // Combine topics for backward compatibility, but also provide separated lists
      const allTopics = [...fullTopics, ...condensedTopics]

      modules.push({
        number: modNum,
        id: modId,
        name: regMod.name[language] || regMod.name.en || `Module ${modNum}`,
        folder: regMod.folder,
        session: regMod.session,
        topics: dedupeById(allTopics),
        fullTopics: dedupeById(fullTopics),
        condensedTopics: dedupeById(condensedTopics),
        totalSlides: allTopics.reduce((sum, t) => sum + t.slideCount, 0),
        fullSlides: fullTopics.reduce((sum, t) => sum + t.slideCount, 0),
        condensedSlides: condensedTopics.reduce((sum, t) => sum + t.slideCount, 0),
      })
    }

    // Modules are already in correct order from modules.yaml
    const sortedModules = modules

    // Append imported modules from database
    try {
      const imported = await loadImportedModules()
      for (const imp of imported) {
        sortedModules.push({
          number: imp.id,
          id: imp.id,
          name: imp.name,
          folder: '',
          topics: [],
          fullTopics: [],
          condensedTopics: [],
          totalSlides: imp.slideCount,
          fullSlides: imp.slideCount,
          condensedSlides: 0,
          isImported: true,
          sourceFilename: imp.sourceFilename,
        })
      }
    } catch (e) {
      // Don't fail the entire request if imported modules can't be loaded
      console.warn('Failed to load imported modules:', e)
    }

    // Append external decks (PDF pages as images)
    try {
      const externalDecks = await getAllExternalDecks()
      for (const deck of externalDecks) {
        sortedModules.push({
          number: `ext_${deck.id}`,
          id: `external_${deck.id}`,
          name: deck.name,
          folder: '',
          topics: [],
          fullTopics: [],
          condensedTopics: [],
          totalSlides: deck.page_count,
          fullSlides: deck.page_count,
          condensedSlides: 0,
          isExternal: true,
          pageCount: deck.page_count,
          sourceFilename: deck.source_filename,
        })
      }
    } catch (e) {
      console.warn('Failed to load external decks:', e)
    }

    // Cache the result per language
    modulesCacheByLang[cacheKey] = {
      data: sortedModules,
      timestamp: Date.now()
    }

    res.json(sortedModules)
  } catch (error: any) {
    console.error('Error getting modules:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/content/modules/:id - Get specific module content
router.get('/modules/:id', (req, res) => {
  try {
    const modId = req.params.id
    const moduleFolder = getModuleFolder(modId)

    if (!moduleFolder) {
      return res.status(404).json({ error: 'Module not found' })
    }

    const modulePath = path.join(CORE_CONTENT_PATH, moduleFolder)
    if (!fs.existsSync(modulePath)) {
      return res.status(404).json({ error: 'Module folder not found' })
    }
    const files = fs.readdirSync(modulePath).filter(f => f.endsWith('.md'))

    const slides: any[] = []
    for (const file of files) {
      const content = fs.readFileSync(path.join(modulePath, file), 'utf-8')
      slides.push({
        filename: file,
        content: content,
      })
    }

    res.json({ folder: moduleFolder, slides })
  } catch (error: any) {
    console.error('Error getting module:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// Templates
// ─────────────────────────────────────────────────────────────────────────────

// EN + FR have curated template categories. PT reuses EN as a fallback until
// translated descriptions are added (the file references resolve via the
// templates_pt/ folder, so PT users see the right template content).
const TEMPLATE_CATEGORIES_BASE: Partial<Record<Language, any[]>> = {
  en: [
    {
      id: 'structure',
      name: 'Structure',
      description: 'Workshop structure and content slides',
      templates: [
        { id: 'title', file: 'title_slide.md', name: 'Title/Cover Page', icon: 'cover', preview: 'Cover slide with title, country, dates' },
        { id: 'welcome', file: 'welcome_slide.md', name: 'Welcome & Opening', icon: 'welcome', preview: 'Welcome and opening remarks' },
        { id: 'introductions', file: 'introductions_slide.md', name: 'Introductions', icon: 'people', preview: 'Participant introductions' },
        { id: 'objectives', file: 'objectives_slide.md', name: 'Workshop Objectives', icon: 'target', preview: 'Learning objectives (from Settings)' },
        { id: 'expected_outputs', file: 'expected_outputs_slide.md', name: 'Expected Outputs', icon: 'output', preview: 'Workshop deliverables (from Settings)' },
        { id: 'meeting_norms', file: 'meeting_norms.md', name: 'Meeting Norms', icon: 'people', preview: 'Ground rules and safe space' },
        { id: 'section', file: 'section_divider.md', name: 'Section Divider', icon: 'divider', special: true, preview: 'Section divider with title' },
        { id: 'activity', file: 'activity_divider.md', name: 'Activity', icon: 'demo', preview: 'Signpost a hands-on activity (see handout)' },
        { id: 'day_title', file: 'day_title.md', name: 'Day Title Page', icon: 'calendar', preview: 'Day intro slide with number, title, date' },
        { id: 'day_recap', file: 'day_recap.md', name: 'Day Recap', icon: 'recap', preview: 'Recap previous day, preview today' },
        { id: 'day_end', file: 'day_end.md', name: 'End of Day', icon: 'sunset', preview: 'Wrap-up and participant reflections' },
        { id: 'closing', file: 'closing.md', name: 'Closing/Contact Info', icon: 'end', preview: 'Last slide - contact information' },
      ]
    },
    {
      id: 'breaks',
      name: 'Breaks',
      description: 'Break slides',
      templates: [
        { id: 'tea', file: 'tea_break.md', name: 'Tea Break', icon: 'coffee', preview: '15-minute tea/coffee break' },
        { id: 'lunch', file: 'lunch_break.md', name: 'Lunch Break', icon: 'lunch', preview: '60-minute lunch break' },
      ]
    },
    // Webinar & Engagement templates are temporarily not exposed in the
    // library while the webinar builder is being redesigned. The files still
    // live in templates/ for the eventual relaunch.
  ],
  fr: [
    {
      id: 'structure',
      name: 'Structure',
      description: 'Diapositives de structure et contenu',
      templates: [
        { id: 'title', file: 'title_slide.md', name: 'Page de titre', icon: 'cover', preview: 'Couverture avec titre, pays, dates' },
        { id: 'welcome', file: 'welcome_slide.md', name: 'Bienvenue & Ouverture', icon: 'welcome', preview: 'Bienvenue et remarques d\'ouverture' },
        { id: 'introductions', file: 'introductions_slide.md', name: 'Tour de table', icon: 'people', preview: 'Tour de table des participants' },
        { id: 'objectives', file: 'objectives_slide.md', name: 'Objectifs de l\'atelier', icon: 'target', preview: 'Objectifs d\'apprentissage (depuis Paramètres)' },
        { id: 'expected_outputs', file: 'expected_outputs_slide.md', name: 'Résultats attendus', icon: 'output', preview: 'Livrables de l\'atelier (depuis Paramètres)' },
        { id: 'meeting_norms', file: 'meeting_norms.md', name: 'Normes de la rencontre', icon: 'people', preview: 'Règles et espace sûr' },
        { id: 'section', file: 'section_divider.md', name: 'Séparateur de section', icon: 'divider', special: true, preview: 'Séparateur avec titre' },
        { id: 'activity', file: 'activity_divider.md', name: 'Activité', icon: 'demo', preview: 'Signaler une activité pratique (voir document)' },
        { id: 'day_title', file: 'day_title.md', name: 'Page de titre du jour', icon: 'calendar', preview: 'Intro du jour avec numéro, titre, date' },
        { id: 'day_recap', file: 'day_recap.md', name: 'Récapitulatif du jour', icon: 'recap', preview: 'Récap de la veille, aperçu du jour' },
        { id: 'day_end', file: 'day_end.md', name: 'Fin de journée', icon: 'sunset', preview: 'Conclusion et réflexions' },
        { id: 'closing', file: 'closing.md', name: 'Clôture/Coordonnées', icon: 'end', preview: 'Dernière diapositive - coordonnées' },
      ]
    },
    {
      id: 'breaks',
      name: 'Pauses',
      description: 'Diapositives de pause',
      templates: [
        { id: 'tea', file: 'tea_break.md', name: 'Pause café', icon: 'coffee', preview: 'Pause café/thé de 15 minutes' },
        { id: 'lunch', file: 'lunch_break.md', name: 'Pause déjeuner', icon: 'lunch', preview: 'Pause déjeuner de 60 minutes' },
      ]
    },
    // Webinaire & Engagement — masqué pendant la refonte du générateur de webinaires.
  ]
}

// EN is the source of truth for template categories. FR has translated labels.
// PT falls back to EN labels until the catalog is translated (file references
// still resolve through templates_pt/, so the actual slide content is PT).
const TEMPLATE_CATEGORIES: Record<Language, any[]> = {
  en: TEMPLATE_CATEGORIES_BASE.en!,
  fr: TEMPLATE_CATEGORIES_BASE.fr!,
  pt: TEMPLATE_CATEGORIES_BASE.en!,
}

// GET /api/content/templates - Get all templates
// Query params: ?language=fr (default: en)
router.get('/templates', (req, res) => {
  try {
    const language = (req.query.language as Language) || 'en'
    const templatesPath = getTemplatesPath(language)
    const categories = TEMPLATE_CATEGORIES[language] || TEMPLATE_CATEGORIES['en']

    const result = categories.map((category: any) => ({
      ...category,
      templates: category.templates.map((template: any) => {
        let filePath = null
        if (template.file) {
          filePath = path.join(templatesPath, template.file)
        }

        return {
          ...template,
          path: template.file ? template.file : null,
        }
      })
    }))

    res.json(result)
  } catch (error: any) {
    console.error('Error getting templates:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// Handouts
// ─────────────────────────────────────────────────────────────────────────────

const HANDOUTS_ROOT = path.join(REPO_ROOT, 'handouts')
const HANDOUTS_OUT = path.join(HANDOUTS_ROOT, '_out')
const HANDOUTS_ORDER_FILE = path.join(HANDOUTS_ROOT, '_order.yaml')

// Cache handout order spec — re-read if file mtime changes
let handoutOrderCache: { order: Record<string, string[]>; mtime: number } | null = null
function loadHandoutOrder(): Record<string, string[]> {
  if (!fs.existsSync(HANDOUTS_ORDER_FILE)) return {}
  const stat = fs.statSync(HANDOUTS_ORDER_FILE)
  if (handoutOrderCache && handoutOrderCache.mtime === stat.mtimeMs) {
    return handoutOrderCache.order
  }
  try {
    const raw = fs.readFileSync(HANDOUTS_ORDER_FILE, 'utf-8')
    const parsed = (yaml.load(raw) || {}) as Record<string, string[]>
    handoutOrderCache = { order: parsed, mtime: stat.mtimeMs }
    return parsed
  } catch (e) {
    console.warn('Failed to parse handouts/_order.yaml:', e)
    return {}
  }
}

type HandoutType = 'participant' | 'facilitator'

interface HandoutEntry {
  id: string
  file: string
  moduleId: string
  title: string
  type: HandoutType
  duration: string | null
  footer: string | null
  pdfUrl: string | null
  /** A picture of the PDF's first page (tools/build_handout_thumbs.py). */
  thumbUrl: string | null
  markdownUrl: string
}

interface HandoutGroup {
  moduleId: string
  moduleName: string
  sessionId: string | null
  sessionName: string | null
  handouts: HandoutEntry[]
}

const handoutsCacheByLang: Record<string, { data: HandoutGroup[]; timestamp: number }> = {}
const HANDOUTS_CACHE_TTL = 5 * 60 * 1000

function classifyHandout(content: string): HandoutType {
  // Frontmatter `class: facilitator` (applied globally to all pages — used
  // by per-module facilitator guides and the demo handouts).
  const fmMatch = content.match(/^---[\s\S]*?^---/m)
  if (fmMatch && /^class:\s*[^\n]*\bfacilitator\b/m.test(fmMatch[0])) {
    return 'facilitator'
  }
  // Marp per-slide `<!-- _class: facilitator -->` HTML directive (legacy).
  if (/_class:\s*facilitator/.test(content)) {
    return 'facilitator'
  }
  // Meta-line markers (EN + FR): "Demo", "Démo", "Facilitator notes",
  // "Facilitator guide", "Notes du facilitateur", "Guide du facilitateur".
  // The "facilitat" stem covers both EN ("facilitator") and FR ("facilitateur").
  const metaMatch = content.match(/<p\s+class=["']meta-line["'][^>]*>([\s\S]*?)<\/p>/i)
  const meta = metaMatch ? metaMatch[1].toLowerCase() : ''
  if (/\bdemo\b|\bdémo\b|facilitat/.test(meta)) {
    return 'facilitator'
  }
  // Everything else lands on every participant's table
  return 'participant'
}

function extractDuration(content: string): string | null {
  const metaMatch = content.match(/<p\s+class=["']meta-line["'][^>]*>([\s\S]*?)<\/p>/i)
  if (!metaMatch) return null
  const m = metaMatch[1].match(/~?\s*\d+\s*(?:-\s*\d+\s*)?min/i)
  return m ? m[0].replace(/\s+/g, ' ').trim() : null
}

function extractTitle(content: string): string {
  const h1 = content.match(/^#\s+(.+)$/m)
  return h1 ? h1[1].trim() : ''
}

function extractFooter(content: string): string | null {
  const fm = content.match(/^---[\s\S]*?^---/m)
  if (!fm) return null
  const f = fm[0].match(/^footer:\s*["']?([^"'\n]+)["']?/m)
  return f ? f[1].trim() : null
}

// URL-encode each path segment so spaces and special characters in folder
// names (e.g. "Results Communication", "Facilitator") survive the round trip
// to /handouts-pdf.
function encodeRelPath(rel: string): string {
  return rel.split(path.sep).map(encodeURIComponent).join('/')
}

// Locate a PDF within a single, known module folder.
function findPdfInModuleDir(moduleDir: string, short: string): string | null {
  if (!fs.existsSync(moduleDir)) return null
  const suffix = `_${short}.pdf`
  const match = fs.readdirSync(moduleDir).find(f => f.endsWith(suffix))
  return match ? path.join(moduleDir, match) : null
}

// Resolve a handout's PDF URL in the booklet layout:
//   _out/<lang>/<Module Name>/NN_<short>.pdf              (participant)
//   _out/<lang>/Facilitator/<Module Name>/NN_<short>.pdf  (facilitator)
//
// Critically, we *scope by module folder* — multiple modules can produce
// files with the same short name (e.g., every per-module facilitator guide
// is "01_facilitator_guide.pdf"), so a global glob would pick the wrong one.
function resolvePdfUrl(
  stem: string,
  language: 'en' | 'fr' | 'pt',
  moduleId: string,
  type: HandoutType,
  moduleName: string | null
): string | null {
  if (!fs.existsSync(HANDOUTS_OUT)) return null

  const langDir = path.join(HANDOUTS_OUT, language)
  // The PDF output folder name is keyed by the LOCALISED module display name
  // (e.g. "Disruption Report", "Pipeline d'analyse"). Special folders that
  // aren't tied to a single module use the raw folder id instead — their
  // PDFs sit under `_out/{lang}/{moduleId}/` directly.
  const SPECIAL_FOLDER_IDS = new Set(['methodology', 'm7', 'custom'])
  const folderName = SPECIAL_FOLDER_IDS.has(moduleId) ? moduleId : moduleName

  if (fs.existsSync(langDir) && folderName) {
    // Strip the leading `h_<moduleId-segment>_` from the stem. For m-modules
    // it's `h_m4_`, for the methodology folder it's `h_methodology_`,
    // for the shared m7 folder it's `h_m7_`.
    const short = stem
      .replace(/^h_m[a-z0-9]+_/, '')
      .replace(/^h_methodology_/, '')
      .replace(/^h_custom_/, '')
    const participantDir = path.join(langDir, folderName)
    const facilitatorDir = path.join(langDir, 'Facilitator', folderName)

    // Search the bucket that matches the handout's tagged type first; fall
    // back to the other bucket only if nothing is found (defensive — should
    // never happen if the build script and the classifier agree).
    const primary = type === 'facilitator' ? facilitatorDir : participantDir
    const fallback = type === 'facilitator' ? participantDir : facilitatorDir

    const found = findPdfInModuleDir(primary, short) ?? findPdfInModuleDir(fallback, short)
    if (found) {
      const rel = path.relative(HANDOUTS_OUT, found)
      return `/handouts-pdf/${encodeRelPath(rel)}`
    }
  }

  // Legacy flat layout (pre-restructure) — kept as a fallback in case an
  // older _out/ is mounted.
  const canonical = `${stem}_${language}.pdf`
  if (fs.existsSync(path.join(HANDOUTS_OUT, canonical))) {
    return `/handouts-pdf/${canonical}`
  }
  const stripped = stem
    .replace(/^h_m[a-z0-9]+_/, '')
    .replace(/^h_methodology_/, '')
  const legacy = `${stripped}_${language}.pdf`
  if (fs.existsSync(path.join(HANDOUTS_OUT, legacy))) {
    return `/handouts-pdf/${legacy}`
  }
  return null
}

/** The first-page picture of a PDF, when it has been made. */
function thumbOf(pdfUrl: string | null): string | null {
  if (!pdfUrl?.startsWith('/handouts-pdf/')) return null
  const rel = decodeURIComponent(pdfUrl.slice('/handouts-pdf/'.length)).replace(/\.pdf$/, '.jpg')
  return fs.existsSync(path.join(HANDOUTS_OUT, '_thumbs', rel)) ? `/handouts-pdf/_thumbs/${encodeRelPath(rel)}` : null
}

// GET /api/content/handouts - Get all handouts grouped by module
// Query params: ?language=fr (default: en)
router.get('/handouts', (req, res) => {
  try {
    const language = ((req.query.language as Language) || 'en') as 'en' | 'fr' | 'pt'
    const cacheKey = language

    // Bust cache when _order.yaml or _out/ changes (so rebuilt PDFs surface).
    const orderMtime = fs.existsSync(HANDOUTS_ORDER_FILE) ? fs.statSync(HANDOUTS_ORDER_FILE).mtimeMs : 0
    const outMtime = fs.existsSync(HANDOUTS_OUT) ? fs.statSync(HANDOUTS_OUT).mtimeMs : 0
    const cached = handoutsCacheByLang[cacheKey]
    if (
      cached &&
      Date.now() - cached.timestamp < HANDOUTS_CACHE_TTL &&
      (cached as any).orderMtime === orderMtime &&
      (cached as any).outMtime === outMtime
    ) {
      return res.json(cached.data)
    }

    const langPath = path.join(HANDOUTS_ROOT, language)
    const groups: HandoutGroup[] = []

    if (!fs.existsSync(langPath)) {
      return res.json(groups)
    }

    const moduleNames = getModuleNamesDict(language)
    const orderSpec = loadHandoutOrder()
    const registryModules = loadModulesRegistry()
    const sessions = loadSessionsRegistry()
    const sessionNameById = new Map(sessions.map(s => [s.id, s.name[language] || s.name.en]))
    const moduleSessionById = new Map(registryModules.map(m => [m.id, m.session || null]))
    // Internal/non-workshop folders that live under handouts/ but should not
    // appear in the Content Library's Handouts tab.
    const EXCLUDED_HANDOUT_DIRS = new Set(['onboarding'])
    const moduleDirs = fs.readdirSync(langPath)
      .filter(d => {
        const full = path.join(langPath, d)
        return fs.statSync(full).isDirectory() && !d.startsWith('_') && !d.startsWith('.') && !EXCLUDED_HANDOUT_DIRS.has(d)
      })
      .sort()

    for (const moduleId of moduleDirs) {
      const moduleDir = path.join(langPath, moduleId)
      const present = fs.readdirSync(moduleDir)
        .filter(f => f.startsWith('h_') && f.endsWith('.md'))
      const desiredOrder = orderSpec[moduleId] || []
      // First: files listed in _order.yaml, in that order, if present on disk.
      const ordered = desiredOrder.filter(f => present.includes(f))
      // Then: any extras not in the spec, sorted alphabetically.
      const extras = present.filter(f => !desiredOrder.includes(f)).sort()
      const files = [...ordered, ...extras]

      if (files.length === 0) continue

      // Resolve the localised module display name UP FRONT — resolvePdfUrl
      // needs it to scope the PDF lookup to the right module folder
      // (collisions: every facilitator guide is "01_facilitator_guide.pdf").
      //
      // moduleId is normally `m4`, `m9c`, etc., but `methodology` is a
      // special-cased shared folder. For real module IDs we strip the leading
      // `m` to look up the human name in modulesNames. For special folders
      // we use a hand-mapped label.
      const SPECIAL_FOLDER_NAMES: Record<string, Record<string, string>> = {
        methodology: {
          en: 'FASTR methodology (shared)',
          fr: 'Méthodologie FASTR (partagée)',
          pt: 'Metodologia FASTR (partilhada)',
        },
        custom: {
          en: 'Other handouts',
          fr: 'Autres fiches',
          pt: 'Outras fichas',
        },
        m7: {
          en: 'Results communication (shared guide)',
          fr: 'Communication des résultats (guide commun)',
          pt: 'Comunicação de resultados (guia comum)',
        },
      }
      let moduleName: string
      if (SPECIAL_FOLDER_NAMES[moduleId]) {
        moduleName = SPECIAL_FOLDER_NAMES[moduleId][language] || SPECIAL_FOLDER_NAMES[moduleId].en
      } else {
        const shortId = moduleId.replace(/^m/, '')
        moduleName =
          moduleNames[moduleId] ||
          moduleNames[shortId] ||
          moduleNames[/^\d+$/.test(shortId) ? parseInt(shortId) : shortId] ||
          `Module ${shortId.toUpperCase()}`
      }

      const handouts: HandoutEntry[] = []
      for (const file of files) {
        const content = fs.readFileSync(path.join(moduleDir, file), 'utf-8')
        const stem = file.replace(/\.md$/, '')
        const type = classifyHandout(content)
        const pdfUrl = resolvePdfUrl(stem, language, moduleId, type, moduleName)
        handouts.push({
          id: stem,
          file,
          moduleId,
          title: extractTitle(content) || stem,
          type,
          duration: extractDuration(content),
          footer: extractFooter(content),
          pdfUrl,
          thumbUrl: thumbOf(pdfUrl),
          markdownUrl: `/api/content/handouts/source/${encodeURIComponent(moduleId)}/${encodeURIComponent(file)}?language=${language}`,
        })
      }

      // The shared `methodology/` folder isn't tied to a single module — it
      // surfaces under the Methods session because it covers DQA, adjustment,
      // service use, and coverage (all methods modules).
      const SPECIAL_FOLDER_SESSIONS: Record<string, string> = {
        methodology: 'methods',
        // The shared m7 facilitator guide covers m7c (Audience), m7d (Storytelling),
        // m7e (Linking to actions) and m7f (Roadmap). Bucketed under
        // Communication & audience since that's where the arc begins.
        m7: 'communication',
      }
      const sessionId = moduleSessionById.get(moduleId) || SPECIAL_FOLDER_SESSIONS[moduleId] || null
      const sessionName = sessionId ? (sessionNameById.get(sessionId) || null) : null
      groups.push({ moduleId, moduleName, sessionId, sessionName, handouts })
    }

    // Sort groups by session order from modules.yaml
    const sessionOrder = new Map(sessions.map((s, i) => [s.id, i]))
    groups.sort((a, b) => {
      const ai = a.sessionId ? (sessionOrder.get(a.sessionId) ?? 999) : 999
      const bi = b.sessionId ? (sessionOrder.get(b.sessionId) ?? 999) : 999
      if (ai !== bi) return ai - bi
      return a.moduleId.localeCompare(b.moduleId)
    })

    handoutsCacheByLang[cacheKey] = { data: groups, timestamp: Date.now(), orderMtime, outMtime } as any
    res.json(groups)
  } catch (error: any) {
    console.error('Error getting handouts:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/content/handouts/source/:moduleId/:file - Read handout markdown source
router.get('/handouts/source/:moduleId/:file', (req, res) => {
  try {
    const language = ((req.query.language as Language) || 'en') as 'en' | 'fr' | 'pt'
    const moduleId = req.params.moduleId
    const file = req.params.file

    // Guard against path traversal. The `methodology/` folder is an exception
    // to the m{number} convention — it groups the four shared methodology
    // handouts (DQA, adjustment, service use, coverage) that aren't tied to a
    // single module.
    if ((!/^m[a-z0-9]+$/i.test(moduleId) && moduleId !== 'methodology') ||
        !/^h_[a-z0-9_]+\.md$/i.test(file)) {
      return res.status(400).json({ error: 'Invalid path' })
    }

    const filePath = path.join(HANDOUTS_ROOT, language, moduleId, file)
    const safeRoot = path.resolve(HANDOUTS_ROOT)
    if (!path.resolve(filePath).startsWith(safeRoot)) {
      return res.status(403).json({ error: 'Invalid path' })
    }

    if (!fs.existsSync(filePath)) {
      // Fallback to English
      if (language !== 'en') {
        const enPath = path.join(HANDOUTS_ROOT, 'en', moduleId, file)
        if (fs.existsSync(enPath)) {
          const content = fs.readFileSync(enPath, 'utf-8')
          return res.json({ filename: file, content, language: 'en' })
        }
      }
      return res.status(404).json({ error: 'Handout not found' })
    }

    const content = fs.readFileSync(filePath, 'utf-8')
    res.json({ filename: file, content, language })
  } catch (error: any) {
    console.error('Error reading handout source:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// Render markdown to HTML
// ─────────────────────────────────────────────────────────────────────────────

// POST /api/content/render - Render markdown to HTML (with caching)
router.post('/render', async (req, res) => {
  try {
    let { markdown, theme } = req.body

    if (!markdown) {
      return res.status(400).json({ error: 'Markdown content required' })
    }

    // Optional workshop theme id ('classic' | 'fastr2026' | …): rewrite the
    // frontmatter theme so previews match the workshop's selected look.
    if (theme) {
      const spec = getThemeSpec(String(theme))
      markdown = markdown.replace(/^(theme:\s*)\S+$/m, `$1${spec.marpTheme}`)
    }

    // Check cache first
    const cacheKey = getCacheKey(markdown)
    const cached = renderCache.get(cacheKey)
    if (cached) {
      // Update timestamp to keep frequently used items fresh
      cached.timestamp = Date.now()
      return res.json({ html: cached.html, presenterNotes: cached.presenterNotes, cached: true })
    }

    // Extract presenter notes per slide — map each note to its slide index
    // Split markdown into slides by '---' separator (skip frontmatter)
    const slideChunks = markdown.split(/\n---\n/)
    // First chunk is frontmatter, rest are slides (slide 0 = first content after frontmatter)
    const presenterNotes: string[] = []
    const notesRegex = /<!--[\s\n]*(PRESENTER NOTES:[\s\S]*?)-->/gi
    for (let i = 1; i < slideChunks.length; i++) {
      const slideNotes = slideChunks[i].match(notesRegex)
      if (slideNotes && slideNotes.length > 0) {
        presenterNotes[i - 1] = slideNotes[0]
          .replace(/<!--[\s\n]*/, '').replace(/\s*-->/, '').trim()
      }
    }

    // Rewrite relative image paths to absolute URLs
    // ../../resources/... -> /resources/...
    // ../resources/... -> /resources/...
    markdown = markdown.replace(/\(\.\.\/\.\.\/resources\//g, '(/resources/')
    markdown = markdown.replace(/\(\.\.\/resources\//g, '(/resources/')
    markdown = markdown.replace(/\(resources\//g, '(/resources/')

    // Use shared Marp service (initialized at startup, ~100ms faster per request)
    const { html, css } = renderMarkdown(markdown)

    // Create full HTML document
    const fullHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>${css}</style>
  <style>
    body { margin: 0; }
    section { margin: 0 auto; }
  </style>
</head>
<body>
${html}
</body>
</html>`

    // Store in cache
    renderCache.set(cacheKey, {
      html: fullHtml,
      presenterNotes,
      timestamp: Date.now()
    })

    res.json({ html: fullHtml, presenterNotes, cached: false })
  } catch (error: any) {
    console.error('Error rendering markdown:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// Content Rebuild Endpoint
// ─────────────────────────────────────────────────────────────────────────────

export default router
