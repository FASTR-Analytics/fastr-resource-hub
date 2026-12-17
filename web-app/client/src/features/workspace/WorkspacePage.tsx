import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { useWorkshopStore } from '../../stores/workshop'
import { t, type TranslationKey } from '../../i18n/translations'
import { slideDocument, SlideFrame } from '../../lib/slideFrame'
import { buildOutline, formatMinutes, slideTitle, type OutlineSession, type WorkspaceSlide } from './outline'

interface Props {
  onBack: () => void
  /** Temporary: the old agenda board, until the workspace can edit. */
  onOpenBoard: () => void
  onExport: (format: 'pptx' | 'pdf' | 'html') => void
  onCheckDeck: () => void
  isBuilding: boolean
}

/** Where the reader is: a session, and a slide in it (-1 when it has none). */
interface Pos { sessionId: string; slide: number }

const HEAD_BTN = 'inline-flex items-center gap-1 min-h-[34px] px-3 rounded-md border border-white/70 text-body-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary-light disabled:opacity-60'

const isTyping = (el: EventTarget | null) => {
  const n = el as HTMLElement | null
  return !!n && (n.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(n.tagName))
}

export function WorkspacePage({ onBack, onOpenBoard, onExport, onCheckDeck, isBuilding }: Props) {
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
  const [openDays, setOpenDays] = useState<Set<number>>(new Set([1]))
  const [exportOpen, setExportOpen] = useState(false)
  const [retry, setRetry] = useState(0)

  // Build the slides on open, and again shortly after each change to the deck.
  const firstLoad = useRef(true)
  useEffect(() => {
    if (!id) return
    let cancelled = false
    const run = async () => {
      try {
        const res = await fetch(`/api/export/${encodeURIComponent(id)}/slides`, { method: 'POST', credentials: 'include' })
        if (!res.ok) throw new Error(String(res.status))
        const data = await res.json()
        if (cancelled) return
        setFrameCss(data.frameCss || '')
        setSlides(data.slides || [])
        setFailed(false)
      } catch {
        if (!cancelled) setFailed(true)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    const wait = firstLoad.current ? 0 : 400
    firstLoad.current = false
    const timer = setTimeout(run, wait)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [id, config, retry])

  useEffect(() => { firstLoad.current = true; setLoading(true); setPos(null) }, [id])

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
  const stopIndex = pos ? stops.findIndex(p => p.sessionId === pos.sessionId && p.slide === pos.slide) : -1

  // The day holding the current position is always open.
  useEffect(() => {
    if (session && !openDays.has(session.day)) setOpenDays(prev => new Set(prev).add(session.day))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.day])

  const go = useCallback((delta: number) => {
    const next = stops[stopIndex + delta]
    if (next) setPos(next)
  }, [stops, stopIndex])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(1) }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(-1) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go])

  // Keep the current row in view in the outline.
  const outlineRef = useRef<HTMLDivElement>(null)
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
  const presenter = (config?.schedule as any)?.[`day${session?.day}`]?.[session?.index ?? -1]?.speaker || ''

  const toggleDay = (d: number) => setOpenDays(prev => {
    const n = new Set(prev)
    if (n.has(d)) n.delete(d); else n.add(d)
    return n
  })

  return (
    <div className="h-screen flex flex-col bg-fastr-light-warm">
      <header className="h-[60px] flex-shrink-0 bg-fastr-primary-dark text-white flex items-center gap-5 px-6">
        <button type="button" onClick={onBack} className="flex items-center gap-1 text-body-sm text-white/90 hover:text-white rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary-light">
          <ChevronLeft className="w-4 h-4" aria-hidden />{L('navWorkshops')}
        </button>
        <h1 className="m-0 font-display font-semibold text-[18px] leading-tight truncate min-w-0">{config?.workshop?.name}</h1>
        <span className="text-body-sm text-white/80 whitespace-nowrap" aria-live="polite">{langName} · {saved}</span>
        <div className="ml-auto flex items-center gap-2">
          <button type="button" onClick={onOpenBoard} className={`${HEAD_BTN} hover:bg-white/10`}>{L('wsEditAgenda')}</button>
          <button type="button" onClick={onCheckDeck} className={`${HEAD_BTN} hover:bg-white/10`}>{L('checkDeck')}</button>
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
                {(['pptx', 'pdf', 'html'] as const).map(f => (
                  <button key={f} role="menuitem" type="button" onClick={() => { setExportOpen(false); onExport(f) }} className="w-full text-left px-4 py-2 text-body-sm hover:bg-fastr-light">
                    {L(f === 'pptx' ? 'wsExportPptx' : f === 'pdf' ? 'wsExportPdf' : 'wsExportHtml')}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 min-h-0 grid grid-cols-[340px_minmax(0,1fr)_300px]">
        {/* Outline */}
        <nav ref={outlineRef} aria-label={L('wsOutline')} className="bg-white border-r border-fastr-rule overflow-y-auto">
          {outline.map(day => {
            const open = openDays.has(day.day)
            return (
              <section key={day.day} className="border-b border-fastr-rule">
                <button type="button" onClick={() => toggleDay(day.day)} aria-expanded={open} className="w-full flex items-baseline gap-2 px-4 py-3 text-left hover:bg-fastr-light-warm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-fastr-secondary">
                  <span className="font-display font-semibold text-[17px] text-fastr-primary-dark">{L('wsDay')} {day.day}</span>
                  <span className="text-caption text-slate-600">· {L('wsStarts')} {day.start}{open ? '' : ` · ${day.sessions.length} ${L('wsSessionsCount')}`}</span>
                  <ChevronDown className={`ml-auto w-4 h-4 text-slate-500 transition-transform ${open ? '' : '-rotate-90'}`} aria-hidden />
                </button>
                {open && (
                  <ol className="list-none m-0 p-0 pb-2">
                    {day.sessions.map(s => {
                      const here = session?.id === s.id
                      return (
                        <li key={s.id} className={here ? 'bg-fastr-light border-l-[3px] border-fastr-secondary' : 'border-l-[3px] border-transparent'}>
                          <button
                            type="button"
                            onClick={() => setPos({ sessionId: s.id, slide: s.slides.length ? 0 : -1 })}
                            aria-current={here && pos?.slide === -1 ? 'true' : undefined}
                            className="w-full grid grid-cols-[48px_minmax(0,1fr)_auto] gap-2 items-baseline pl-[13px] pr-4 py-2 text-left text-body-sm hover:bg-fastr-light/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-fastr-secondary"
                          >
                            <span className="tabular-nums text-slate-600">{s.start}</span>
                            <span className={`truncate ${s.module ? 'font-semibold text-fastr-ink' : 'text-slate-800'}`}>{sessionName(s)}</span>
                            <span className="tabular-nums text-caption text-slate-600 whitespace-nowrap">{formatMinutes(s.minutes)}</span>
                          </button>
                          {here && s.slides.length > 0 && (
                            <ol className="list-none m-0 pl-[61px] pr-3 pb-2">
                              {s.slides.map((sl, i) => {
                                const cur = pos?.slide === i
                                return (
                                  <li key={sl.id}>
                                    <button
                                      type="button"
                                      onClick={() => setPos({ sessionId: s.id, slide: i })}
                                      aria-current={cur ? 'true' : undefined}
                                      className={`w-full flex gap-2 px-2 py-1 rounded text-left text-caption focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary ${cur ? 'bg-fastr-primary-dark text-white font-semibold' : 'text-slate-700 hover:bg-white'}`}
                                    >
                                      <span className="tabular-nums w-5 text-right flex-shrink-0">{i + 1}</span>
                                      <span className="truncate">{slideTitle(sl.body) || sessionName(s)}</span>
                                    </button>
                                  </li>
                                )
                              })}
                            </ol>
                          )}
                        </li>
                      )
                    })}
                  </ol>
                )}
              </section>
            )
          })}
        </nav>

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
                  <button type="button" className="btn-secondary" onClick={() => { setLoading(true); firstLoad.current = true; setRetry(r => r + 1) }}>{L('tryAgain')}</button>
                </div>
              ) : slide ? (
                <SlideFrame key={slide.id} html={slideDocument(frameCss, slide.body)} title={slideTitle(slide.body) || sessionName(session!)} />
              ) : (
                <div className="aspect-video flex items-center justify-center text-body-sm text-slate-600">{L('wsNoSlides')}</div>
              )}
            </div>
          </div>
        </main>

        {/* Session */}
        <aside className="bg-white border-l border-fastr-rule overflow-y-auto px-6 py-5">
          {session && (
            <>
              <h2 className="m-0 mb-4 font-display font-semibold text-[17px] text-fastr-primary-dark">{L('wsSession')}</h2>
              <dl className="m-0 grid gap-3 text-body-sm">
                <div><dt className="font-semibold text-fastr-ink">{L('wsTitle')}</dt><dd className="m-0 text-slate-800">{sessionName(session)}</dd></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><dt className="font-semibold text-fastr-ink">{L('wsStart')}</dt><dd className="m-0 tabular-nums text-slate-800">{session.start}</dd></div>
                  <div><dt className="font-semibold text-fastr-ink">{L('wsMinutes')}</dt><dd className="m-0 tabular-nums text-slate-800">{session.minutes}</dd></div>
                </div>
                <div><dt className="font-semibold text-fastr-ink">{L('wsSlides')}</dt><dd className="m-0 tabular-nums text-slate-800">{session.slides.length}</dd></div>
                {presenter && <div><dt className="font-semibold text-fastr-ink">{L('wsPresenter')}</dt><dd className="m-0 text-slate-800">{presenter}</dd></div>}
              </dl>
            </>
          )}
        </aside>
      </div>
    </div>
  )
}
