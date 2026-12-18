import React, { useEffect, useState, useRef } from 'react'
import { useWorkshopStore } from './stores/workshop'
import type { WorkshopInfo, PreflightResult } from '../lib/api'
import { exportAPI } from '../lib/api'
import { t } from './i18n/translations'
import { useToast } from './components/Toast'
import { PreflightDialog } from './components/PreflightDialog'
import { ExportProgressDialog } from './components/ExportProgressDialog'
import { SlideImportWizard } from './components/SlideImportWizard'
import { LibraryPage } from './features/library/LibraryPage'
import { HomePage } from './features/home/HomePage'
import { NewDeckDialog, type NewDeckBasics, type AIStep, type StartFrom } from './features/new-deck/NewDeckDialog'
import { HandoutsPage } from './features/library/HandoutsPage'
import {
  BookOpen,
  Eye,
  Download,
  ChevronDown,
  ChevronRight,
  X,
  Check,
  RefreshCw,
  FileText,
  ArrowLeft,
  Search,
  Square,
} from 'lucide-react'
import { SettingsPage } from './features/settings/SettingsPage'
import { WorkspacePage } from './features/workspace/WorkspacePage'
import { AppShell, type SidebarNavId } from './features/app-shell/AppShell'

// ─────────────────────────────────────────────────────────────────────────────
// App Modes
// ─────────────────────────────────────────────────────────────────────────────
import { useUrlSync } from './hooks/useUrlSync'
import type { AppMode } from './lib/urlRoutes'

/** Workshop id: year + country slug, with a numeric suffix when that id is already taken. */
function makeWorkshopId(country: string, existing: { id: string }[]): string {
  const year = new Date().getFullYear()
  const slug = (country || 'workshop').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'workshop'
  const taken = new Set(existing.map(w => w.id))
  let id = `${year}-${slug}`
  for (let n = 2; taken.has(id); n++) id = `${year}-${slug}-${n}`
  return id
}

/** A deck id from its name, unique among existing decks. */
function makeDeckId(name: string, existing: { id: string }[]): string {
  const slug = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'deck'
  const taken = new Set(existing.map(w => w.id))
  let id = slug
  for (let n = 2; taken.has(id); n++) id = `${slug}-${n}`
  return id
}

function mapModeToNav(mode: AppMode): SidebarNavId {
  if (mode === 'library') return 'library'
  if (mode === 'settings') return 'settings'
  // select / workshop / import are the workshop authoring flow
  return 'workshops'
}

// ─────────────────────────────────────────────────────────────────────────────
// Quick Export Mode - Select modules and download
// ─────────────────────────────────────────────────────────────────────────────
// Slide Preview with prev/next navigation — shows one slide at a time
// ─────────────────────────────────────────────────────────────────────────────
function SlidePreview({ html, notes, contentLanguage }: { html: string; notes: string[]; contentLanguage: 'en' | 'fr' | 'pt' }) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [currentSlide, setCurrentSlide] = useState(0)
  const [slideCount, setSlideCount] = useState(0)

  // Count slides and set up single-slide display whenever html changes
  useEffect(() => {
    setCurrentSlide(0)
    // Marp generates multiple <section> tags per slide (background/content/pseudo layers)
    // Only sections with an id="" attribute are actual content slides
    const idCount = (html.match(/<section id="/g) || []).length
    // Fallback: use pagination-total attribute, then raw section count
    const paginationMatch = html.match(/data-marpit-pagination-total="(\d+)"/)
    const count = idCount || (paginationMatch ? parseInt(paginationMatch[1]) : 1)
    setSlideCount(count || 1)
  }, [html])

  // Navigate to a specific slide by scrolling the section into view
  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe) return
    const tryScroll = () => {
      const doc = iframe.contentDocument || iframe.contentWindow?.document
      if (!doc) return
      // Only target content sections (those with an id), not Marp bg/pseudo layers
      const sections = doc.querySelectorAll('section[id]')
      if (sections.length === 0) {
        // Fallback for slides without bg images (no advanced background layers)
        const allSections = doc.querySelectorAll('section')
        if (allSections[currentSlide]) {
          allSections[currentSlide].scrollIntoView({ behavior: 'auto', block: 'start' })
        }
        return
      }
      if (sections[currentSlide]) {
        sections[currentSlide].scrollIntoView({ behavior: 'auto', block: 'start' })
      }
    }
    // Try immediately and also after iframe loads
    tryScroll()
    iframe.addEventListener('load', tryScroll)
    return () => iframe.removeEventListener('load', tryScroll)
  }, [currentSlide, html])

  // Inject CSS to ensure slide scales to fit inside iframe
  const enhancedHtml = html.replace('</head>', `<style>
    html, body { margin: 0; padding: 0; overflow: hidden; width: 100%; height: 100%; }
    section { scroll-margin-top: 0; }
    svg[data-marpit-svg] { display: block; width: 100%; height: 100%; }
  </style></head>`)

  const goToSlide = (idx: number) => {
    if (idx >= 0 && idx < slideCount) setCurrentSlide(idx)
  }

  // Current slide's presenter notes (notes array is per-slide from Marp)
  const currentNotes = notes[currentSlide] || ''

  // Explicit heights in vh — no flex sizing ambiguity
  const slideHeight = currentNotes ? 'calc(85vh - 64px - 28px - 180px)' : 'calc(85vh - 64px - 28px)'

  return (
    <div>
      {/* Slide area with nav arrows */}
      <div className="flex items-center gap-2 px-2" style={{ height: slideHeight }}>
        {/* Prev button */}
        <button
          onClick={() => goToSlide(currentSlide - 1)}
          disabled={currentSlide === 0}
          aria-label="Previous slide"
          className="p-2 rounded-full hover:bg-white/10 transition-colors disabled:opacity-20 flex-shrink-0"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>

        {/* Iframe */}
        <div className="h-full flex-1 flex items-center justify-center py-2">
          <iframe
            ref={iframeRef}
            srcDoc={enhancedHtml}
            className="bg-white rounded-lg shadow-2xl"
            style={{ aspectRatio: '16/9', maxWidth: '100%', maxHeight: '100%' }}
            title="Slide Preview"
          />
        </div>

        {/* Next button */}
        <button
          onClick={() => goToSlide(currentSlide + 1)}
          disabled={currentSlide >= slideCount - 1}
          aria-label="Next slide"
          className="p-2 rounded-full hover:bg-white/10 transition-colors disabled:opacity-20 flex-shrink-0"
        >
          <ChevronRight className="w-5 h-5 text-white" />
        </button>
      </div>

      {/* Slide counter */}
      <div className="text-center" style={{ height: '28px', lineHeight: '28px' }}>
        <span className="text-sm text-white/60 tabular-nums">{currentSlide + 1} / {slideCount}</span>
      </div>

      {/* Presenter notes — fixed height box, scrolls internally */}
      {currentNotes && (
        <div className="border-t border-gray-700 px-6 py-3" style={{ height: '180px', overflowY: 'scroll' }}>
          <h4 className="text-amber-400 text-xs font-semibold mb-1.5">{t('presenterNotes', contentLanguage)}</h4>
          <div className="text-white/80 text-sm whitespace-pre-wrap">
            {currentNotes.replace(/^PRESENTER NOTES:\s*/i, '')}
          </div>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// TopicThumb — first slide of a topic as a lazy thumbnail (library mosaic)
// ─────────────────────────────────────────────────────────────────────────────
const THUMB_ONLY_FIRST = '<style>svg[data-marpit-svg]:not(:first-of-type){display:none!important}html,body{margin:0;overflow:hidden;background:#fff}</style></head>'
function TopicThumb({ getHtml, title, onClick, badge }: { getHtml: () => Promise<string>; title: string; onClick?: () => void; badge?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [html, setHtml] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let cancelled = false
    const load = () => getHtml().then(h => { if (!cancelled) setHtml(h) }).catch(() => { if (!cancelled) setFailed(true) })
    if (typeof IntersectionObserver === 'undefined') { load(); return }
    const io = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { io.disconnect(); load() } }, { rootMargin: '400px 0px' })
    io.observe(el)
    return () => { cancelled = true; io.disconnect() }
  }, [getHtml])
  return (
    <div ref={ref} className="relative aspect-video w-full overflow-hidden rounded-lg bg-slate-100 ring-1 ring-black/5" onClick={onClick} role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined} onKeyDown={e => { if (onClick && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onClick() } }} aria-label={title}>
      {html ? (
        <iframe
          srcDoc={html.replace('</head>', THUMB_ONLY_FIRST)}
          title={title}
          className="pointer-events-none absolute left-0 top-0 bg-white"
          style={{ width: 960, height: 540, transform: 'scale(var(--thumb-scale, 0.25))', transformOrigin: 'top left' }}
        />
      ) : failed ? (
        <div className="absolute inset-0 flex items-center justify-center text-caption text-slate-400">—</div>
      ) : (
        <div className="absolute inset-0 animate-pulse bg-slate-200/70" aria-hidden />
      )}
      {badge}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Library Mode Component - Browse and preview content (two-panel with search)
// ─────────────────────────────────────────────────────────────────────────────
// The old library view, replaced by features/library/LibraryPage; kept until
// the phase 5 clean-up removes it.
void LibraryMode
function LibraryMode() {
  const { contentLibrary, loadContentLibrary, contentLanguage } = useWorkshopStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [sessions, setSessions] = useState<Array<{ id: string; name: string }>>([])
  const [expandedSessions, setExpandedSessions] = useState<Set<string>>(new Set())
  const [templatesCollapsed, setTemplatesCollapsed] = useState(true)
  const [previewTopic, setPreviewTopic] = useState<any | null>(null)
  // Mosaic: which module's slides fill the right panel (null = all modules as tiles).
  const [mosaicModule, setMosaicModule] = useState<string | null>(null)
  const isActivityTopic = (topic: any) => /^(Activity|Activité|Atividade)\b/i.test(topic?.title || '')
  const labelTheory = contentLanguage === 'fr' ? 'théorie' : contentLanguage === 'pt' ? 'teoria' : 'theory'
  const labelActivities = contentLanguage === 'fr' ? 'activités' : contentLanguage === 'pt' ? 'atividades' : 'activities'
  const [previewHtml, setPreviewHtml] = useState<string | null>(null)
  const [presenterNotes, setPresenterNotes] = useState<string[]>([])
  const [isLoadingPreview, setIsLoadingPreview] = useState(false)
  const { showToast } = useToast()
  // Slide selection for download — slides keyed by topic id, templates by file.
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [selectedTemplates, setSelectedTemplates] = useState<Set<string>>(new Set())
  const [templates, setTemplates] = useState<any[]>([])
  const [isExporting, setIsExporting] = useState(false)
  // Templates that depend on workshop settings — only meaningful in the workshop builder.
  const workshopOnlyTemplates = new Set(['objectives', 'expected_outputs'])

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleTemplate = (file: string) => {
    setSelectedTemplates(prev => {
      const next = new Set(prev)
      if (next.has(file)) next.delete(file)
      else next.add(file)
      return next
    })
  }

  const selectedCount = selected.size + selectedTemplates.size

  const exportSelection = async (format: 'pptx' | 'pdf') => {
    if (selectedCount === 0) return
    setIsExporting(true)
    try {
      const res = await fetch('/api/content/export/selection', {
        credentials: 'include',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicIds: Array.from(selected),
          templateFiles: Array.from(selectedTemplates),
          format,
          title: 'Slide selection',
          language: contentLanguage,
        }),
      })
      if (res.ok) {
        const data = await res.json()
        if (data.downloadUrl) window.open(data.downloadUrl, '_blank')
      } else {
        showToast(contentLanguage === 'fr' ? "Échec de l'export. Réessayez." : 'Export failed. Please try again.', 'error')
      }
    } catch (err) {
      console.error('Export failed:', err)
      showToast(contentLanguage === 'fr' ? "Échec de l'export. Réessayez." : 'Export failed. Please try again.', 'error')
    } finally {
      setIsExporting(false)
    }
  }

  useEffect(() => {
    fetch(`/api/content/sessions?language=${contentLanguage}`, { credentials: 'include' })
      .then(r => r.ok ? r.json() : [])
      .then((data) => {
        setSessions(data)
      })
      .catch(err => { console.warn('Failed to load sessions:', err); showToast(t('libraryLoadFailed', contentLanguage), 'error') })
  }, [contentLanguage])

  useEffect(() => {
    fetch(`/api/content/templates?language=${contentLanguage}`, { credentials: 'include' })
      .then(r => r.ok ? r.json() : [])
      .then(setTemplates)
      .catch(err => { console.warn('Failed to load templates:', err); showToast(t('libraryLoadFailed', contentLanguage), 'error') })
  }, [contentLanguage])

  const previewCache = useRef<Map<string, { html: string; notes: string[] }>>(new Map())
  // Rendered HTML for a topic, shared by the preview pane and the mosaic thumbnails.
  const getTopicHtml = React.useCallback(async (topic: any): Promise<string> => {
    const cacheKey = `${topic.id}_${contentLanguage}`
    const cached = previewCache.current.get(cacheKey)
    if (cached) return cached.html
    const response = await fetch(`/api/content/topic/${topic.id}?language=${contentLanguage}`, { credentials: 'include' })
    if (!response.ok) throw new Error('topic')
    const data = await response.json()
    const renderResponse = await fetch('/api/content/render', {
      credentials: 'include', method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markdown: data.content }),
    })
    if (!renderResponse.ok) throw new Error('render')
    const renderData = await renderResponse.json()
    previewCache.current.set(cacheKey, { html: renderData.html, notes: renderData.presenterNotes || [] })
    return renderData.html
  }, [contentLanguage])
  const thumbGetters = useRef<Map<string, () => Promise<string>>>(new Map())
  const thumbGetter = (topic: any) => {
    const key = `${topic.id}_${contentLanguage}`
    let g = thumbGetters.current.get(key)
    if (!g) { g = () => getTopicHtml(topic); thumbGetters.current.set(key, g) }
    return g
  }
  const searchInputRef = useRef<HTMLInputElement>(null)

  const loadTemplatePreview = async (tmpl: any) => {
    const synthetic = { id: `template-${tmpl.id}`, title: tmpl.name, slideCount: 1, _isTemplate: true }
    setPreviewTopic(synthetic)
    const cacheKey = `template_${tmpl.id}_${contentLanguage}`
    const cached = previewCache.current.get(cacheKey)
    if (cached) {
      setPreviewHtml(cached.html)
      setPresenterNotes(cached.notes)
      return
    }
    setPreviewHtml(null)
    setPresenterNotes([])
    setIsLoadingPreview(true)
    try {
      const response = await fetch(`/api/content/templates/${tmpl.id}?language=${contentLanguage}`, { credentials: 'include' })
      if (response.ok) {
        const data = await response.json()
        const markdown = data.content.replace(/\n---\s*$/, '')
        const renderResponse = await fetch('/api/content/render', {
          credentials: 'include',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ markdown }),
        })
        if (renderResponse.ok) {
          const renderData = await renderResponse.json()
          previewCache.current.set(cacheKey, { html: renderData.html, notes: renderData.presenterNotes || [] })
          setPreviewHtml(renderData.html)
          setPresenterNotes(renderData.presenterNotes || [])
        }
      }
    } catch (err) {
      console.error('Failed to load template preview:', err)
      showToast(t('previewFailed', contentLanguage), 'error')
    } finally {
      setIsLoadingPreview(false)
    }
  }

  useEffect(() => {
    if (contentLibrary.length === 0) {
      loadContentLibrary()
    }
  }, [contentLibrary.length, loadContentLibrary])

  const loadPreview = async (topic: any) => {
    setPreviewTopic(topic)

    const cacheKey = `${topic.id}_${contentLanguage}`
    const cached = previewCache.current.get(cacheKey)
    if (cached) {
      setPreviewHtml(cached.html)
      setPresenterNotes(cached.notes)
      return
    }

    setPreviewHtml(null)
    setIsLoadingPreview(true)
    setPresenterNotes([])
    try {
      const response = await fetch(`/api/content/topic/${topic.id}?language=${contentLanguage}`, { credentials: 'include' })
      if (response.ok) {
        const data = await response.json()
        const renderResponse = await fetch('/api/content/render', {
          credentials: 'include',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ markdown: data.content })
        })
        if (renderResponse.ok) {
          const renderData = await renderResponse.json()
          previewCache.current.set(cacheKey, {
            html: renderData.html,
            notes: renderData.presenterNotes || []
          })
          setPreviewHtml(renderData.html)
          setPresenterNotes(renderData.presenterNotes || [])
        }
      }
    } catch (err) {
      console.error('Failed to load preview:', err)
      showToast(t('previewFailed', contentLanguage), 'error')
    } finally {
      setIsLoadingPreview(false)
    }
  }

  // Preview an entire module — fetches all topics in the chosen variant,
  useEffect(() => {
    setPreviewTopic(null)
    setPreviewHtml(null)
    setPresenterNotes([])
  }, [contentLanguage])

  // moduleVariant[moduleId] = 'full' | 'condensed' for modules that have both.
  // Modules with only one variant ignore this map.
  const [moduleVariant, setModuleVariant] = useState<Map<string, 'full' | 'condensed'>>(new Map())

  // Build a flat list of all topics with their module info, then filter by search.
  // For modules that have both Full and Condensed variants (m4/m5/m6), show only the
  // currently-selected variant. The per-module toggle lives on the module sub-header
  // inside each expanded session.
  const allTopics = React.useMemo(() => {
    const items: Array<{ topic: any; module: any; variant: 'full' | 'condensed' | null }> = []
    for (const module of contentLibrary) {
      const full = module.fullTopics || []
      const condensed = module.condensedTopics || []
      const fallback = !full.length && !condensed.length ? (module.topics || []) : []
      const hasBoth = full.length > 0 && condensed.length > 0
      if (hasBoth) {
        const choice = moduleVariant.get(module.id) || 'full'
        const picked = choice === 'condensed' ? condensed : full
        for (const topic of picked) items.push({ topic, module, variant: choice })
      } else if (full.length > 0) {
        for (const topic of full) items.push({ topic, module, variant: null })
      } else if (condensed.length > 0) {
        for (const topic of condensed) items.push({ topic, module, variant: 'condensed' })
      }
      for (const topic of fallback) items.push({ topic, module, variant: null })
    }
    return items
  }, [contentLibrary, moduleVariant])

  const filteredTopics = React.useMemo(() => {
    if (!searchQuery.trim()) return allTopics
    const q = searchQuery.toLowerCase()
    return allTopics.filter(item =>
      item.topic.title.toLowerCase().includes(q) ||
      item.module.name.toLowerCase().includes(q)
    )
  }, [allTopics, searchQuery])

  // Group filtered topics by module for display
  const groupedByModule = React.useMemo(() => {
    const groups: Array<{ module: any; items: typeof filteredTopics }> = []
    const moduleMap = new Map<string, typeof filteredTopics>()
    for (const item of filteredTopics) {
      if (!moduleMap.has(item.module.id)) {
        moduleMap.set(item.module.id, [])
      }
      moduleMap.get(item.module.id)!.push(item)
    }
    for (const module of contentLibrary) {
      const items = moduleMap.get(module.id)
      if (items && items.length > 0) {
        groups.push({ module, items })
      }
    }
    return groups
  }, [filteredTopics, contentLibrary])

  // Group modules under curriculum sessions. Within each session, slides are
  // split into theory[] and activities[] by title prefix (Activity / Activité / Atividade).
  const sessionGroups = React.useMemo(() => {
    const isActivity = (topic: any) =>
      /^(activity|activité|atividade)\s*:/i.test(topic.title || '')
    type ModuleSlides = {
      module: any
      theory: typeof filteredTopics
      activities: typeof filteredTopics
    }
    // One group per module, named the same way as the Add content drawer
    // (M4 · Data Quality Assessment), so the library reads the same everywhere.
    void sessions
    return groupedByModule
      .map(g => {
        const theory = g.items.filter(it => !isActivity(it.topic))
        const activities = g.items.filter(it => isActivity(it.topic))
        const mods: ModuleSlides[] = [{ module: g.module, theory, activities }]
        return { id: String(g.module.id), name: g.module.name, modules: mods, theoryCount: theory.length, activityCount: activities.length }
      })
      .filter(s => s.theoryCount + s.activityCount > 0)
  }, [groupedByModule, sessions, contentLanguage])

  if (contentLibrary.length === 0) {
    // Skeleton — left panel module rows, right panel empty hint
    return (
      <div className="h-full flex bg-slate-50 min-h-0">
        <div className="w-96 bg-white border-r border-slate-200 p-4 space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex items-center gap-2 py-2 animate-pulse">
              <div className="w-3.5 h-3.5 bg-slate-200 rounded" />
              <div className="h-3 bg-slate-200 rounded flex-1" style={{ width: `${50 + (i % 4) * 12}%` }} />
              <div className="h-3 w-6 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
        <div className="flex-1 flex items-center justify-center bg-slate-100">
          <div className="text-center text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
            <p className="text-body-sm">{t('loadingContentLibrary', contentLanguage)}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex bg-slate-50 min-h-0">
      {/* Left panel — search + module/topic list */}
      <div className="w-96 bg-white border-r border-slate-200 flex flex-col flex-shrink-0">
        {/* Search bar */}
        <div className="px-4 py-3 border-b border-slate-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" aria-hidden />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={contentLanguage === 'fr' ? 'Rechercher des sujets…' : 'Search topics…'}
              className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-lg text-body-sm placeholder-slate-400 focus:outline-none focus:border-fastr-secondary focus:ring-2 focus:ring-fastr-secondary/20"
            />
            {searchQuery && (
              <button
                onClick={() => { setSearchQuery(''); searchInputRef.current?.focus() }}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-700 rounded"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {searchQuery && (
            <p className="text-caption text-slate-500 mt-2">
              {filteredTopics.length} {filteredTopics.length === 1 ? t('result', contentLanguage) : t('results', contentLanguage)}
            </p>
          )}
        </div>

        {/* Module/topic list */}
        <div className="flex-1 overflow-y-auto py-2">
          {groupedByModule.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-body-sm">
              {t('noResultsFound', contentLanguage)}
            </div>
          ) : (
            sessionGroups.map((sessionGroup) => {
              const isSearching = searchQuery.trim().length > 0
              const isExpanded = isSearching || expandedSessions.has(sessionGroup.id)
              const labelTheory = contentLanguage === 'fr' ? 'théorie' : contentLanguage === 'pt' ? 'teoria' : 'theory'
              const labelActivities = contentLanguage === 'fr' ? 'activités' : contentLanguage === 'pt' ? 'atividades' : 'activities'
              const headerTheory = contentLanguage === 'fr' ? 'Théorie' : contentLanguage === 'pt' ? 'Teoria' : 'Theory'
              const headerActivities = contentLanguage === 'fr' ? 'Activités' : contentLanguage === 'pt' ? 'Atividades' : 'Activities'
              const renderSlideRow = ({ topic, variant }: { topic: any; variant: 'full' | 'condensed' | null }) => {
                const isChecked = selected.has(topic.id)
                return (
                  <div
                    key={topic.id}
                    className={`w-full flex items-center transition-colors ${
                      previewTopic?.id === topic.id
                        ? 'bg-fastr-light border-l-2 border-l-fastr-primary'
                        : 'hover:bg-slate-50 border-l-2 border-l-transparent'
                    }`}
                  >
                    <button
                      onClick={() => toggleSelect(topic.id)}
                      aria-pressed={isChecked}
                      aria-label={contentLanguage === 'fr' ? 'Sélectionner la diapositive' : 'Select slide'}
                      className="flex-shrink-0 pl-4 pr-1 py-1.5 text-slate-400 hover:text-fastr-primary focus-ring"
                    >
                      {isChecked
                        ? <Check className="w-4 h-4 text-fastr-primary" />
                        : <Square className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => loadPreview(topic)}
                      className={`flex-1 min-w-0 text-left pl-1 pr-3 py-1.5 flex items-center gap-2 focus-ring ${
                        previewTopic?.id === topic.id ? 'text-fastr-primary' : ''
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-body-sm text-slate-800 truncate leading-tight">{topic.title}</div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-caption text-slate-500">{topic.slideCount} {t('slides', contentLanguage)}</span>
                          {variant === 'condensed' && (
                            <span className="inline-flex items-center rounded-pill px-1.5 py-0 text-[10px] font-semibold uppercase tracking-wide bg-amber-50 text-amber-700">{t('condensed', contentLanguage)}</span>
                          )}
                        </div>
                      </div>
                    </button>
                  </div>
                )
              }
              return (
                <div key={sessionGroup.id} className="mb-0.5">
                  <button
                    onClick={() => {
                      const next = new Set(expandedSessions)
                      if (next.has(sessionGroup.id)) next.delete(sessionGroup.id)
                      else next.add(sessionGroup.id)
                      setExpandedSessions(next)
                      setMosaicModule(sessionGroup.id)
                      setPreviewTopic(null)
                    }}
                    className="w-full text-left px-4 py-2 flex items-center gap-2 bg-slate-50 hover:bg-slate-100 transition-colors border-y border-slate-200 focus-ring"
                  >
                    <ChevronRight className={`w-3.5 h-3.5 text-slate-500 flex-shrink-0 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                    <span className="text-body-sm font-semibold text-slate-800 flex-1 truncate">{sessionGroup.name}</span>
                    <span className="text-caption text-slate-500 flex items-center gap-2 flex-shrink-0">
                      {sessionGroup.theoryCount > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <span className="font-semibold text-slate-700">{sessionGroup.theoryCount}</span>
                          <span>{labelTheory}</span>
                        </span>
                      )}
                      {sessionGroup.theoryCount > 0 && sessionGroup.activityCount > 0 && <span className="text-slate-300">·</span>}
                      {sessionGroup.activityCount > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <span className="font-semibold text-amber-700">{sessionGroup.activityCount}</span>
                          <span>{labelActivities}</span>
                        </span>
                      )}
                    </span>
                  </button>
                  {isExpanded && (
                    <div className="grid grid-cols-2 gap-0 border-b border-slate-100 bg-white">
                      {/* Theory column */}
                      <div className="border-r border-slate-100 min-h-[40px]">
                        <div className="px-4 py-1.5 text-[10px] uppercase tracking-wide font-semibold text-slate-500 bg-slate-50/50 border-b border-slate-100">
                          {headerTheory} <span className="text-slate-400 font-normal">({sessionGroup.theoryCount})</span>
                        </div>
                        {sessionGroup.modules.flatMap(({ module, theory }) => {
                          if (theory.length === 0) return []
                          const hasBoth = (module.fullTopics?.length || 0) > 0 && (module.condensedTopics?.length || 0) > 0
                          const currentVariant = moduleVariant.get(module.id) || 'full'
                          return [
                            <div key={`${module.id}-th-h`} className="flex items-center gap-2 px-4 pt-2 pb-0.5">
                              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 flex-1 truncate">{module.name}</span>
                              {hasBoth && (
                                <div className="flex items-center gap-0.5 rounded bg-slate-100 p-0.5">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      setModuleVariant(prev => { const next = new Map(prev); next.set(module.id, 'full'); return next })
                                    }}
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide transition-colors ${
                                      currentVariant === 'full' ? 'bg-white text-fastr-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'
                                    }`}
                                  >
                                    {contentLanguage === 'fr' ? 'Complet' : contentLanguage === 'pt' ? 'Completo' : 'Full'}
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      setModuleVariant(prev => { const next = new Map(prev); next.set(module.id, 'condensed'); return next })
                                    }}
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide transition-colors ${
                                      currentVariant === 'condensed' ? 'bg-white text-amber-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                                    }`}
                                  >
                                    {contentLanguage === 'fr' ? 'Condensé' : contentLanguage === 'pt' ? 'Condensado' : 'Cond.'}
                                  </button>
                                </div>
                              )}
                            </div>,
                            ...theory.map(it => renderSlideRow(it as any)),
                          ]
                        })}
                        {sessionGroup.theoryCount === 0 && (
                          <div className="px-4 py-3 text-caption text-slate-300 italic">—</div>
                        )}
                      </div>
                      {/* Activities column */}
                      <div className="min-h-[40px]">
                        <div className="px-4 py-1.5 text-[10px] uppercase tracking-wide font-semibold text-amber-700 bg-amber-50/30 border-b border-amber-100">
                          {headerActivities} <span className="text-amber-600/70 font-normal">({sessionGroup.activityCount})</span>
                        </div>
                        {sessionGroup.modules.flatMap(({ module, activities }) => (
                          activities.length === 0 ? [] : [
                            <div key={`${module.id}-ac-h`} className="px-4 pt-2 pb-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">{module.name}</div>,
                            ...activities.map(it => renderSlideRow(it as any)),
                          ]
                        ))}
                        {sessionGroup.activityCount === 0 && (
                          <div className="px-4 py-3 text-caption text-slate-300 italic">—</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )
            })
          )}

          {/* Templates & structure — consolidated from the old export page */}
          {templates.length > 0 && (() => {
            const tplOpen = searchQuery.trim().length > 0 || !templatesCollapsed
            return (
              <div className="mb-1">
                <button
                  onClick={() => setTemplatesCollapsed(!templatesCollapsed)}
                  className="w-full text-left px-4 py-1.5 flex items-center gap-2 bg-slate-50 hover:bg-slate-100 transition-colors border-y border-slate-200 focus-ring"
                >
                  {tplOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                  )}
                  <span className="text-[11px] uppercase tracking-wide font-semibold text-slate-600 flex-1">
                    {contentLanguage === 'fr' ? 'Modèles et structure' : 'Templates & structure'}
                  </span>
                </button>
                {tplOpen && templates.map((category: any) => {
                  const tpls = (category.templates || []).filter((tp: any) => !workshopOnlyTemplates.has(tp.id))
                  if (!tpls.length) return null
                  return (
                    <div key={category.id} className="mb-0.5">
                      <div className="px-4 pl-8 py-1.5 text-[11px] uppercase tracking-wide font-semibold text-slate-400">{category.name}</div>
                      {tpls.map((tmpl: any) => {
                        const isChecked = selectedTemplates.has(tmpl.file)
                        const tplPreviewId = `template-${tmpl.id}`
                        return (
                          <div
                            key={tmpl.id}
                            className={`w-full flex items-center transition-colors ${
                              previewTopic?.id === tplPreviewId
                                ? 'bg-fastr-light border-l-2 border-l-fastr-primary'
                                : 'hover:bg-slate-50 border-l-2 border-l-transparent'
                            }`}
                          >
                            <button
                              onClick={() => toggleTemplate(tmpl.file)}
                              aria-pressed={isChecked}
                              aria-label={contentLanguage === 'fr' ? 'Sélectionner le modèle' : 'Select template'}
                              className="flex-shrink-0 pl-5 pr-1 py-2 text-slate-400 hover:text-fastr-primary focus-ring"
                            >
                              {isChecked
                                ? <Check className="w-4 h-4 text-fastr-primary" />
                                : <Square className="w-4 h-4" />}
                            </button>
                            <button
                              onClick={() => loadTemplatePreview(tmpl)}
                              className={`flex-1 min-w-0 text-left pl-1 pr-4 py-2 flex items-center gap-3 focus-ring ${
                                previewTopic?.id === tplPreviewId ? 'text-fastr-primary' : ''
                              }`}
                            >
                              <div className="flex-1 min-w-0">
                                <div className="text-body-sm text-slate-800 truncate">{tmpl.name}</div>
                                {tmpl.preview && <div className="text-caption text-slate-500 truncate mt-0.5">{tmpl.preview}</div>}
                              </div>
                              <Eye className="w-4 h-4 text-slate-300 flex-shrink-0" aria-hidden />
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )
                })}
              </div>
            )
          })()}
        </div>

        {/* Selection footer — download the ticked slides */}
        {selectedCount > 0 && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 flex-shrink-0 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-body-sm font-semibold text-slate-800">
                {selectedCount} {contentLanguage === 'fr' ? 'sélectionné(s)' : 'selected'}
              </span>
              <button
                onClick={() => { setSelected(new Set()); setSelectedTemplates(new Set()) }}
                className="text-caption text-slate-500 hover:text-slate-800 focus-ring rounded"
              >
                {contentLanguage === 'fr' ? 'Effacer' : 'Clear'}
              </button>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => exportSelection('pptx')}
                disabled={isExporting}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-fastr-primary text-white text-body-sm font-semibold hover:bg-fastr-primary/90 disabled:opacity-50 focus-ring"
              >
                {isExporting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                PPTX
              </button>
              <button
                onClick={() => exportSelection('pdf')}
                disabled={isExporting}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-slate-300 text-slate-700 text-body-sm font-semibold hover:bg-slate-50 disabled:opacity-50 focus-ring"
              >
                PDF
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right panel — slide preview */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {isLoadingPreview ? (
          <div className="flex-1 flex items-center justify-center bg-slate-900 text-white/70">
            <div className="text-center">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2" />
              <p className="text-body-sm">{t('loadingPreview', contentLanguage)}</p>
            </div>
          </div>
        ) : previewHtml ? (
          <>
            <div className="px-6 py-3 border-b border-slate-200 bg-white flex-shrink-0 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-slate-400" aria-hidden />
              <button
                onClick={() => setPreviewTopic(null)}
                className="btn-ghost -ml-2"
                title={t('back', contentLanguage)}
                aria-label={t('back', contentLanguage)}
              >
                <ArrowLeft className="w-4 h-4" aria-hidden />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-body font-semibold text-slate-900 m-0 truncate">{previewTopic?.title}</h3>
                  {previewTopic?._isModule && (
                    <span className="inline-flex items-center rounded-pill px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide bg-fastr-light text-fastr-primary">
                      {previewTopic._variant === 'condensed' ? t('condensed', contentLanguage) : t('fullModule', contentLanguage)}
                    </span>
                  )}
                </div>
              </div>
              <span className="text-caption text-slate-500">{previewTopic?.slideCount} {t('slides', contentLanguage)}</span>
            </div>
            <div className="flex-1 min-h-0 bg-slate-900">
              <SlidePreview html={previewHtml} notes={presenterNotes} contentLanguage={contentLanguage} />
            </div>
          </>
        ) : (() => {
          const current = mosaicModule ? sessionGroups.find(g => g.id === mosaicModule) : null
          if (current) {
            const items = current.modules.flatMap(m => [...m.theory, ...m.activities])
            return (
              <div className="flex-1 min-h-0 overflow-y-auto bg-slate-100" style={{ ['--thumb-scale' as string]: '0.25' } as React.CSSProperties}>
                <div className="sticky top-0 z-10 flex items-center gap-3 px-6 py-3 bg-white/95 backdrop-blur border-b border-slate-200">
                  <button onClick={() => setMosaicModule(null)} className="btn-ghost -ml-2" title={t('allModules', contentLanguage)} aria-label={t('allModules', contentLanguage)}>
                    <ArrowLeft className="w-4 h-4" aria-hidden />
                  </button>
                  <h3 className="text-body font-semibold text-slate-900 m-0 truncate flex-1">{current.name}</h3>
                  <span className="text-caption text-slate-500">{items.length} {t('slides', contentLanguage)}</span>
                </div>
                <div className="grid gap-4 p-6" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
                  {items.map(it => (
                    <div key={it.topic.id} className="group text-left">
                      <TopicThumb getHtml={thumbGetter(it.topic)} title={it.topic.title} onClick={() => loadPreview(it.topic)}
                        badge={isActivityTopic(it.topic) ? <span className="absolute left-2 top-2 rounded-pill bg-amber-500 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">{labelActivities}</span> : undefined} />
                      <div className="mt-2 flex items-start justify-between gap-2">
                        <span className="text-body-sm font-medium text-slate-800 leading-snug line-clamp-2">{it.topic.title}</span>
                        <span className="text-caption text-slate-500 flex-shrink-0">{it.topic.slideCount}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          }
          return (
            <div className="flex-1 min-h-0 overflow-y-auto bg-slate-100" style={{ ['--thumb-scale' as string]: '0.25' } as React.CSSProperties}>
              <div className="grid gap-4 p-6" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
                {sessionGroups.map(g => {
                  const first = g.modules.flatMap(m => [...m.theory, ...m.activities])[0]
                  return (
                    <button key={g.id} onClick={() => setMosaicModule(g.id)} className="group text-left rounded-xl bg-white border border-slate-200 ring-1 ring-black/5 p-3 hover:border-fastr-primary hover:shadow-md transition-all focus-ring">
                      {first ? <TopicThumb getHtml={thumbGetter(first.topic)} title={g.name} /> : <div className="aspect-video rounded-lg bg-slate-100" />}
                      <div className="mt-3 text-body-sm font-semibold text-slate-900 leading-snug">{g.name}</div>
                      <div className="mt-1 text-caption text-slate-500">
                        {g.theoryCount} {labelTheory}{g.activityCount > 0 ? ` · ${g.activityCount} ${labelActivities}` : ''}
                      </div>
                    </button>
                  )
                })}
                {sessionGroups.length === 0 && (
                  <p className="text-body-sm text-slate-500">{t('clickToPreview', contentLanguage)}</p>
                )}
              </div>
            </div>
          )
        })()}
      </div>
    </div>
  )
}

function App() {
  const {
    currentWorkshopId,
    workshops,
    loadWorkshops,
    loadContentLibrary,
    contentLanguage,
    setContentLanguage,
    selectWorkshop,
    isLoading,
  } = useWorkshopStore()
  const { showToast } = useToast()

  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [isLoggingIn, setIsLoggingIn] = useState(false)

  // Check auth status on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/auth/status', { credentials: 'include' })
        const data = await res.json()
        setIsAuthenticated(data.authenticated)
      } catch {
        setIsAuthenticated(false)
      } finally {
        setIsCheckingAuth(false)
      }
    }
    checkAuth()
  }, [])

  // Handle login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoggingIn(true)
    setLoginError('')
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password: loginPassword }),
      })
      if (res.ok) {
        setIsAuthenticated(true)
        setLoginPassword('')
      } else {
        setLoginError(t('invalidPassword', contentLanguage))
      }
    } catch {
      setLoginError(t('failedToConnect', contentLanguage))
    } finally {
      setIsLoggingIn(false)
    }
  }

  // Handle logout
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
    } catch {
      // Ignore
    }
    setIsAuthenticated(false)
  }

  // App mode - starts with mode selector
  const [appMode, setAppMode] = useState<AppMode>('select')

  const [libraryView, setLibraryView] = useState<'browse' | 'handouts'>('browse')
  const [showPreview, setShowPreview] = useState(false)
  const [showExportMenu, setShowExportMenu] = useState(false)
  const [showNewDeckMenu, setShowNewDeckMenu] = useState(false)
  const [isBuilding, setIsBuilding] = useState(false)
  const [preflight, setPreflight] = useState<{ result: PreflightResult | null; loading: boolean; pendingFormat: 'html' | 'pdf' | 'pptx' | null } | null>(null)
  const [showNewDeck, setShowNewDeck] = useState(false)
  const [newDeckStart, setNewDeckStart] = useState<StartFrom>('template')
  const [newDeckCopyFrom, setNewDeckCopyFrom] = useState<WorkshopInfo | null>(null)
  // A deck-check finding to open in the workspace
  const [jumpTo, setJumpTo] = useState<{ sessionId?: string; slideIndex?: number } | null>(null)
  const [exportJob, setExportJob] = useState<{ format: 'html' | 'pdf' | 'pptx'; startedAt: number; controller: AbortController } | null>(null)
  // Sidebar: collapsed to an icon rail inside the builder unless the user chose otherwise.
  const [sidebarPref, setSidebarPref] = useState<boolean | null>(() => {
    try { const v = localStorage.getItem('fastr-sidebar-collapsed'); return v === null ? null : v === '1' } catch { return null }
  })
  const sidebarCollapsed = sidebarPref ?? (appMode === 'workshop' || appMode === 'import')
  const toggleSidebar = () => {
    const next = !sidebarCollapsed
    setSidebarPref(next)
    try { localStorage.setItem('fastr-sidebar-collapsed', next ? '1' : '0') } catch { /* private mode */ }
  }
  const { urlPending } = useUrlSync({
    enabled: isAuthenticated,
    loading: isLoading,
    appMode, setAppMode,
    currentWorkshopId, selectWorkshop,
    showPreview, setShowPreview,
    onWorkshopNotFound: () => {
      showToast(t('openFailed', contentLanguage), 'error')
      setAppMode('select')
      window.history.replaceState({}, '', '/')
    },
  })


  // Get store actions
  const { createWorkshop, deleteWorkshop, cloneWorkshop } = useWorkshopStore()

  // Ctrl/Cmd+Z undoes the last deck change, except while typing in a field
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== 'z') return
      const el = e.target as HTMLElement | null
      if (el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))) return
      const store = useWorkshopStore.getState()
      if (!store.canUndo()) return
      e.preventDefault()
      store.undo()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Load data only after authentication
  useEffect(() => {
    if (isAuthenticated) {
      loadWorkshops()
      loadContentLibrary()
    }
  }, [isAuthenticated])

  // Show workshop selector if no workshop is selected (only in workshop mode).
  // Skip while loading — selectWorkshop is async and currentWorkshopId is still
  // null during fetch.
  useEffect(() => {
    // A workshop named in the URL is still being fetched: no selector.
    if (appMode === 'workshop' && !currentWorkshopId && !isLoading && !urlPending.current) {
      setAppMode('select')
    }
  }, [currentWorkshopId, workshops, appMode, isLoading])

  // Close export menu when clicking outside
  useEffect(() => {
    const handleClick = () => setShowExportMenu(false)
    if (showExportMenu) {
      document.addEventListener('click', handleClick)
      return () => document.removeEventListener('click', handleClick)
    }
  }, [showExportMenu])

  // Close new-deck menu when clicking outside
  useEffect(() => {
    const handleClick = () => setShowNewDeckMenu(false)
    if (showNewDeckMenu) {
      document.addEventListener('click', handleClick)
      return () => document.removeEventListener('click', handleClick)
    }
  }, [showNewDeckMenu])








  // Shared: convert AI response → config + create workshop
  const buildWorkshopFromAIResponse = async (data: any): Promise<string | null> => {
    const workshopId = data._id || makeWorkshopId(data.country, workshops)
    const isFr = data.language === 'fr'

    const ts = Date.now()
    const schedule: any = {
      days: data.days || 3,
      day_titles: {},
      day_start_times: {},
      day_end_times: {},
    }

    const aiDayStartTimes: Record<string, string> = data.day_start_times || {}
    const aiDayEndTimes: Record<string, string> = data.day_end_times || {}
    const defaultStartTime = data.day_start_time || '09:00'
    const defaultEndTime = data.day_end_time || '17:00'

    for (let d = 1; d <= (data.days || 3); d++) {
      schedule.day_start_times[d] = aiDayStartTimes[d] || aiDayStartTimes[String(d)] || defaultStartTime
      schedule.day_end_times[d] = aiDayEndTimes[d] || aiDayEndTimes[String(d)] || defaultEndTime
      schedule.day_titles[d] = ''

      const aiDaySessions = data.schedule?.[`day${d}`] || []
      const sessions: any[] = []
      let sessionNum = 1

      if (d === 1) {
        sessions.push(
          { _id: `title-${ts}`, session: data.name || (isFr ? 'Atelier FASTR' : 'FASTR Workshop'), type: 'day_title', slides: ['title_slide.md'], duration: 0 },
          { _id: `welcome-${ts}`, session: isFr ? 'Remarques d\'ouverture' : 'Welcome and Opening Remarks', slides: ['welcome_slide.md'], duration: 10 },
          { _id: `intro-${ts}`, session: isFr ? 'Présentations' : 'Introductions', slides: ['introductions_slide.md'], duration: 15 },
          { _id: `agenda1-${ts}`, session: isFr ? 'Agenda Jour 1' : 'Day 1 Agenda', type: 'section', duration: 5 },
          { _id: `obj-${ts}`, session: isFr ? 'Objectifs de l\'atelier' : 'Workshop Objectives', slides: ['objectives_slide.md'], duration: 5 },
          { _id: `exp-${ts}`, session: isFr ? 'Attentes' : 'Expectations', slides: ['expectations_slide.md'], duration: 15 },
          { _id: `outputs-${ts}`, session: isFr ? 'Résultats attendus' : 'Expected Outputs', slides: ['expected_outputs_slide.md'], duration: 5 }
        )
      } else {
        sessions.push(
          { _id: `daytitle-${d}-${ts}`, session: isFr ? `Jour ${d}` : `Day ${d}`, type: 'day_title', slides: ['day_title.md'], duration: 0 },
          { _id: `recap-${d}-${ts}`, session: isFr ? `Récapitulatif : Jour ${d - 1}` : `Recap: Day ${d - 1}`, type: 'day_recap', duration: 10 },
          { _id: `agenda-${d}-${ts}`, session: isFr ? `Agenda Jour ${d}` : `Day ${d} Agenda`, type: 'section', duration: 5 }
        )
      }

      const optionalSessions: any[] = []
      for (const aiSession of aiDaySessions) {
        const sessionObj: any = {
          _id: `session-${d}-${sessionNum++}-${ts}`,
          session: aiSession.session,
          duration: aiSession.duration || 60,
        }

        if (aiSession.module) {
          sessionObj.module = aiSession.module
          sessionObj.version = aiSession.version
        } else if (aiSession.type === 'break') {
          sessionObj._id = `break-${d}-${sessionNum}-${ts}`
          sessionObj.type = 'break'
          sessionObj.duration = aiSession.duration || 15
        } else if (aiSession.type === 'custom') {
          // A titled divider slide, not an empty placeholder session
          sessionObj._id = `custom-${d}-${sessionNum}-${ts}`
          sessionObj.slides = ['section_divider.md']
          sessionObj.duration = aiSession.duration || 30
        }

        if (aiSession.optional) {
          sessionObj.optional = true
          optionalSessions.push(sessionObj)
        } else {
          sessions.push(sessionObj)
        }
      }

      sessions.push({
        _id: `dayend-${d}-${ts}`,
        session: isFr ? `Fin du Jour ${d}` : `End of Day ${d}`,
        type: 'day_end',
        slides: ['day_end.md'],
        duration: 5,
      })

      if (optionalSessions.length > 0) {
        sessions.push(...optionalSessions)
      }

      schedule[`day${d}`] = sessions
    }

    const config = {
      workshop: {
        name: data.name || 'FASTR Workshop',
        title: data.title || '',
        subtitle: data.subtitle || '',
        country: data.country || '',
        location: data.location || '',
        date: data.date || '',
        start_date: data.start_date || '',
        end_date: data.end_date || '',
        facilitators: data.facilitators || '',
        objectives: data.objectives || '',
        expected_outputs: data.expected_outputs || '',
        countryCode: data.countryCode || undefined,
        language: (data.language === 'french' ? 'fr' : data.language === 'portuguese' ? 'pt' : (['en', 'fr', 'pt'].includes(data.language) ? data.language : 'en')),
      },
      schedule,
      content: {
        modules: data.modules || [],
        custom_slides: [],
      },
    }

    if (data.language === 'fr' || data.language === 'french') {
      setContentLanguage('fr')
    }

    if (data._warnings && Array.isArray(data._warnings) && data._warnings.length > 0) {
      // Name what was dropped: the generic "some content did not fit" hid which
      // requested modules were missing from the generated agenda.
      setTimeout(() => {
        showToast(`${t('scheduleOverflowWarning', contentLanguage)} ${data._warnings.join(' ')}`, 'info')
      }, 500)
    }

    try {
      await createWorkshop(workshopId, config)
    } catch (err: any) {
      showToast(err?.message || t('createFailed', contentLanguage), 'error')
      return null
    }
    return workshopId
  }

  // Open a deck in the workspace
  const openDeck = (id: string) => {
    selectWorkshop(id).catch((err: any) => showToast(err?.message || t('openFailed', contentLanguage), 'error'))
    setAppMode('workshop')
  }

  // New deck dialog, "Describe it to the AI": the dialog's language, country,
  // name and dates win over what the AI infers from the text.
  const generateDeckWithAI = async (
    b: NewDeckBasics,
    prompt: string,
    answers?: { question: string; answer: string }[],
  ): Promise<AIStep> => {
    const context = [
      `Deck language: ${b.language === 'fr' ? 'French' : 'English'}`,
      b.countryName ? `Country: ${b.countryName}` : '',
      `Number of days: ${b.days}`,
    ].filter(Boolean).join('\n')
    const body: any = { prompt: `${prompt}\n\n${context}` }
    if (answers?.length) body.clarifications = answers
    const response = await fetch('/api/ai/generate-workshop', {
      credentials: 'include',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!response.ok) {
      const err = await response.json().catch(() => ({}))
      throw new Error(err.error || `HTTP ${response.status}`)
    }
    const data = await response.json()
    if (data.needsClarification && data.questions?.length) return { questions: data.questions }
    const id = await buildWorkshopFromAIResponse({
      ...data,
      _id: makeDeckId(b.name, workshops),
      name: b.name,
      language: b.language,
      country: b.countryName || data.country || '',
      countryCode: b.countryCode || undefined,
      location: b.location || data.location || '',
      start_date: b.start_date || data.start_date || '',
      end_date: b.end_date || data.end_date || '',
      days: data.days || b.days,
    })
    if (!id) throw new Error(t('createFailed', contentLanguage))
    return { id }
  }




  // Build deck
  // Deck health check gates export: run preflight first; if it finds anything,
  // show the dialog (blocking only on errors — warnings can Export anyway).
  const handleBuild = async (format: 'html' | 'pdf' | 'pptx') => {
    if (!currentWorkshopId) return
    setShowExportMenu(false)
    setPreflight({ result: null, loading: true, pendingFormat: format })
    try {
      await useWorkshopStore.getState().flushSave()
      const result = await exportAPI.preflight(currentWorkshopId)
      if (result.findings.length === 0) {
        setPreflight(null)
        await doExport(format)
      } else {
        setPreflight({ result, loading: false, pendingFormat: format })
      }
    } catch (error: any) {
      setPreflight(null)
      showToast(`Deck check failed: ${error.message}`, 'error')
    }
  }

  // Standalone "Check deck" — informational, no export queued.
  const handleCheckDeck = async () => {
    if (!currentWorkshopId) return
    setShowExportMenu(false)
    setPreflight({ result: null, loading: true, pendingFormat: null })
    try {
      await useWorkshopStore.getState().flushSave()
      const result = await exportAPI.preflight(currentWorkshopId)
      setPreflight({ result, loading: false, pendingFormat: null })
    } catch (error: any) {
      setPreflight(null)
      showToast(`Deck check failed: ${error.message}`, 'error')
    }
  }

  // Export runs server-side as one request. The dialog shows what is happening,
  // how long it has been running, and lets the user cancel (aborts the request).
  // A hard timeout stops a hung render instead of spinning forever.
  const EXPORT_TIMEOUT_MS = 5 * 60 * 1000
  const doExport = async (format: 'html' | 'pdf' | 'pptx') => {
    if (!currentWorkshopId) return
    setIsBuilding(true)
    const controller = new AbortController()
    setExportJob({ format, startedAt: Date.now(), controller })
    const timer = setTimeout(() => controller.abort('timeout'), EXPORT_TIMEOUT_MS)

    try {
      const response = await fetch(`/api/export/${currentWorkshopId}/${format}`, {
        method: 'POST', credentials: 'include', signal: controller.signal,
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || `${t('exportFailed', contentLanguage)} (${response.status})`)
      }
      window.open(`/api/export/${currentWorkshopId}/download/${format}`, '_blank')
      showToast(t('exportReady', contentLanguage), 'success')
    } catch (error: any) {
      if (controller.signal.aborted) {
        const timedOut = controller.signal.reason === 'timeout'
        showToast(t(timedOut ? 'exportTimedOut' : 'exportCancelled', contentLanguage), timedOut ? 'error' : 'info')
      } else {
        showToast(`${t('exportFailed', contentLanguage)}: ${error.message}`, 'error')
      }
    } finally {
      clearTimeout(timer)
      setExportJob(null)
      setIsBuilding(false)
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Auth Loading State
  // ─────────────────────────────────────────────────────────────────────────
  if (isCheckingAuth) {
    return (
      <div className="h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-fastr-primary animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Login Page
  // ─────────────────────────────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <div className="h-screen bg-fastr-primary-dark flex items-center justify-center p-8">
        <div className="w-full max-w-[400px]">
          <h1 className="font-display text-[30px] leading-tight font-bold text-white m-0 mb-6">FASTR Deck Builder</h1>
          <form onSubmit={handleLogin} className="bg-white rounded-md p-6 grid gap-4">
            <div>
              <label htmlFor="password" className="block text-body-sm font-semibold text-fastr-ink mb-1.5">
                {t('teamPassword', contentLanguage)}
              </label>
              <input
                type="password"
                id="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full min-h-[44px] bg-white border border-[#C9BFB4] rounded-md px-3 text-body text-slate-900 focus:outline-none focus:border-fastr-secondary focus:ring-2 focus:ring-fastr-secondary/30"
                autoFocus
              />
            </div>

            {loginError && (
              <p role="alert" className="m-0 text-body-sm text-[#C53030]">{loginError}</p>
            )}

            <button
              type="submit"
              disabled={isLoggingIn || !loginPassword}
              className="btn-primary w-full min-h-[44px] justify-center"
            >
              {isLoggingIn ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" aria-hidden />
                  {t('signingIn', contentLanguage)}
                </>
              ) : (
                t('signIn', contentLanguage)
              )}
            </button>
          </form>
        </div>
      </div>
    )
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Shell wrapper — every authenticated, non-modal screen uses this layout
  // ─────────────────────────────────────────────────────────────────────────
  function renderShell(args: {
    section: string
    breadcrumb?: string
    searchPlaceholder?: string
    primaryAction?: React.ReactNode
    topbarActions?: React.ReactNode
    hideTopBar?: boolean
    children: React.ReactNode
  }) {
    return (
      <AppShell
        activeNav={mapModeToNav(appMode)}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={toggleSidebar}
        collapseLabel={t('collapseSidebar', contentLanguage)}
        expandLabel={t('expandSidebar', contentLanguage)}
        hideTopBar={args.hideTopBar}
        onNavChange={(id) => {
          if (id === 'workshops') setAppMode('select')
          else if (id === 'library') setAppMode('library')
          else if (id === 'settings') setAppMode('settings')
        }}
        language={contentLanguage}
        onLanguageChange={setContentLanguage}
        signOutLabel={t('signOut', contentLanguage)}
        onSignOut={handleLogout}
        workshopsLabel={t('navWorkshops', contentLanguage)}
        libraryLabel={t('navLibrary', contentLanguage)}
        settingsLabel={t('navSettings', contentLanguage)}
        section={args.section}
        breadcrumb={args.breadcrumb}
        searchPlaceholder={args.searchPlaceholder}
        primaryAction={args.primaryAction}
        topbarActions={args.topbarActions}
      >
        {args.children}
      </AppShell>
    )
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Landing Page / Mode Selector
  // ─────────────────────────────────────────────────────────────────────────
  if (appMode === 'select') {
    return renderShell({
      section: t('navWorkshops', contentLanguage),
      hideTopBar: true,
      children: (
        <>
          <HomePage
            decks={workshops}
            language={contentLanguage}
            onOpen={(deck) => openDeck(deck.id)}
            onStart={(start) => { setNewDeckCopyFrom(null); setNewDeckStart(start); setShowNewDeck(true) }}
            onCopy={(deck) => { setNewDeckCopyFrom(deck); setShowNewDeck(true) }}
            onLibrary={(view) => { setLibraryView(view); setAppMode('library') }}
            onDelete={async (deck) => {
              if (!window.confirm(t('deleteDeckConfirm', contentLanguage).replace('{name}', deck.name))) return
              try {
                await deleteWorkshop(deck.id)
                showToast(t('deckDeleted', contentLanguage), 'success')
              } catch {
                showToast(t('deleteFailed', contentLanguage), 'error')
              }
            }}
          />
          <NewDeckDialog
            open={showNewDeck}
            uiLanguage={contentLanguage}
            decks={workshops}
            copyFrom={newDeckCopyFrom}
            initialStart={newDeckStart}
            onClose={() => setShowNewDeck(false)}
            onCreated={async (id) => {
              setShowNewDeck(false)
              await loadWorkshops()
              openDeck(id)
            }}
            onCopy={async (sourceId, b) => {
              const newId = makeDeckId(b.name, workshops)
              await cloneWorkshop(sourceId, newId, {
                name: b.name,
                country: b.countryName || undefined,
                location: b.location || undefined,
              })
              return newId
            }}
            onAIGenerate={generateDeckWithAI}
          />
        </>
      ),
    })
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Content Library (Browse + Select-for-export modes)
  // ─────────────────────────────────────────────────────────────────────────
  if (appMode === 'library') {
    const effectiveLibraryView: 'browse' | 'handouts' = libraryView

    const libraryToggle = (
      <div className="inline-flex items-stretch border border-slate-200 bg-white rounded-lg p-0.5" data-tour="library-views">
        <button
          onClick={() => setLibraryView('browse')}
          aria-pressed={effectiveLibraryView === 'browse'}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-body-sm font-semibold transition-colors ${
            effectiveLibraryView === 'browse' ? 'bg-fastr-primary text-white' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          {t('slidesTab', contentLanguage)}
        </button>
        <button
          onClick={() => setLibraryView('handouts')}
          aria-pressed={effectiveLibraryView === 'handouts'}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-body-sm font-semibold transition-colors ${
            effectiveLibraryView === 'handouts' ? 'bg-fastr-primary text-white' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          {t('handoutsTab', contentLanguage)}
        </button>
      </div>
    )

    let libraryChild
    if (effectiveLibraryView === 'handouts') {
      libraryChild = <HandoutsPage />
    } else {
      libraryChild = <LibraryPage onAddedToDeck={() => setAppMode('workshop')} />
    }

    return renderShell({
      section: t('navLibrary', contentLanguage),
      topbarActions: libraryToggle,
      children: (
        <>
          {libraryChild}
        </>
      ),
    })
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Import Mode
  // ─────────────────────────────────────────────────────────────────────────
  if (appMode === 'import') {
    return renderShell({
      section: t('navWorkshops', contentLanguage),
      hideTopBar: true,
      children: (
        <div className="h-full overflow-auto">
          <SlideImportWizard
            onBack={() => setAppMode('workshop')}
            onGoToLibrary={() => setAppMode('library')}
            language={contentLanguage}
          />
        </div>
      ),
    })
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Settings Mode
  // ─────────────────────────────────────────────────────────────────────────
  if (appMode === 'settings') {
    return renderShell({
      section: t('navSettings', contentLanguage),
      children: (
        <>
          <SettingsPage />
        </>
      ),
    })
  }




  const exportDialogs = (
    <>
      {/* Deck health-check dialog (before export, or standalone "Check deck") */}
      {exportJob && (
        <ExportProgressDialog
          format={exportJob.format}
          startedAt={exportJob.startedAt}
          onCancel={() => exportJob.controller.abort('cancel')}
          contentLanguage={contentLanguage}
        />
      )}
      {preflight && (
        <PreflightDialog
          result={preflight.result}
          loading={preflight.loading}
          pendingFormat={preflight.pendingFormat}
          onExportAnyway={() => {
            const fmt = preflight.pendingFormat
            setPreflight(null)
            if (fmt) doExport(fmt)
          }}
          onClose={() => setPreflight(null)}
          onGoTo={(f) => { setPreflight(null); setJumpTo({ sessionId: f.sessionId, slideIndex: f.slideIndex }) }}
        />
      )}

    </>
  )

  // The workspace: outline, slide and session.
  if (currentWorkshopId) {
    return (
      <>
        <WorkspacePage
          onBack={() => setAppMode('select')}
          onExport={(f) => handleBuild(f)}
          onCheckDeck={handleCheckDeck}
          isBuilding={isBuilding}
          jumpTo={jumpTo}
          onJumped={() => setJumpTo(null)}
          onImportSlides={() => setAppMode('import')}
          onCopyDeck={() => {
            const deck = workshops.find(w => w.id === currentWorkshopId) || null
            setAppMode('select')
            setNewDeckCopyFrom(deck)
            setShowNewDeck(true)
          }}
        />
        {exportDialogs}
      </>
    )
  }

  // A deck named in the address is still loading.
  return <div className="h-screen bg-fastr-light-warm" aria-busy="true" />
}

export default App
