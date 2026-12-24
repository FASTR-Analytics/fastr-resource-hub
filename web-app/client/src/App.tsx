import React, { useEffect, useState } from 'react'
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
import { BookOpen, RefreshCw, FileText } from 'lucide-react'
import { SettingsPage } from './features/settings/SettingsPage'
import { WorkspacePage } from './features/workspace/WorkspacePage'
import { AppShell, type SidebarNavId } from './features/app-shell/AppShell'

// ─────────────────────────────────────────────────────────────────────────────
// App Modes
// ─────────────────────────────────────────────────────────────────────────────
import { useUrlSync } from './hooks/useUrlSync'
import type { AppMode } from './lib/urlRoutes'
import { engineQuery } from './lib/urlRoutes'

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
          { _id: `intro-${ts}`, session: isFr ? 'Tour de table' : 'Introductions', slides: ['introductions_slide.md'], duration: 15 },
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
      const response = await fetch(`/api/export/${currentWorkshopId}/${format}${engineQuery()}`, {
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
