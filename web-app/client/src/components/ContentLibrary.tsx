import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useWorkshopStore } from '../stores/workshop'
import api, { previewAPI, importAPI } from '../../lib/api'
import { t } from '../i18n/translations'
import { useToast } from './Toast'
import { CustomSlideEditor } from './CustomSlideEditor'
import DiagramBuilder from './DiagramBuilder'
import { HandoutsPanel } from './HandoutsPanel'
import { useDraggable } from '@dnd-kit/core'
import {
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  FileText,
  Clock,
  Layers,
  Plus,
  Eye,
  X,
  Coffee,
  UtensilsCrossed,
  Layout,
  Target,
  MessageSquare,
  BookOpen,
  Trash2,
  Loader2,
  RefreshCw,
  GripVertical,
} from 'lucide-react'

export interface Topic {
  id: string
  file: string
  title: string
  slideCount: number
  slideTitles: string[]
  preview: string[]
  path?: string
  isShort?: boolean
  status?: 'new' | 'updated'
}

export interface Module {
  number: number | string
  id: string
  name: string
  folder: string
  topics: Topic[]
  fullTopics?: Topic[]
  condensedTopics?: Topic[]
  totalSlides: number
  fullSlides?: number
  condensedSlides?: number
}

interface PreviewData {
  topic: Topic
  module: Module
  position: { x: number; y: number }
}

interface Template {
  id: string
  file: string | null
  name: string
  icon: string
  preview?: string
  special?: boolean
  path?: string
}

interface TemplateCategory {
  id: string
  name: string
  description: string
  templates: Template[]
}

// Drag handle for library items — renders a small grip icon that initiates drag
function LibraryDragHandle({ id, data }: { id: string; data: any }) {
  const { attributes, listeners, setNodeRef } = useDraggable({ id, data })
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className="cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-50 hover:!opacity-100 transition-opacity flex-shrink-0 p-0.5"
      title="Drag to a day"
    >
      <GripVertical className="w-3.5 h-3.5 text-gray-400" />
    </div>
  )
}

interface ContentLibraryProps {
  onImportSlides?: () => void
  /** Day that "add" actions target (from the Add content drawer). Defaults to day 1. */
  targetDayNum?: number
}

export function ContentLibrary({ onImportSlides: _onImportSlides, targetDayNum }: ContentLibraryProps = {}) {
  const { contentLibrary, addSession, currentConfig, currentWorkshopId, updateSession, contentLanguage, loadContentLibrary } = useWorkshopStore()
  const { showToast } = useToast()
  const dayNum = targetDayNum ?? 1
  const [tab, setTab] = useState<'slides' | 'handouts'>('slides')
  const [expandedModules, setExpandedModules] = useState<Set<number | string>>(new Set())
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['breaks', 'webinar']))
  const [preview, setPreview] = useState<PreviewData | null>(null)

  // Module preview state
  const [modulePreview, setModulePreview] = useState<{
    module: Module
    mode: 'full' | 'condensed'
    slides: string[]  // Single HTML document or array
    slideCount: number
    currentSlide: number
    loading: boolean
  } | null>(null)

  // Add to session dialog state
  const [addToSessionDialog, setAddToSessionDialog] = useState<{ topic: Topic; module: Module } | null>(null)
  const [templates, setTemplates] = useState<TemplateCategory[]>([])
  const [templatePreview, setTemplatePreview] = useState<{ template: Template; category: TemplateCategory; position: { x: number; y: number }; html?: string } | null>(null)

  // Track which template is being hovered to prevent race conditions
  const hoveredTemplateRef = useRef<string | null>(null)

  // Rebuild state
  const [isRebuilding, setIsRebuilding] = useState(false)

  // Custom slide creator state
  const [showSlideCreator, setShowSlideCreator] = useState(false)
  const [showDiagramBuilder, setShowDiagramBuilder] = useState(false)

  // Pre-initialize Marp on mount for faster previews
  useEffect(() => {
    previewAPI.initMarp().catch(err => console.warn('Marp pre-init failed:', err))
  }, [])

  // Fetch templates on mount and when language changes
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const response = await fetch(`/api/content/templates?language=${contentLanguage}`, { credentials: 'include' })
        if (response.ok) {
          const data = await response.json()
          setTemplates(data)
        } else {
          showToast(t('libraryLoadFailed', contentLanguage), 'error')
        }
      } catch (err) {
        console.error('Failed to fetch templates:', err)
      }
    }
    fetchTemplates()
  }, [contentLanguage])

  // Rebuild content from methodology files
  const handleRebuildContent = async () => {
    if (!confirm('Rebuild content from methodology files? This will re-extract all slides.')) return

    setIsRebuilding(true)
    try {
      const result = await api.rebuildContent()
      showToast(`Content rebuilt successfully in ${(result.duration / 1000).toFixed(1)}s`, 'success')
      // Reload the page to get fresh content
      window.location.reload()
    } catch (err: any) {
      console.error('Rebuild failed:', err)
      showToast(`Rebuild failed: ${err.message}`, 'error')
    } finally {
      setIsRebuilding(false)
    }
  }


  // Toggle module expansion
  const toggleModule = (moduleNum: number | string) => {
    const next = new Set(expandedModules)
    if (next.has(moduleNum)) {
      next.delete(moduleNum)
    } else {
      next.add(moduleNum)
    }
    setExpandedModules(next)
  }

  // Toggle template category expansion
  const toggleCategory = (categoryId: string) => {
    const next = new Set(expandedCategories)
    if (next.has(categoryId)) {
      next.delete(categoryId)
    } else {
      next.add(categoryId)
    }
    setExpandedCategories(next)
  }

  // Get icon for template
  const getTemplateIcon = (iconName: string) => {
    switch (iconName) {
      case 'coffee': return <Coffee className="w-4 h-4" />
      case 'lunch': return <UtensilsCrossed className="w-4 h-4" />
      case 'divider': return <Layout className="w-4 h-4" />
      case 'target': return <Target className="w-4 h-4" />
      case 'demo': return <MessageSquare className="w-4 h-4" />
      default: return <BookOpen className="w-4 h-4" />
    }
  }

  // Add template to schedule
  const addTemplate = (template: Template, category: TemplateCategory) => {
    if (!currentConfig) {
      showToast(t('openWorkshopFirst', contentLanguage), 'error')
      return
    }

    // Determine duration based on template type
    let duration = 15
    if (template.id === 'lunch') duration = 60
    if (template.id === 'tea') duration = 15
    if (category.id === 'activities') duration = 30  // Activities get 30 min

    // Determine session type - only use valid types from Session interface
    // Valid types: 'break' | 'section' | 'day_recap' | 'day_end' | 'day_title' | undefined
    const sessionType = category.id === 'breaks' ? 'break' as const : undefined

    addSession(dayNum, {
      session: template.name,
      type: sessionType,
      duration: duration,
      slides: template.file ? [template.file] : [],
    })
    showToast(`${t('addedToDay', contentLanguage)} ${dayNum}: ${template.name}`, 'success')
  }

  // Show hover preview
  const handleMouseEnter = (e: React.MouseEvent, topic: Topic, module: Module) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setPreview({
      topic,
      module,
      position: { x: rect.right + 10, y: rect.top }
    })
  }

  const handleMouseLeave = () => {
    setPreview(null)
  }

  // Template preview handlers
  const handleTemplateMouseEnter = async (e: React.MouseEvent, template: Template, category: TemplateCategory) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const position = { x: rect.right + 10, y: rect.top }

    // Track which template we're hovering
    hoveredTemplateRef.current = template.id

    // Generate preview markdown based on template type
    let markdown = ''
    if (category.id === 'breaks') {
      const isLunch = template.id === 'lunch'
      const duration = isLunch ? 60 : 15
      // Inline Lucide SVG (Coffee or UtensilsCrossed) — keeps the design system's
      // no-emoji rule, sized to fit above the H1.
      const iconSvg = isLunch
        ? '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8"/><path d="M15 15 3.3 3.3a4.2 4.2 0 0 0 0 6l7.3 7.3c.7.7 2 .7 2.8 0L15 15Zm0 0 7 7"/><path d="m2.1 21.8 6.4-6.3"/><path d="m19 5-7 7"/></svg>'
        : '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/></svg>'
      markdown = `---
marp: true
theme: fastr
---

<!-- _class: break -->

![bg](/resources/backgrounds/break_slide.png)

<div style="text-align:center; margin-bottom:8px">${iconSvg}</div>

# ${isLunch ? 'Lunch break' : 'Tea break'}

**${duration} minutes**

We resume at **[time]**`
    } else if (template.file) {
      // Load template file content
      try {
        const response = await fetch(`/api/content/templates/${template.id}`, { credentials: 'include' })
        // Check if we're still hovering this template
        if (hoveredTemplateRef.current !== template.id) return
        if (response.ok) {
          const data = await response.json()
          // Use content directly - it already has frontmatter
          markdown = data.content
        }
      } catch (err) {
        console.error('Failed to load template:', err)
      }
    }

    // Check if we're still hovering this template before rendering
    if (hoveredTemplateRef.current !== template.id) return

    // Render to HTML client-side using Marp
    if (markdown) {
      try {
        const { html: renderedHtml, css } = await previewAPI.renderMarkdown(markdown)
        // Check again after async operation
        if (hoveredTemplateRef.current !== template.id) return
        const html = `<!DOCTYPE html><html><head><base href="${window.location.origin}/"><style>${css}</style></head><body>${renderedHtml}</body></html>`
        setTemplatePreview({ template, category, position, html })
      } catch (err) {
        console.error('Failed to render preview:', err)
        if (hoveredTemplateRef.current === template.id) {
          setTemplatePreview({ template, category, position })
        }
      }
    } else {
      setTemplatePreview({ template, category, position })
    }
  }

  const handleTemplateMouseLeave = () => {
    hoveredTemplateRef.current = null
    setTemplatePreview(null)
  }

  // Show module preview modal with all slides
  const showModulePreview = async (module: Module, mode: 'full' | 'condensed') => {
    // Get topics based on mode
    const topics = mode === 'full'
      ? ((module as any).fullTopics || module.topics)
      : ((module as any).condensedTopics || [])

    if (topics.length === 0) {
      console.warn('No topics for mode:', mode)
      showToast(t('noSlidesForVariant', contentLanguage), 'info')
      return
    }

    // Show loading state immediately
    setModulePreview({
      module,
      mode,
      slides: [],
      slideCount: 0,
      currentSlide: 0,
      loading: true,
    })

    try {
      // Fetch all topic content in parallel
      const contentPromises = topics.map((topic: Topic) =>
        fetch(`/api/content/topic/${topic.id}`, { credentials: 'include' })
          .then(res => res.ok ? res.json() : null)
      )
      const contents = await Promise.all(contentPromises)

      // Build one combined Marp document from all topics
      const slideParts: string[] = []
      for (const data of contents) {
        if (!data?.content) continue
        // Strip frontmatter
        let content = data.content.replace(/^---[\s\S]*?---\s*/, '')
        // Strip trailing slide separator
        content = content.replace(/\n---\s*$/, '').trim()
        if (content) slideParts.push(content)
      }

      const combinedMarkdown = '---\nmarp: true\ntheme: fastr\npaginate: true\n---\n\n' + slideParts.join('\n\n---\n\n')

      // Use server-side Marp rendering (reliable, handles theme + image paths)
      const renderResponse = await fetch('/api/content/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ markdown: combinedMarkdown })
      })
      if (!renderResponse.ok) throw new Error('Render failed')
      const renderData = await renderResponse.json()

      // Count slides from rendered HTML using section[id] tags
      const slideCount = (renderData.html.match(/<section id="/g) || []).length
      // Store as single HTML document — navigation handled by scrolling to sections
      const renderedSlides = slideCount > 0 ? [renderData.html] : []

      setModulePreview({
        module,
        mode,
        slides: renderedSlides,
        slideCount: slideCount || 1,
        currentSlide: 0,
        loading: false,
      })
    } catch (err) {
      console.error('Failed to load module preview:', err)
      showToast(t('previewFailed', contentLanguage), 'error')
      setModulePreview(null)
    }
  }

  // Switch module preview mode (full/condensed)
  const switchPreviewMode = (mode: 'full' | 'condensed') => {
    if (modulePreview && modulePreview.mode !== mode) {
      showModulePreview(modulePreview.module, mode)
    }
  }

  // Check if current deck is a webinar
  const isWebinar = (currentConfig?.workshop as any)?.deckType === 'webinar'

  // Show dialog to choose where to add topic (or add directly for webinars)
  const addTopic = (topic: Topic, module: Module) => {
    if (!currentConfig) return
    if (isWebinar) {
      // Webinar mode: add directly as a single-slide session on day1
      // Don't set module — just reference the slide file so deckBuilder loads only this slide
      const duration = Math.max(5, topic.slideCount * 3)
      addSession(dayNum, {
        session: topic.title,
        slides: [topic.file],
        duration: duration,
      })
      showToast(`${t('addedToDay', contentLanguage)} 1: ${topic.title}`, 'success')
      return
    }
    setAddToSessionDialog({ topic, module })
  }

  // Add topic as a new session
  const addTopicAsNewSession = (topic: Topic, module: Module, day: number = dayNum) => {
    const duration = Math.max(15, topic.slideCount * 3)
    addSession(day, {
      session: topic.title,
      module: module.id,
      topics: [topic.id],
      duration: duration,
      slides: [topic.file],
    })
    showToast(`${t('addedToDay', contentLanguage)} ${day}: ${topic.title}`, 'success')
    setAddToSessionDialog(null)
  }

  // Add topic to an existing session
  const addTopicToExistingSession = (topic: Topic, module: Module, dayNum: number, sessionIdx: number) => {
    if (!currentConfig) return
    const dayKey = `day${dayNum}`
    const sessions = currentConfig.schedule[dayKey] || []
    const existingSession = sessions[sessionIdx]
    if (existingSession) {
      // A module session with no topics list already shows the whole module,
      // and one with the topic listed already shows it. A topics list on a
      // module session means "only these", so only the list is extended.
      const wholeModule = existingSession.module && !(existingSession.topics?.length)
      const sameModule = existingSession.module === module.id
      if ((wholeModule && sameModule) || existingSession.topics?.includes(topic.id)) {
        showToast(`${t('alreadyInSession', contentLanguage)}: ${topic.title}`, 'info')
        setAddToSessionDialog(null)
        return
      }
      const topicDuration = Math.max(15, topic.slideCount * 3)
      updateSession(dayNum, sessionIdx, {
        topics: [...(existingSession.topics || []), topic.id],
        duration: (existingSession.duration || 0) + topicDuration,
      })
    }
    showToast(`${t('addedToDay', contentLanguage)} ${dayNum}: ${topic.title}`, 'success')
    setAddToSessionDialog(null)
  }

  // Get all module sessions from all days
  const getExistingModuleSessions = () => {
    if (!currentConfig) return []
    const sessions: Array<{ dayNum: number; sessionIdx: number; session: any }> = []
    const numDays = currentConfig.schedule.days || 1
    for (let d = 1; d <= numDays; d++) {
      const dayKey = `day${d}`
      const daySessions = currentConfig.schedule[dayKey] || []
      daySessions.forEach((s: any, idx: number) => {
        if (s.module) {
          sessions.push({ dayNum: d, sessionIdx: idx, session: s })
        }
      })
    }
    return sessions
  }

  // Module duration estimates
  const getModuleDuration = (module: Module): string => {
    const durations: Record<number, string> = {
      0: '45-60 min',
      1: '60-90 min',
      2: '90-120 min',
      3: '120-180 min',
      4: '90-120 min',
      5: '60-90 min',
      6: '180-240 min',
      7: '90-120 min',
      8: '120-180 min',
    }
    return durations[module.number as number] || '60 min'
  }

  return (
    <div className="h-full flex flex-col">
      {/* Admin-only rebuild button (?dev=1) */}
      {typeof window !== 'undefined' && window.location.search.includes('dev=1') && (
        <div className="flex justify-end border-b border-slate-200 px-3 py-1.5">
          <button
            onClick={handleRebuildContent}
            disabled={isRebuilding}
            title="Rebuild content from methodology files"
            className="p-1.5 text-slate-400 hover:text-fastr-primary hover:bg-slate-50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${isRebuilding ? 'animate-spin' : ''}`} />
          </button>
        </div>
      )}

      {/* Tab switcher */}
      <div className="flex border-b border-slate-200 flex-shrink-0">
        <button
          onClick={() => setTab('slides')}
          className={`flex-1 px-3 py-2 text-sm font-medium transition-colors ${
            tab === 'slides'
              ? 'text-fastr-primary border-b-2 border-fastr-primary -mb-px'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          {t('slidesTab', contentLanguage)}
        </button>
        <button
          onClick={() => setTab('handouts')}
          className={`flex-1 px-3 py-2 text-sm font-medium transition-colors ${
            tab === 'handouts'
              ? 'text-fastr-primary border-b-2 border-fastr-primary -mb-px'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          {t('handoutsTab', contentLanguage)}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {tab === 'handouts' ? (
          <HandoutsPanel />
        ) : contentLibrary.length === 0 ? (
          <div className="animate-pulse" aria-label={t('loadingContent', contentLanguage)} aria-busy="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="border-b border-gray-100 flex items-center gap-2 px-3 py-2">
                <div className="w-3 h-3 rounded bg-slate-200 flex-shrink-0" />
                <div className="w-4 h-4 rounded bg-slate-200 flex-shrink-0" />
                <div className="w-7 h-5 rounded bg-slate-200 flex-shrink-0" />
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="h-3 rounded bg-slate-200" style={{ width: `${50 + ((i * 17) % 35)}%` }} />
                  <div className="h-2 rounded bg-slate-100" style={{ width: `${30 + ((i * 13) % 25)}%` }} />
                </div>
              </div>
            ))}
          </div>
        ) : (
        <>
        {/* Templates Section */}
        {templates.filter(cat => ['breaks', 'activities', 'webinar'].includes(cat.id)).length > 0 && (
          <div className="border-b-2 border-gray-200 bg-amber-50/50">
            <div className="px-3 py-2 text-xs font-semibold text-gray-600 uppercase tracking-wide">
              {isWebinar ? t('webinarAndEngagement', contentLanguage) : t('breaksAndStructure', contentLanguage)}
            </div>
            {templates
              .filter(cat => ['breaks', 'activities', 'webinar'].includes(cat.id))
              .sort((a, b) => {
                // In webinar mode, show webinar category first
                if (isWebinar) {
                  if (a.id === 'webinar') return -1
                  if (b.id === 'webinar') return 1
                }
                return 0
              })
              .map((category) => (
                <div key={category.id} className="border-t border-gray-100">
                  {/* Category header */}
                  <button
                    onClick={() => toggleCategory(category.id)}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-amber-100/50 transition-colors text-left"
                  >
                    {expandedCategories.has(category.id) ? (
                      <ChevronDown className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-gray-700">
                        {category.name}
                      </div>
                      <div className="text-xs text-gray-400">
                        {category.description}
                      </div>
                    </div>
                  </button>

                  {/* Templates */}
                  {expandedCategories.has(category.id) && (
                    <div className="bg-white border-t border-gray-100">
                      {category.templates.map((template) => (
                        <div
                          key={template.id}
                          className="flex items-center gap-2 px-3 py-2 pl-8 hover:bg-gray-50 transition-colors group cursor-pointer"
                          onMouseEnter={(e) => handleTemplateMouseEnter(e, template, category)}
                          onMouseLeave={handleTemplateMouseLeave}
                          onClick={() => addTemplate(template, category)}
                        >
                          <span className="text-amber-600 flex-shrink-0">
                            {getTemplateIcon(template.icon)}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm text-gray-700 truncate" title={template.name}>
                              {template.name}
                            </div>
                            {template.preview && (
                              <div className="text-xs text-gray-400">
                                {template.preview}
                              </div>
                            )}
                          </div>

                          {/* Add button */}
                          <button
                            onClick={(e) => { e.stopPropagation(); addTemplate(template, category) }}
                            className="p-1 text-amber-600 hover:bg-amber-100 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                            title={`${t('addToDay', contentLanguage)} ${dayNum}`}
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
          </div>
        )}

        {/* Modules Section */}
        <div className="px-3 py-2 text-xs font-semibold text-gray-600 uppercase tracking-wide border-b border-gray-100">
          {t('modules', contentLanguage)}
        </div>
        {contentLibrary.map((module) => {
          const isImported = (module as any).isImported === true
          const isExternal = (module as any).isExternal === true
          const isUserContent = isImported || isExternal

          return (
          <div key={module.id} className="border-b border-gray-100">
            {/* Module header */}
            <div className="flex items-center gap-1 px-3 py-2 hover:bg-gray-50 transition-colors group">
              <LibraryDragHandle id={`library-module-${module.id}`} data={{ type: 'library-module', module }} />
              <button
                onClick={() => !isExternal && toggleModule(module.number)}
                className="flex items-center gap-2 flex-1 min-w-0 text-left"
              >
                {!isExternal && (expandedModules.has(module.number) ? (
                  <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                ))}
                {isExternal ? (
                  <span className="inline-flex items-center justify-center px-1.5 h-5 rounded bg-amber-100 text-amber-700 text-[10px] font-bold flex-shrink-0">
                    {t('externalBadge', contentLanguage)}
                  </span>
                ) : isImported ? (
                  <span className="inline-flex items-center justify-center px-1.5 h-5 rounded bg-purple-100 text-purple-700 text-[10px] font-bold flex-shrink-0">
                    {t('importBadge', contentLanguage)}
                  </span>
                ) : (
                  <span className="inline-flex items-center justify-center w-7 h-5 rounded bg-fastr-primary/10 text-fastr-primary text-xs font-bold flex-shrink-0">
                    M{module.number}
                  </span>
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-gray-700 truncate">
                    {module.name}
                  </div>
                  <div className="text-xs text-gray-400 flex items-center gap-2">
                    {isExternal ? (
                      <span>{(module as any).pageCount} {t('externalPages', contentLanguage)}</span>
                    ) : (
                      <>
                        <span>{module.topics.length} {t('xTopics', contentLanguage)}</span>
                        <span>•</span>
                        <span>{module.totalSlides} {t('xSlides', contentLanguage)}</span>
                        {!isUserContent && (
                          <>
                            <span>•</span>
                            <span>{getModuleDuration(module)}</span>
                          </>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </button>
              {/* Delete button for imported/external */}
              {isUserContent && (
                <button
                  onClick={async () => {
                    if (!confirm(`${t('delete', contentLanguage)} "${module.name}"?`)) return
                    try {
                      if (isExternal) {
                        await importAPI.deleteExternalDeck(module.id.replace('external_', ''))
                      } else {
                        await importAPI.deleteModule(module.id.replace('imported_', ''))
                      }
                      await loadContentLibrary()
                      showToast(`Deleted "${module.name}"`, 'success')
                    } catch (err: any) {
                      showToast(`Failed to delete: ${err.message}`, 'error')
                    }
                  }}
                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition-all"
                  title={t('delete', contentLanguage)}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              {/* Preview button */}
              {!isExternal && (
                <button
                  onClick={() => showModulePreview(module, 'full')}
                  className="p-1.5 text-gray-400 hover:text-fastr-primary hover:bg-gray-100 rounded opacity-0 group-hover:opacity-100 transition-all"
                  title={t('previewModuleSlides', contentLanguage)}
                >
                  <Eye className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Topics - Full and Condensed sub-sections */}
            {expandedModules.has(module.number) && (
              <div className="bg-gray-50 border-t border-gray-100">
                {/* Full slides section */}
                {(module as any).fullTopics?.length > 0 && (
                  <>
                    <div className="px-3 py-1.5 pl-8 text-[10px] uppercase tracking-wide font-semibold text-gray-400 bg-gray-100 border-b border-gray-200 flex items-center justify-between group">
                      <span>{t('full', contentLanguage)} ({(module as any).fullSlides} {t('xSlides', contentLanguage)})</span>
                      <button
                        onClick={() => showModulePreview(module, 'full')}
                        className="p-1 text-gray-400 hover:text-fastr-primary hover:bg-white rounded opacity-0 group-hover:opacity-100 transition-all"
                        title={t('previewAllFull', contentLanguage)}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {(module as any).fullTopics.map((topic: any) => (
                      <div
                        key={topic.id}
                        className="flex items-center gap-1 px-3 py-2 pl-8 hover:bg-gray-100 border-l-2 border-l-transparent hover:border-l-fastr-secondary transition-all group"
                        onMouseEnter={(e) => handleMouseEnter(e, topic, module)}
                        onMouseLeave={handleMouseLeave}
                      >
                        <LibraryDragHandle id={`library-topic-${topic.id}`} data={{ type: 'library-topic', topic, module }} />
                        <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm text-gray-700 truncate" title={topic.title}>
                            {topic.title}
                            {topic.status === 'new' && (
                              <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-medium bg-emerald-100 text-emerald-700 rounded-full">{t('badgeNew', contentLanguage)}</span>
                            )}
                            {topic.status === 'updated' && (
                              <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-medium bg-blue-100 text-blue-700 rounded-full">{t('badgeUpdated', contentLanguage)}</span>
                            )}
                          </div>
                          <div className="text-xs text-gray-400 flex items-center gap-1">
                            <Layers className="w-3 h-3" />
                            <span>{topic.slideCount} {t('xSlides', contentLanguage)}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => addTopic(topic, module)}
                          className="p-1 text-fastr-primary hover:bg-white rounded opacity-0 group-hover:opacity-100 transition-opacity"
                          title={`${t('addToDay', contentLanguage)} ${dayNum}`}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </>
                )}
                {/* Condensed slides section */}
                {(module as any).condensedTopics?.length > 0 && (
                  <>
                    <div className="px-3 py-1.5 pl-8 text-[10px] uppercase tracking-wide font-semibold text-amber-600 bg-amber-50 border-b border-amber-200 flex items-center justify-between group">
                      <span>{t('condensed', contentLanguage)} ({(module as any).condensedSlides} {t('xSlides', contentLanguage)})</span>
                      <button
                        onClick={() => showModulePreview(module, 'condensed')}
                        className="p-1 text-amber-600 hover:text-amber-800 hover:bg-amber-100 rounded opacity-0 group-hover:opacity-100 transition-all"
                        title={t('previewAllCondensed', contentLanguage)}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {(module as any).condensedTopics.map((topic: any) => (
                      <div
                        key={topic.id}
                        className="flex items-center gap-1 px-3 py-2 pl-8 hover:bg-amber-50 transition-colors group"
                        onMouseEnter={(e) => handleMouseEnter(e, topic, module)}
                        onMouseLeave={handleMouseLeave}
                      >
                        <LibraryDragHandle id={`library-topic-${topic.id}`} data={{ type: 'library-topic', topic, module }} />
                        <FileText className="w-4 h-4 text-amber-500 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm text-gray-700 truncate" title={topic.title}>
                            {topic.title}
                            {topic.status === 'new' && (
                              <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-medium bg-emerald-100 text-emerald-700 rounded-full">{t('badgeNew', contentLanguage)}</span>
                            )}
                            {topic.status === 'updated' && (
                              <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-medium bg-blue-100 text-blue-700 rounded-full">{t('badgeUpdated', contentLanguage)}</span>
                            )}
                          </div>
                          <div className="text-xs text-gray-400 flex items-center gap-1">
                            <Layers className="w-3 h-3" />
                            <span>{topic.slideCount} {t('xSlides', contentLanguage)}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => addTopic(topic, module)}
                          className="p-1 text-fastr-primary hover:bg-white rounded opacity-0 group-hover:opacity-100 transition-opacity"
                          title={`${t('addToDay', contentLanguage)} ${dayNum}`}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </>
                )}
                {/* Fallback for modules without separated topics */}
                {!(module as any).fullTopics?.length && !(module as any).condensedTopics?.length && module.topics.map((topic) => (
                  <div
                    key={topic.id}
                    className="flex items-center gap-1 px-3 py-2 pl-6 hover:bg-gray-100 transition-colors group"
                    onMouseEnter={(e) => handleMouseEnter(e, topic, module)}
                    onMouseLeave={handleMouseLeave}
                  >
                    <LibraryDragHandle id={`library-topic-${topic.id}`} data={{ type: 'library-topic', topic, module }} />
                    <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-gray-700 truncate" title={topic.title}>
                        {topic.title}
                        {topic.status === 'new' && (
                          <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-medium bg-emerald-100 text-emerald-700 rounded-full">New</span>
                        )}
                        {topic.status === 'updated' && (
                          <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-medium bg-blue-100 text-blue-700 rounded-full">Updated</span>
                        )}
                      </div>
                      <div className="text-xs text-gray-400 flex items-center gap-1">
                        <Layers className="w-3 h-3" />
                        <span>{topic.slideCount} {t('xSlides', contentLanguage)}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => addTopic(topic, module)}
                      className="p-1 text-fastr-primary hover:bg-white rounded opacity-0 group-hover:opacity-100 transition-opacity"
                      title={`${t('addToDay', contentLanguage)} ${dayNum}`}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          )
        })}
        </>
        )}
      </div>

      {/* Hover preview tooltip */}
      {preview && (
        <div
          className="fixed z-50 w-72 bg-white rounded-lg shadow-xl border border-gray-200 p-3 pointer-events-none"
          style={{
            left: Math.min(preview.position.x, window.innerWidth - 300),
            top: Math.min(preview.position.y, window.innerHeight - 200),
          }}
        >
          <div className="font-medium text-sm text-gray-800 mb-2">
            {preview.topic.title}
          </div>

          <div className="text-xs text-gray-500 mb-2 flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Layers className="w-3 h-3" />
              {preview.topic.slideCount} {t('xSlides', contentLanguage)}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              ~{Math.max(15, preview.topic.slideCount * 3)} min
            </span>
          </div>

          {/* Slide titles */}
          {preview.topic.slideTitles.length > 0 && (
            <div className="border-t border-gray-100 pt-2 mt-2">
              <div className="text-xs font-medium text-gray-600 mb-1">{t('slidesLabel', contentLanguage)}</div>
              <ul className="text-xs text-gray-500 space-y-0.5">
                {preview.topic.slideTitles.slice(0, 5).map((title, i) => (
                  <li key={i} className="truncate">• {title}</li>
                ))}
                {preview.topic.slideTitles.length > 5 && (
                  <li className="text-gray-400">
                    +{preview.topic.slideTitles.length - 5} {t('nMore', contentLanguage)}
                  </li>
                )}
              </ul>
            </div>
          )}

          {/* Key points */}
          {preview.topic.preview.length > 0 && (
            <div className="border-t border-gray-100 pt-2 mt-2">
              <div className="text-xs font-medium text-gray-600 mb-1">{t('keyPoints', contentLanguage)}</div>
              <ul className="text-xs text-gray-500 space-y-0.5">
                {preview.topic.preview.slice(0, 3).map((point, i) => (
                  <li key={i} className="truncate">• {point}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Template hover preview tooltip */}
      {templatePreview && (
        <div
          className="fixed z-50 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden pointer-events-none"
          style={{
            left: Math.min(templatePreview.position.x, window.innerWidth - 340),
            top: Math.min(templatePreview.position.y, window.innerHeight - 280),
            width: '320px',
          }}
        >
          <div className="p-3 border-b border-gray-100">
            <div className="font-medium text-sm text-gray-800">
              {templatePreview.template.name}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {templatePreview.category.id === 'breaks' && (
                templatePreview.template.id === 'lunch' ? '60 min lunch break' : '15 min tea/coffee break'
              )}
              {templatePreview.category.id === 'activities' && 'Interactive session'}
              {templatePreview.category.id === 'demo' && 'Platform demonstration'}
              {templatePreview.category.id === 'webinar' && 'Webinar engagement slide'}
            </div>
          </div>
          {templatePreview.html ? (
            <div className="bg-gray-100 p-2">
              <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                <iframe
                  srcDoc={templatePreview.html}
                  className="absolute inset-0 w-full h-full bg-white rounded shadow-sm"
                  title="Template Preview"
                  style={{ transform: 'scale(1)', transformOrigin: 'top left' }}
                />
              </div>
            </div>
          ) : (
            <div className="p-4 text-center text-gray-400 text-sm">
              <Loader2 className="w-5 h-5 animate-spin mx-auto mb-1" />
              {t('loadingPreview', contentLanguage)}
            </div>
          )}
        </div>
      )}

      {/* Module preview modal - portal to body to escape sidebar overflow */}
      {modulePreview && createPortal(
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <div className="flex items-center gap-4">
                <div>
                  <h3 className="font-semibold">M{modulePreview.module.number}: {modulePreview.module.name}</h3>
                  <p className="text-sm text-gray-500">
                    {modulePreview.slideCount} {t('xSlides', contentLanguage)}
                  </p>
                </div>
                {/* Full/Condensed toggle */}
                {((modulePreview.module as any).fullTopics?.length > 0 && (modulePreview.module as any).condensedTopics?.length > 0) && (
                  <div className="flex rounded-lg border border-gray-200 overflow-hidden">
                    <button
                      onClick={() => switchPreviewMode('full')}
                      className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                        modulePreview.mode === 'full'
                          ? 'bg-fastr-primary text-white'
                          : 'bg-white text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {t('full', contentLanguage)}
                    </button>
                    <button
                      onClick={() => switchPreviewMode('condensed')}
                      className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                        modulePreview.mode === 'condensed'
                          ? 'bg-amber-500 text-white'
                          : 'bg-white text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {t('condensed', contentLanguage)}
                    </button>
                  </div>
                )}
              </div>
              <button
                onClick={() => setModulePreview(null)}
                aria-label="Close preview"
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Slide viewer */}
            <div className="flex-1 overflow-hidden bg-gray-800 flex items-center justify-center p-4">
              {modulePreview.loading ? (
                <div className="text-center text-white">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                  <p>{t('loadingSlides', contentLanguage)}</p>
                </div>
              ) : modulePreview.slides.length > 0 ? (
                <iframe
                  key={modulePreview.currentSlide}
                  srcDoc={modulePreview.slides[0]?.replace(
                    '</head>',
                    `<style>
                      body { margin: 0; overflow: hidden; background: white; }
                      .marpit > svg[data-marpit-svg] { display: none !important; }
                      .marpit > svg[data-marpit-svg]:nth-child(${modulePreview.currentSlide + 1}) {
                        display: block !important;
                        width: 100%;
                        height: 100%;
                      }
                    </style></head>`
                  )}
                  className="bg-white rounded shadow-lg"
                  style={{ width: '960px', height: '540px', maxWidth: '100%' }}
                  title="Slide Preview"
                />
              ) : (
                <p className="text-gray-400">{t('noSlidesAvailable', contentLanguage)}</p>
              )}
            </div>

            {/* Navigation footer */}
            <div className="flex items-center justify-between px-4 py-3 border-t bg-gray-50">
              <button
                onClick={() => setModulePreview(prev => prev ? { ...prev, currentSlide: Math.max(0, prev.currentSlide - 1) } : null)}
                disabled={modulePreview.loading || modulePreview.currentSlide === 0}
                className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                {t('previous', contentLanguage)}
              </button>
              <div className="text-sm text-gray-600">
                {modulePreview.loading ? (
                  t('loading', contentLanguage)
                ) : (
                  <span>
                    {t('slideXOfY', contentLanguage)} <strong>{modulePreview.currentSlide + 1}</strong> {t('of', contentLanguage)} <strong>{modulePreview.slideCount}</strong>
                  </span>
                )}
              </div>
              <button
                onClick={() => setModulePreview(prev => prev ? { ...prev, currentSlide: Math.min(prev.slideCount - 1, prev.currentSlide + 1) } : null)}
                disabled={modulePreview.loading || modulePreview.currentSlide >= modulePreview.slideCount - 1}
                className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {t('next', contentLanguage)}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Add to Session Dialog */}
      {addToSessionDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <h3 className="font-semibold">{t('addSlide', contentLanguage)}</h3>
              <button
                onClick={() => setAddToSessionDialog(null)}
                aria-label="Close dialog"
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4">
              {/* Selected topic info */}
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg mb-4">
                <div className="text-sm font-medium text-blue-800">{addToSessionDialog.topic.title}</div>
                <div className="text-xs text-blue-600 mt-1">
                  {t('from', contentLanguage)}: M{addToSessionDialog.module.number} - {addToSessionDialog.module.name}
                </div>
              </div>

              {/* Options */}
              <div className="space-y-2">
                {/* Create new session */}
                <button
                  onClick={() => addTopicAsNewSession(addToSessionDialog.topic, addToSessionDialog.module)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg border-2 border-dashed border-gray-300 hover:border-fastr-primary hover:bg-fastr-primary/5 transition-all text-left"
                >
                  <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                    <Plus className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-800">{t('createNewSession', contentLanguage)}</div>
                    <div className="text-sm text-gray-500">{t('addAsSeparateSession', contentLanguage)}</div>
                  </div>
                </button>

                {/* Existing sessions */}
                {getExistingModuleSessions().length > 0 && (
                  <>
                    <div className="text-xs font-medium text-gray-400 uppercase tracking-wide px-1 pt-2">
                      {t('orAddToExisting', contentLanguage)}
                    </div>
                    <div className="max-h-48 overflow-y-auto space-y-1">
                      {getExistingModuleSessions().map(({ dayNum, sessionIdx, session }) => (
                        <button
                          key={`${dayNum}-${sessionIdx}`}
                          onClick={() => addTopicToExistingSession(addToSessionDialog.topic, addToSessionDialog.module, dayNum, sessionIdx)}
                          className="w-full flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-fastr-primary hover:bg-fastr-primary/5 transition-all text-left"
                        >
                          <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-sm font-medium text-blue-700">
                            D{dayNum}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-gray-800 truncate">{session.session}</div>
                            <div className="text-sm text-gray-500">
                              {session.module && <span className="text-blue-600">{session.module.toUpperCase()}</span>}
                              {(session.slides?.length ?? 0) > 0 && <span> + {session.slides?.length} extra</span>}
                              {' • '}{session.duration || 0} min
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="flex justify-end px-4 py-3 border-t bg-gray-50">
              <button
                onClick={() => setAddToSessionDialog(null)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <DiagramBuilder
        isOpen={showDiagramBuilder}
        onClose={() => setShowDiagramBuilder(false)}
        language={contentLanguage}
      />

      {/* Custom Slide Creator Modal — portaled to body so it's not clipped by panel */}
      {showSlideCreator && currentWorkshopId && createPortal(
        <CustomSlideEditor
          workshopId={currentWorkshopId}
          dayNumber={dayNum}
          defaultType="content"
          onClose={() => setShowSlideCreator(false)}
          onSave={(filename, _content, sessionName) => {
            addSession(dayNum, {
              session: sessionName,
              // Custom slides are editable, not locked section dividers.
              slides: [`custom_slides/${filename}`],
              duration: 10,
            })
            setShowSlideCreator(false)
          }}
        />,
        document.body
      )}

    </div>
  )
}
