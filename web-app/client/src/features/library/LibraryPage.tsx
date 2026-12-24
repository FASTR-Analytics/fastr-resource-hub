import { useEffect, useMemo, useState } from 'react'
import { Download } from 'lucide-react'
import api, { type Module } from '../../../lib/api'
import { useWorkshopStore } from '../../stores/workshop'
import { t, type TranslationKey } from '../../i18n/translations'
import { useToast } from '../../components/Toast'
import { Modal } from '../../components/ui/Modal'
import { SlideFrame, slideDocument } from '../../lib/slideFrame'
import { engineQuery } from '../../lib/urlRoutes'

/** `&engine=v2` when the app's address asks for the slide engine. */
const engineParam = () => engineQuery().replace('?', '&')
import { deckHandoutGroups, type HandoutGroupLite } from '../workspace/deckHandouts'
import { moduleSession, type LibModule } from '../workspace/newSession'

type Lang = 'en' | 'fr'
type Version = 'full' | 'condensed'

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary'
const INPUT = 'w-full min-h-[40px] bg-white border border-[#C9BFB4] rounded-md px-3 text-body-sm text-slate-900 focus:outline-none focus:border-fastr-secondary focus:ring-2 focus:ring-fastr-secondary/30'
const SEG = (on: boolean) => `min-h-[32px] px-3 text-body-sm font-semibold ${FOCUS} ${on ? 'bg-fastr-primary text-white' : 'bg-white text-fastr-ink hover:bg-fastr-light'}`

const slidesOf = (m: Module, v: Version) => (v === 'condensed' ? m.condensedTopics : m.fullTopics?.length ? m.fullTopics : m.topics || [])
  ?.reduce((n, tp) => n + (tp.slideCount || 0), 0) || 0

/** Read a module before using it: its slides at a readable size, its handouts,
 *  a PDF of the slides, and "Add to a deck". */
export function LibraryPage({ onAddedToDeck }: { onAddedToDeck: (deckId: string) => void }) {
  const ui = useWorkshopStore(s => s.contentLanguage)
  const L = (k: TranslationKey) => t(k, ui)
  const { showToast } = useToast()
  const [lang, setLang] = useState<Lang>(ui === 'fr' ? 'fr' : 'en')
  const [modules, setModules] = useState<Module[] | null>(null)
  const [query, setQuery] = useState('')
  const [currentId, setCurrentId] = useState<string | null>(null)
  const [version, setVersion] = useState<Version>('full')
  const [slides, setSlides] = useState<{ css: string; slides: string[] } | null>(null)
  const [slidesFailed, setSlidesFailed] = useState(false)
  const [handouts, setHandouts] = useState<HandoutGroupLite[]>([])
  const [pdfBusy, setPdfBusy] = useState(false)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    let live = true
    setModules(null)
    api.getModules(lang as any).then(ms => { if (live) setModules(ms) }).catch(() => { if (live) setModules([]) })
    fetch(`/api/content/handouts?language=${lang}`, { credentials: 'include' }).then(r => r.ok ? r.json() : []).then(g => { if (live) setHandouts(g) }).catch(() => {})
    return () => { live = false }
  }, [lang])

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (modules || []).filter(m => !q || m.name.toLowerCase().includes(q)
      || [...(m.fullTopics || []), ...(m.topics || [])].some(tp => tp.title.toLowerCase().includes(q)))
  }, [modules, query])

  const current = modules?.find(m => m.id === currentId) || null
  const hasShort = !!current?.condensedTopics?.length
  const v: Version = hasShort ? version : 'full'

  useEffect(() => { if (!currentId && modules?.length) setCurrentId(modules[0].id) }, [modules, currentId])

  useEffect(() => {
    if (!current) return
    let live = true
    setSlides(null); setSlidesFailed(false)
    fetch(`/api/library/${encodeURIComponent(current.id)}/slides?language=${lang}&version=${v}${engineParam()}`, { credentials: 'include' })
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json() })
      .then(d => { if (live) setSlides(d) })
      .catch(() => { if (live) setSlidesFailed(true) })
    return () => { live = false }
  }, [current?.id, lang, v]) // eslint-disable-line react-hooks/exhaustive-deps

  const moduleHandouts = current ? deckHandoutGroups(handouts, new Set([current.id])) : []

  const downloadPdf = async () => {
    if (!current) return
    setPdfBusy(true)
    try {
      const r = await fetch(`/api/library/${encodeURIComponent(current.id)}/pdf?language=${lang}&version=${v}${engineParam()}`, { method: 'POST', credentials: 'include' })
      const d = await r.json().catch(() => ({}))
      if (!r.ok || !d.downloadUrl) throw new Error(d.error || String(r.status))
      const a = document.createElement('a'); a.href = d.downloadUrl; a.download = ''; document.body.appendChild(a); a.click(); a.remove()
    } catch (err: any) {
      showToast(`${L('libPdfFailed')}: ${err.message}`, 'error')
    } finally {
      setPdfBusy(false)
    }
  }

  return (
    <div className="h-full min-h-0 grid grid-cols-[320px_minmax(0,1fr)] bg-[#FBF8F4]">
      <nav aria-label={L('libModules')} className="min-h-0 flex flex-col bg-white border-r border-fastr-rule">
        <div className="px-5 pt-5 pb-3 grid gap-3">
          <div role="group" aria-label={L('libLanguage')} className="inline-flex w-max border border-[#C9BFB4] rounded-md overflow-hidden">
            {(['en', 'fr'] as const).map(l => (
              <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={SEG(lang === l)}>{l === 'en' ? 'English' : 'Français'}</button>
            ))}
          </div>
          <label htmlFor="lib-search" className="sr-only">{L('acSearch')}</label>
          <input id="lib-search" type="search" className={INPUT} placeholder={L('acSearch')} value={query} onChange={e => setQuery(e.target.value)} />
        </div>
        <ul className="list-none m-0 p-0 flex-1 min-h-0 overflow-y-auto border-t border-fastr-rule">
          {!modules ? (
            <li className="px-5 py-3 text-body-sm text-slate-600">{L('loading')}</li>
          ) : shown.length === 0 ? (
            <li className="px-5 py-3 text-body-sm text-slate-600">{L('acNoMatch')}</li>
          ) : shown.map(m => (
            <li key={m.id}>
              <button type="button" aria-current={m.id === currentId ? 'true' : undefined} onClick={() => setCurrentId(m.id)}
                className={`w-full text-left px-5 py-2.5 border-b border-fastr-rule ${FOCUS} ${m.id === currentId ? 'bg-fastr-light' : 'hover:bg-slate-50'}`}>
                <span className={`block text-body-sm ${m.id === currentId ? 'font-semibold text-fastr-primary-dark' : 'text-fastr-ink'}`}>{m.name}</span>
                <span className="block text-[13px] text-slate-600">
                  {slidesOf(m, 'full')} {L(slidesOf(m, 'full') === 1 ? 'wsSlideLower' : 'wsSlidesLower')}{m.condensedTopics?.length ? ` · ${L('wsShort')}: ${slidesOf(m, 'condensed')}` : ''}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <main className="min-h-0 overflow-y-auto px-8 py-6">
        {current && (
          <div className="max-w-[960px] mx-auto grid gap-6">
            <header className="grid gap-3">
              <h1 className="m-0 font-display font-semibold text-[24px] text-fastr-primary-dark">{current.name}</h1>
              <div className="flex flex-wrap items-center gap-3">
                {hasShort && (
                  <div role="group" aria-label={L('libVersion')} className="inline-flex border border-[#C9BFB4] rounded-md overflow-hidden">
                    {(['full', 'condensed'] as const).map(x => (
                      <button key={x} type="button" aria-pressed={v === x} onClick={() => setVersion(x)} className={SEG(v === x)}>
                        {L(x === 'full' ? 'wsFull' : 'wsShort')} · {slidesOf(current, x)}
                      </button>
                    ))}
                  </div>
                )}
                <button type="button" className="btn-secondary inline-flex items-center gap-1.5" disabled={pdfBusy} onClick={downloadPdf}>
                  <Download className="w-4 h-4" aria-hidden />{pdfBusy ? L('libPdfBusy') : L('libDownloadPdf')}
                </button>
                <button type="button" className="btn-primary" onClick={() => setAdding(true)}>{L('libAddToDeck')}</button>
              </div>
            </header>

            {moduleHandouts.length > 0 && (
              <section aria-labelledby="lib-handouts">
                <h2 id="lib-handouts" className="m-0 mb-2 text-body font-semibold text-fastr-ink">{L('libHandouts')}</h2>
                <ul className="list-none m-0 p-0 border-t border-fastr-rule">
                  {moduleHandouts.flatMap(g => g.handouts).map(h => (
                    <li key={h.id} className="flex items-center gap-3 py-2 border-b border-fastr-rule text-body-sm">
                      <span className="flex-1 min-w-0">
                        {h.title}
                        <span className="block text-[13px] text-slate-600">{L(h.type === 'facilitator' ? 'wsHandoutFacilitator' : 'wsHandoutParticipant')}</span>
                      </span>
                      {h.pdfUrl ? (
                        <a href={h.pdfUrl} download className={`inline-flex items-center gap-1.5 min-h-[32px] px-3 rounded-md border border-[#C9BFB4] text-fastr-primary hover:border-fastr-secondary hover:bg-fastr-light ${FOCUS}`}>
                          <Download className="w-4 h-4" aria-hidden />PDF<span className="sr-only">: {h.title}</span>
                        </a>
                      ) : <span className="text-[13px] text-slate-600">{L('wsHandoutNoPdf')}</span>}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section aria-labelledby="lib-slides" className="grid gap-4">
              <h2 id="lib-slides" className="sr-only">{L('libSlides')}</h2>
              {slidesFailed ? (
                <p role="alert" className="m-0 text-body-sm text-[#9B1C1C]">{L('previewFailed')}</p>
              ) : !slides ? (
                <p className="m-0 text-body-sm text-slate-600">{L('loading')}</p>
              ) : slides.slides.map((body, i) => (
                <div key={`${current.id}-${lang}-${v}-${i}`} className="border border-fastr-rule bg-white">
                  <SlideFrame lazy html={slideDocument(slides.css, body)} title={`${current.name} · ${i + 1}`} />
                </div>
              ))}
            </section>
          </div>
        )}
      </main>

      {adding && current && (
        <AddToDeck module={current} version={v} onClose={() => setAdding(false)} onAdded={id => { setAdding(false); onAddedToDeck(id) }} />
      )}
    </div>
  )
}

/** Pick a deck and a day; the module goes in before that day's end. */
function AddToDeck({ module, version, onClose, onAdded }: {
  module: Module; version: Version; onClose: () => void; onAdded: (deckId: string) => void
}) {
  const ui = useWorkshopStore(s => s.contentLanguage)
  const L = (k: TranslationKey) => t(k, ui)
  const { showToast } = useToast()
  const workshops = useWorkshopStore(s => s.workshops)
  const loadWorkshops = useWorkshopStore(s => s.loadWorkshops)
  const decks = useMemo(() => workshops.filter(w => !w.locked && w.deckType !== 'webinar').sort((a, b) => a.name.localeCompare(b.name)), [workshops])
  const [deckId, setDeckId] = useState('')
  const [day, setDay] = useState(1)
  const [busy, setBusy] = useState(false)
  const deck = decks.find(d => d.id === deckId)

  useEffect(() => { if (!workshops.length) loadWorkshops?.() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setDay(1) }, [deckId])

  const add = async () => {
    if (!deck) return
    setBusy(true)
    try {
      const store = useWorkshopStore.getState()
      await store.selectWorkshop(deck.id)
      // The session takes the module's name in the deck's language.
      const deckLang = (store.currentConfig?.workshop as any)?.language || deck.language || 'en'
      const named = (await api.getModules(deckLang)).find(m => m.id === module.id) || module
      useWorkshopStore.getState().addSession(day, moduleSession(named as unknown as LibModule, version) as any)
      await useWorkshopStore.getState().flushSave()
      showToast(L('libAdded'), 'success')
      onAdded(deck.id)
    } catch (err: any) {
      showToast(err?.message || L('openFailed'), 'error')
      setBusy(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={L('libAddToDeck')} size="md"
      footer={<div className="flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onClose}>{L('cancel')}</button>
        <button type="button" className="btn-primary" disabled={!deck || busy} onClick={add}>{L('acAdd')}</button>
      </div>}>
      <div className="grid gap-4">
        <p className="m-0 text-body-sm text-slate-700">{module.name} · {L(version === 'full' ? 'wsFull' : 'wsShort')}</p>
        <div>
          <label htmlFor="lib-deck" className="block mb-1 text-body-sm font-semibold text-fastr-ink">{L('libDeck')}</label>
          <select id="lib-deck" className={INPUT} value={deckId} onChange={e => setDeckId(e.target.value)}>
            <option value="">{L('libChooseDeck')}</option>
            {decks.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
        {deck && (deck.days || 1) > 1 && (
          <div>
            <label htmlFor="lib-day" className="block mb-1 text-body-sm font-semibold text-fastr-ink">{L('wsDay')}</label>
            <select id="lib-day" className={INPUT} value={day} onChange={e => setDay(Number(e.target.value))}>
              {Array.from({ length: deck.days || 1 }, (_, i) => <option key={i} value={i + 1}>{L('wsDay')} {i + 1}</option>)}
            </select>
          </div>
        )}
      </div>
    </Modal>
  )
}
