import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, PanelRightOpen } from 'lucide-react'
import { useToast } from '../../components/Toast'
import { Outline } from './Outline'
import { SessionPanel } from './SessionPanel'
import { AddContentPanel } from './AddContentPanel'
import { AIPanel } from './AIPanel'
import { DeckHandouts } from './DeckHandoutsDialog'
import { DeckDetailsDialog } from './DeckDetailsDialog'
import { SlideEditPanel, type EditableSlide } from './SlideEditPanel'
import { saveSlide } from './slideSource'
import { EMPTY_DIAGRAM, diagramSlide, diagramSlideParts, type Diagram } from '../../../../server/shared/diagram'
import { useWorkshopStore } from '../../stores/workshop'
import { workshopAPI } from '../../../lib/api'
import { t, type TranslationKey } from '../../i18n/translations'
import { slideDocument, SlideFrame } from '../../lib/slideFrame'
import { allowedTarget, buildOutline, slideTitle, type OutlineSession, type WorkspaceSlide } from './outlineModel'

interface Props {
  onBack: () => void
  /** Temporary: the old agenda board, until the workspace can edit. */
  onOpenBoard: () => void
  onExport: (format: 'pptx' | 'pdf' | 'html') => void
  onCheckDeck: () => void
  isBuilding: boolean
  /** A deck-check finding to open; cleared with onJumped once shown. */
  jumpTo?: { sessionId?: string; slideIndex?: number } | null
  onJumped?: () => void
  /** Opens New deck with this deck as the copy source. */
  onCopyDeck: () => void
  /** Opens the slide import wizard. */
  onImportSlides: () => void
}

/** Where the reader is: a session, and a slide in it (-1 when it has none). */
interface Pos { sessionId: string; slide: number }

// The editor and its drawing library load only when a diagram is opened.
const DiagramEditor = lazy(() => import('../diagram/DiagramEditor').then(m => ({ default: m.DiagramEditor })))

const HEAD_BTN = 'inline-flex items-center gap-1 whitespace-nowrap min-h-[34px] px-3 rounded-md border border-white/70 text-body-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary-light disabled:opacity-60'

const isTyping = (el: EventTarget | null) => {
  const n = el as HTMLElement | null
  return !!n && (n.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(n.tagName))
}

export function WorkspacePage({ onBack, onOpenBoard, onExport, onCheckDeck, isBuilding, jumpTo, onJumped, onCopyDeck, onImportSlides }: Props) {
  const id = useWorkshopStore(s => s.currentWorkshopId)
  const config = useWorkshopStore(s => s.currentConfig)
  const ui = useWorkshopStore(s => s.contentLanguage)
  const saveStatus = useWorkshopStore(s => s.saveStatus)
  const L = (k: TranslationKey) => t(k, ui)

  const [slides, setSlides] = useState<WorkspaceSlide[]>([])
  const [frameCss, setFrameCss] = useState('')
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [pos, setPos] = useState<Pos | null>(null)
  const [exportOpen, setExportOpen] = useState(false)
  const [retry, setRetry] = useState(0)
  const [addingTo, setAddingTo] = useState<number | null>(null)
  const [aiOpen, setAiOpen] = useState(false)
  const [handoutsOpen, setHandoutsOpen] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)
  // The session panel can be hidden to give the slide more room; remembered.
  const [panelHidden, setPanelHidden] = useState(() => localStorage.getItem('fastr.sessionPanelHidden') === '1')
  const hidePanel = (h: boolean) => { setPanelHidden(h); localStorage.setItem('fastr.sessionPanelHidden', h ? '1' : '0') }
  const [flashId, setFlashId] = useState<string | null>(null)
  // A new text slide's session: its slide opens in fields once built.
  const [editNew, setEditNew] = useState<string | null>(null)
  const [diagramEdit, setDiagramEdit] = useState<{ slide: EditableSlide; title: string; diagram: Diagram; notes: string } | null>(null)
  const diagramOpen = useRef(false)
  diagramOpen.current = !!diagramEdit
  // The deck version the slides were built from: the panel trusts slide
  // counts only while they match the deck as it is now.
  const [builtFrom, setBuiltFrom] = useState<unknown>(null)

  // Build the slides on open, and again shortly after each change to the deck.
  // The deck the last build was for: a different deck builds at once.
  const builtDeck = useRef<string | null>(null)
  useEffect(() => {
    if (!id) return
    let cancelled = false
    const requested = config
    const firstBuild = builtDeck.current !== id
    builtDeck.current = id
    if (firstBuild) { setLoading(true); setPos(null) }
    const run = async () => {
      try {
        // The server builds from the saved deck: save the latest change first.
        if (!firstBuild) await useWorkshopStore.getState().flushSave()
        if (cancelled) return
        const res = await fetch(`/api/export/${encodeURIComponent(id)}/slides`, { method: 'POST', credentials: 'include' })
        if (!res.ok) throw new Error(String(res.status))
        const data = await res.json()
        if (cancelled) return
        setFrameCss(data.frameCss || '')
        setSlides(data.slides || [])
        setBuiltFrom(requested)
        setFailed(false)
      } catch {
        if (!cancelled) setFailed(true)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    const wait = firstBuild ? 0 : 400
    const timer = setTimeout(run, wait)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [id, config, retry])


  const outline = useMemo(() => buildOutline(config, slides), [config, slides])
  const sessions = useMemo(() => outline.flatMap(d => d.sessions), [outline])

  // Every stop in reading order: each slide, or the session itself when it has none.
  const stops = useMemo<Pos[]>(
    () => sessions.flatMap(s => (s.slides.length ? s.slides.map((_, i) => ({ sessionId: s.id, slide: i })) : [{ sessionId: s.id, slide: -1 }])),
    [sessions],
  )

  // Start on the first slide; keep the position valid when the deck changes.
  useEffect(() => {
    if (!stops.length) return
    const current = pos && sessions.find(s => s.id === pos.sessionId)
    if (!current) { setPos(stops[0]); return }
    const max = current.slides.length - 1
    if (pos!.slide > max) setPos({ sessionId: current.id, slide: max })
    else if (pos!.slide < 0 && max >= 0) setPos({ sessionId: current.id, slide: 0 })
  }, [stops, sessions, pos])

  const session: OutlineSession | undefined = pos ? sessions.find(s => s.id === pos.sessionId) : undefined
  const slide = session && pos && pos.slide >= 0 ? session.slides[pos.slide] : undefined
  const currentDay = session ? outline.find(d => d.day === session.day) : undefined
  const stopIndex = pos ? stops.findIndex(p => p.sessionId === pos.sessionId && p.slide === pos.slide) : -1

  // Open the slide a deck-check finding points to.
  useEffect(() => {
    if (!jumpTo || loading) return
    const target = sessions.find(s => s.id === jumpTo.sessionId)
    if (target) {
      const slide = target.slides.length ? Math.min(Math.max(jumpTo.slideIndex ?? 0, 0), target.slides.length - 1) : -1
      setAddingTo(null)
      setPos({ sessionId: target.id, slide })
    }
    onJumped?.()
  }, [jumpTo, loading, sessions, onJumped])

  const go = useCallback((delta: number) => {
    const next = stops[stopIndex + delta]
    if (next) setPos(next)
  }, [stops, stopIndex])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (diagramOpen.current || isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(1) }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(-1) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go])

  // Keep the current row in view in the outline.
  const outlineRef = useRef<HTMLElement>(null)
  useEffect(() => {
    outlineRef.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [pos])

  useEffect(() => {
    if (!exportOpen) return
    const close = () => setExportOpen(false)
    window.addEventListener('click', close)
    return () => window.removeEventListener('click', close)
  }, [exportOpen])

  const lang = (config?.workshop as any)?.language || 'en'
  const langName = L(lang === 'fr' ? 'langNameFr' : lang === 'pt' ? 'langNamePt' : 'langNameEn')
  const saved = saveStatus === 'saving' ? L('wsSaving') : saveStatus === 'error' || saveStatus === 'conflict' ? L('wsNotSaved') : L('wsSaved')
  const sessionName = (s: OutlineSession) => s.name || L('wsUntitled')

  const { showToast } = useToast()
  const locked = useWorkshopStore(s => !!s.workshops.find(w => w.id === s.currentWorkshopId)?.locked)
  const toggleLock = () => {
    if (!id) return
    useWorkshopStore.getState().setWorkshopLocked(id, !locked)
      .then(() => showToast(L(locked ? 'wsUnlocked' : 'wsLocked'), 'info'))
      .catch((err: any) => showToast(err?.message || L('lockFailed'), 'error'))
  }
  const undoAction = { label: L('wsUndo'), onClick: () => useWorkshopStore.getState().undo() }
  const quoted = (s: OutlineSession) => `\u201C${sessionName(s)}\u201D`

  /** Where a session object now sits, and its row id there. */
  const locate = (obj: any) => {
    const sched: any = useWorkshopStore.getState().currentConfig?.schedule || {}
    for (let d = 1; d <= (Number(sched.days) || 0); d++) {
      const i = (sched[`day${d}`] || []).indexOf(obj)
      if (i >= 0) return { day: d, index: i, id: obj?._id || `day${d}-session${i}` }
    }
    return null
  }

  const moveSession = (s: OutlineSession, toDay: number, toIdx: number) => {
    const sched: any = config?.schedule || {}
    const obj = sched[`day${s.day}`]?.[s.index]
    const target = sched[`day${toDay}`] || []
    const same = toDay === s.day
    const idx = allowedTarget(target, toIdx, same)
    if (same && idx === s.index) return
    const store = useWorkshopStore.getState()
    if (same) store.reorderSession(s.day, s.index, idx)
    else store.moveSessionToDay(s.day, s.index, toDay, idx)
    const at = locate(obj)
    if (!at) return
    if (pos?.sessionId === s.id) setPos({ sessionId: at.id, slide: pos.slide })
    const start = buildOutline(useWorkshopStore.getState().currentConfig, []).find(d => d.day === at.day)?.sessions[at.index]?.start
    const msg = same ? `${quoted(s)} ${L('wsMovedTo')} ${start}` : `${quoted(s)} ${L('wsMovedToDay')} ${at.day}, ${start}`
    showToast(msg, 'info', undoAction)
  }

  /** Adds a session after the current one (same day) or before the day's closing slides. */
  /** `quiet`: no "added" message (a new diagram opens its editor at once). */
  const addToDay = (d: number, newSession: Record<string, unknown>, quiet = false) => {
    const store = useWorkshopStore.getState()
    const before: any[] = (store.currentConfig?.schedule as any)?.[`day${d}`] || []
    const target = before
    let after: number | undefined
    if (session && session.day === d) after = allowedTarget(target, session.index + 1, false) - 1
    store.addSession(d, newSession as any, after === undefined ? undefined : { after })
    const now: any[] = (useWorkshopStore.getState().currentConfig?.schedule as any)?.[`day${d}`] || []
    const added = now.find(x => !before.includes(x))
    if (!added) return
    setPos({ sessionId: added._id, slide: 0 })
    setFlashId(added._id)
    setTimeout(() => setFlashId(f => (f === added._id ? null : f)), 2200)
    if (quiet) return
    const start = buildOutline(useWorkshopStore.getState().currentConfig, []).find(x => x.day === d)?.sessions.find(x => x.id === added._id)?.start
    showToast(`\u201C${added.session}\u201D ${L('acAddedTo')} ${d}, ${start}`, 'info', undoAction)
  }

  /** A new one-slide session with a text slide, opened in fields. */
  const addTextSlide = async (d: number) => {
    if (!id) return
    const title = L('newSlide')
    const filename = `slide_${Date.now().toString(36)}.md`
    try {
      await workshopAPI.saveCustomSlide(id, filename, `## ${title}\n`)
    } catch (err: any) {
      showToast(`${L('smeSaveFailed')}: ${err.message}`, 'error')
      return
    }
    const before: any[] = (useWorkshopStore.getState().currentConfig?.schedule as any)?.[`day${d}`] || []
    addToDay(d, { session: title, slides: [`custom_slides/${filename}`], duration: 5 })
    const now: any[] = (useWorkshopStore.getState().currentConfig?.schedule as any)?.[`day${d}`] || []
    const added = now.find(x => !before.includes(x))
    if (added?._id) setEditNew(added._id)
    setAddingTo(null)
  }

  /** A new one-slide session with an empty diagram, opened in the editor. */
  const addDiagramSlide = async (d: number) => {
    if (!id) return
    const title = L('newDiagram')
    const filename = `diagram_${Date.now().toString(36)}.md`
    try {
      await workshopAPI.saveCustomSlide(id, filename, diagramSlide(title, EMPTY_DIAGRAM))
    } catch (err: any) {
      showToast(`${L('smeSaveFailed')}: ${err.message}`, 'error')
      return
    }
    const before: any[] = (useWorkshopStore.getState().currentConfig?.schedule as any)?.[`day${d}`] || []
    addToDay(d, { session: title, slides: [`custom_slides/${filename}`], duration: 5 }, true)
    const now: any[] = (useWorkshopStore.getState().currentConfig?.schedule as any)?.[`day${d}`] || []
    const added = now.find(x => !before.includes(x))
    if (added?._id) setEditNew(added._id)
    setAddingTo(null)
  }

  const saveDiagram = async (title: string, diagram: Diagram) => {
    if (!id || !diagramEdit) return
    const { slide: s, title: before, notes } = diagramEdit
    const r = await saveSlide(id, s, diagramSlide(title, diagram, notes))
    // A deck's own one-slide session is named after its slide.
    if (s.sourceKind === 'custom' && s.sessionName === before && title !== before) {
      useWorkshopStore.getState().updateSession(s.dayNumber, s.sessionIndex, { session: title })
    }
    showToast(L(r === 'copied' ? 'smeCopyCreated' : 'dgSaved'), 'success')
    setDiagramEdit(null)
    setRetry(x => x + 1)
  }

  const removeSession = (s: OutlineSession) => {
    if (pos?.sessionId === s.id) {
      const i = stops.findIndex(p => p.sessionId === s.id)
      const next = stops.slice(i).find(p => p.sessionId !== s.id) || stops.slice(0, i).reverse()[0]
      if (next) setPos(next)
    }
    useWorkshopStore.getState().removeSession(s.day, s.index)
    showToast(`${quoted(s)} ${L('wsRemoved')}`, 'info', undoAction)
  }

  // A new day opens on its title slide; a deleted day moves you to the day before.
  const addDay = () => {
    const st = useWorkshopStore.getState()
    st.addDay()
    const sc: any = useWorkshopStore.getState().currentConfig?.schedule
    const first = sc?.[`day${sc?.days}`]?.[0]
    if (sc?.days) setPos({ sessionId: first?._id || `day${sc.days}-session0`, slide: 0 })
  }
  const deleteDay = (d: number) => {
    if (!window.confirm(L('wsDeleteDayConfirm').replace('{n}', String(d)))) return
    useWorkshopStore.getState().removeDay(d)
    const sc: any = useWorkshopStore.getState().currentConfig?.schedule
    const prev = Math.max(1, d - 1)
    const first = sc?.[`day${prev}`]?.[0]
    setPos({ sessionId: first?._id || `day${prev}-session0`, slide: 0 })
  }
  const collapsed = panelHidden && !aiOpen && addingTo === null
  return (
    <div className="h-screen flex flex-col bg-fastr-light-warm">
      <header className="h-[60px] flex-shrink-0 bg-fastr-primary-dark text-white flex items-center gap-4 px-6">
        <button type="button" onClick={onBack} className="flex items-center gap-1 text-body-sm text-white/90 hover:text-white rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary-light">
          <ChevronLeft className="w-4 h-4" aria-hidden />{L('navWorkshops')}
        </button>
        <h1 className="m-0 font-display font-semibold text-[18px] leading-tight truncate min-w-0">{config?.workshop?.name}</h1>
        <span className="text-body-sm text-white/80 whitespace-nowrap" aria-live="polite">{langName} · {saved}</span>
        <div className="ml-auto flex items-center gap-2">
          <button type="button" onClick={onOpenBoard} className={`${HEAD_BTN} hover:bg-white/10`}>{L('wsEditAgenda')}</button>
          <button type="button" onClick={() => setDetailsOpen(true)} className={`${HEAD_BTN} hover:bg-white/10`}>{L('ddTitle')}</button>
          <button type="button" aria-pressed={aiOpen} onClick={() => { setAddingTo(null); setAiOpen(o => !o) }} className={`${HEAD_BTN} hover:bg-white/10`}>{L('wsAI')}</button>
          <button type="button" onClick={onCheckDeck} className={`${HEAD_BTN} hover:bg-white/10`}>{L('checkDeck')}</button>
          <button type="button" aria-pressed={locked} onClick={toggleLock} className={`${HEAD_BTN} hover:bg-white/10`}>{L(locked ? 'unlock' : 'wsLock')}</button>
          <div className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={exportOpen}
              disabled={isBuilding}
              onClick={e => { e.stopPropagation(); setExportOpen(o => !o) }}
              className={`${HEAD_BTN} bg-white text-fastr-primary-dark hover:bg-white/90`}
            >
              {L('export')} <ChevronDown className="w-4 h-4" aria-hidden />
            </button>
            {exportOpen && (
              <div role="menu" className="absolute right-0 top-full mt-1 w-52 bg-white border border-fastr-rule rounded-md py-1 z-30 text-fastr-ink shadow-elevated">
                {(['pptx', 'pdf'] as const).map(f => (
                  <button key={f} role="menuitem" type="button" onClick={() => { setExportOpen(false); onExport(f) }} className="w-full text-left px-4 py-2 text-body-sm hover:bg-fastr-light">
                    {L(f === 'pptx' ? 'wsExportPptx' : 'wsExportPdf')}
                  </button>
                ))}
                <div role="separator" className="my-1 border-t border-fastr-rule" />
                <button role="menuitem" type="button" onClick={() => { setExportOpen(false); setHandoutsOpen(true) }} className="w-full text-left px-4 py-2 text-body-sm hover:bg-fastr-light">
                  {L('wsHandouts')}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {locked && (
        <div role="status" className="flex-shrink-0 flex items-center gap-3 px-6 py-2.5 bg-[#FEF3D6] border-b border-[#E9D3A0] text-body-sm text-[#5C4400]">
          <span className="flex-1">{L('wsLockedNote')}</span>
          <button type="button" onClick={onCopyDeck} className="min-h-[32px] px-3 rounded-md bg-fastr-primary text-white font-semibold hover:bg-fastr-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary focus-visible:ring-offset-1">{L('wsCopyDeck')}</button>
        </div>
      )}
      <div className={`flex-1 min-h-0 grid ${collapsed ? 'grid-cols-[340px_minmax(0,1fr)_48px]' : 'grid-cols-[340px_minmax(0,1fr)_300px]'}`}>
        {/* Outline */}
        <Outline
          ref={outlineRef}
          days={outline}
          current={pos}
          onSelect={(sessionId, slide) => setPos({ sessionId, slide })}
          onMove={locked ? null : moveSession}
          onRemove={locked ? null : removeSession}
          onAddContent={locked ? null : d => { setAiOpen(false); setAddingTo(d) }}
          onAddDay={locked ? null : addDay}
          flashId={flashId}
          labels={{
            outline: L('wsOutline'), day: L('wsDay'), starts: L('wsStarts'), sessionsCount: L('wsSessionsCount'),
            untitled: L('wsUntitled'), moreActions: L('moreActions'), moveUp: L('wsMoveUp'), moveDown: L('wsMoveDown'),
            moveToDay: L('wsMoveToDay'), remove: L('wsRemove'), dragHint: L('wsDragHint'),
            addContent: L('addContent'), addDay: L('wsAddDay'),
            dragPicked: L('wsDragPicked'), dragOver: L('wsDragOver'), dragDropped: L('wsDragDropped'), dragCancelled: L('wsDragCancelled'),
          }}
        />

        {/* Slide */}
        <main className="overflow-y-auto px-8 py-6">
          <div className="max-w-[960px] mx-auto">
            <div className="flex items-center gap-3 mb-4 min-h-[36px]">
              <p className="m-0 flex min-w-0 text-body-sm text-slate-700">
                {session && <span className="truncate">{sessionName(session)}</span>}
                {session && session.slides.length > 0 && pos && pos.slide >= 0 && (
                  <span className="whitespace-nowrap tabular-nums">&nbsp;· {L('wsSlide')} {pos.slide + 1} {L('wsOf')} {session.slides.length}</span>
                )}
              </p>
              <div className="ml-auto flex gap-2">
                <button type="button" className="btn-secondary" onClick={() => go(-1)} disabled={stopIndex <= 0}>
                  <ChevronLeft className="w-4 h-4" aria-hidden />{L('wsPrevious')}
                </button>
                <button type="button" className="btn-secondary" onClick={() => go(1)} disabled={stopIndex < 0 || stopIndex >= stops.length - 1}>
                  {L('wsNext')}<ChevronRight className="w-4 h-4" aria-hidden />
                </button>
              </div>
            </div>
            <div className="border border-fastr-rule bg-white">
              {loading ? (
                <div className="aspect-video flex items-center justify-center text-body-sm text-slate-600">{L('wsBuilding')}</div>
              ) : failed ? (
                <div className="aspect-video flex flex-col gap-3 items-center justify-center text-body-sm text-slate-700">
                  {L('wsBuildFailed')}
                  <button type="button" className="btn-secondary" onClick={() => { setLoading(true); builtDeck.current = null; setRetry(r => r + 1) }}>{L('tryAgain')}</button>
                </div>
              ) : slide ? (
                <SlideFrame key={slide.id} html={slideDocument(frameCss, slide.body)} title={slideTitle(slide.body) || sessionName(session!)} />
              ) : (
                <div className="aspect-video flex items-center justify-center text-body-sm text-slate-600">{L('wsNoSlides')}</div>
              )}
            </div>
            {slide && !loading && !failed && id && (
              <SlideEditPanel
                workshopId={id}
                slide={slide as unknown as EditableSlide}
                locked={locked}
                autoOpen={editNew === slide.sessionId}
                onOpened={() => setEditNew(null)}
                onSaved={() => setRetry(r => r + 1)}
                onEditDiagram={md => {
                  const parts = diagramSlideParts(md)
                  if (parts) setDiagramEdit({ slide: slide as unknown as EditableSlide, ...parts })
                }}
              />
            )}
          </div>
        </main>

        {/* Session */}
        <aside className={`bg-white border-l border-fastr-rule ${aiOpen ? 'min-h-0' : collapsed ? 'flex justify-center pt-5' : 'overflow-y-auto px-6 py-5'}`}>
          {collapsed ? (
            <button type="button" onClick={() => hidePanel(false)} aria-label={L('spShow')} title={L('spShow')}
              className="w-8 h-8 inline-flex items-center justify-center rounded-md text-slate-600 hover:bg-fastr-light hover:text-fastr-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary">
              <PanelRightOpen className="w-4 h-4" aria-hidden />
            </button>
          ) : aiOpen ? (
            <AIPanel locked={locked} onClose={() => setAiOpen(false)} />
          ) : addingTo !== null ? (
            <AddContentPanel day={addingTo} locked={locked} onClose={() => setAddingTo(null)} onAdd={s => addToDay(addingTo, s)}
              onNewTextSlide={() => addTextSlide(addingTo)} onNewDiagram={() => addDiagramSlide(addingTo)} onImport={onImportSlides} />
          ) : session && currentDay && (
            <SessionPanel session={session} day={currentDay} slidesCurrent={builtFrom === config} locked={locked} onRemove={locked ? null : removeSession} onCollapse={() => hidePanel(true)}
              onDeleteDay={locked || outline.length <= 1 ? null : deleteDay} />
          )}
        </aside>
      </div>
      <DeckHandouts open={handoutsOpen} onClose={() => setHandoutsOpen(false)} />
      <DeckDetailsDialog open={detailsOpen} onClose={() => setDetailsOpen(false)} locked={locked} />
      {diagramEdit && (
        <Suspense fallback={null}>
          <DiagramEditor title={diagramEdit.title} diagram={diagramEdit.diagram} language={ui}
            onSave={saveDiagram} onClose={() => setDiagramEdit(null)} />
        </Suspense>
      )}
    </div>
  )
}
