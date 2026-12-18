import { useEffect, useRef, useState } from 'react'
import { ChevronDown, PanelRightClose } from 'lucide-react'
import { useWorkshopStore } from '../../stores/workshop'
import { t, type TranslationKey } from '../../i18n/translations'
import type { Module } from '../../../lib/api'
import { isFixed, type OutlineDay, type OutlineSession } from './outlineModel'
import { switchVariant, variantInfo, type Variant } from './sessionVariant'
import { useDeckLibrary } from './useDeckLibrary'
import { pickedSession, type LibModule } from './newSession'
import { deckHandoutGroups, type HandoutGroupLite, type HandoutLink } from './deckHandouts'

const LABEL = 'block text-caption font-semibold text-slate-800 mb-1.5'
const INPUT = 'w-full min-h-[40px] bg-white border border-[#C9BFB4] rounded-md px-3 text-body-sm text-slate-900 focus:outline-none focus:border-fastr-secondary focus:ring-2 focus:ring-fastr-secondary/30 disabled:bg-slate-100 disabled:text-slate-500'
const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary'

/** A text field that saves when you leave it or press Enter; Escape puts the saved value back. */
function CommitField({ id, label, value, onCommit, type = 'text', disabled, placeholder, min, className = INPUT, ariaLabel }: {
  id: string; label?: string; value: string; onCommit: (v: string) => void
  type?: 'text' | 'number' | 'time'; disabled?: boolean; placeholder?: string; min?: number; className?: string; ariaLabel?: string
}) {
  const [draft, setDraft] = useState(value)
  useEffect(() => setDraft(value), [value])
  const commit = () => { if (draft !== value) onCommit(draft) }
  const input = (
    <input
      id={id}
      type={type}
      min={min}
      aria-label={ariaLabel}
      className={`${className} ${type !== 'text' ? 'tabular-nums' : ''}`}
      value={draft}
      disabled={disabled}
      placeholder={placeholder}
      onChange={e => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={e => {
        if (e.key === 'Enter') { e.preventDefault(); commit(); (e.target as HTMLInputElement).blur() }
        if (e.key === 'Escape') { setDraft(value) }
      }}
    />
  )
  if (!label) return input
  return (
    <div>
      <label htmlFor={id} className={LABEL}>{label}</label>
      {input}
    </div>
  )
}

/** The session title as the panel heading: wraps, saves on Enter or leaving. */
function TitleField({ value, disabled, label, onCommit }: { value: string; disabled: boolean; label: string; onCommit: (v: string) => void }) {
  const [draft, setDraft] = useState(value)
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => setDraft(value), [value])
  useEffect(() => { const el = ref.current; if (el) { el.style.height = 'auto'; el.style.height = `${el.scrollHeight}px` } }, [draft])
  const commit = () => { const v = draft.replace(/\s+/g, ' ').trim(); if (v && v !== value) onCommit(v); else setDraft(value) }
  return (
    <textarea ref={ref} id="sp-title" aria-label={label} rows={1} value={draft} disabled={disabled}
      onChange={e => setDraft(e.target.value)} onBlur={commit}
      onKeyDown={e => {
        if (e.key === 'Enter') { e.preventDefault(); (e.target as HTMLTextAreaElement).blur() }
        if (e.key === 'Escape') { setDraft(value) }
      }}
      className="block w-full resize-none overflow-hidden px-0 py-0.5 bg-transparent border-0 border-b border-dashed border-[#C9BFB4] rounded-none font-display font-semibold text-[20px] leading-tight text-fastr-primary-dark hover:border-fastr-secondary focus:outline-none focus:ring-0 focus:border-solid focus:border-fastr-secondary disabled:border-transparent" />
  )
}

type HandoutItem = HandoutLink & { thumbUrl?: string | null }
type HandoutGroup = HandoutGroupLite & { handouts: HandoutItem[] }
const handoutCache = new Map<string, Promise<HandoutGroup[]>>()
function loadHandouts(lang: string) {
  if (!handoutCache.has(lang)) {
    const p: Promise<HandoutGroup[]> = fetch(`/api/content/handouts?language=${encodeURIComponent(lang)}`, { credentials: 'include' })
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json() })
    p.catch(() => handoutCache.delete(lang))
    handoutCache.set(lang, p)
  }
  return handoutCache.get(lang)!
}

/** The participant handouts that go with one module, in the deck language. */
function useModuleHandouts(moduleId: string | null, lang: string): HandoutItem[] {
  const [items, setItems] = useState<HandoutItem[]>([])
  useEffect(() => {
    setItems([])
    if (!moduleId) return
    let live = true
    loadHandouts(lang).then(all => {
      if (!live) return
      const groups = deckHandoutGroups(all, new Set([moduleId]))
      setItems(groups.flatMap(g => g.handouts).filter(h => h.type === 'participant'))
    }).catch(() => {})
    return () => { live = false }
  }, [moduleId, lang])
  return items
}

const toMin = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return (h || 0) * 60 + (m || 0) }
const clock = (n: number) => `${String(Math.floor(n / 60) % 24).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`

interface Props {
  session: OutlineSession
  day: OutlineDay
  /** True when session.slides was built from the deck as it is now. */
  slidesCurrent: boolean
  locked: boolean
  onRemove: ((s: OutlineSession) => void) | null
  onCollapse: () => void
  /** Deletes a day; null when the deck is locked or has one day. */
  onDeleteDay: ((day: number) => void) | null
}

export function SessionPanel({ session, day, slidesCurrent, locked, onRemove, onCollapse, onDeleteDay }: Props) {
  const ui = useWorkshopStore(s => s.contentLanguage)
  const raw: any = useWorkshopStore(s => (s.currentConfig?.schedule as any)?.[`day${session.day}`]?.[session.index])
  const dayEnd: string = useWorkshopStore(s => {
    const sc: any = s.currentConfig?.schedule
    return sc?.day_end_times?.[session.day] || sc?.day_end_times?.[String(session.day)] || (s.currentConfig?.workshop as any)?.day_end_time || '17:00'
  })
  const deckLang = ((useWorkshopStore(s => s.currentConfig?.workshop) as any)?.language || 'en') as 'en' | 'fr' | 'pt'
  const library = useDeckLibrary(deckLang)?.modules || []
  const L = (k: TranslationKey) => t(k, ui)
  const [partsOpen, setPartsOpen] = useState(() => localStorage.getItem('fastr.sessionPartsOpen') === '1')
  useEffect(() => localStorage.setItem('fastr.sessionPartsOpen', partsOpen ? '1' : '0'), [partsOpen])
  const store = useWorkshopStore.getState
  const update = (u: Record<string, unknown>) => store().updateSession(session.day, session.index, u as any)

  const module: Module | undefined = session.module ? library.find(m => m.id === session.module) : undefined
  const lib = module as unknown as LibModule | undefined
  const handouts = useModuleHandouts(session.module, deckLang)
  const variant = raw ? variantInfo(raw, lib) : null
  const key = session.id
  const isDay = isFixed(session.type)
  const isBreak = session.type === 'break'

  const fullT = module?.fullTopics || []
  const shortT = module?.condensedTopics || []
  const twoVersions = fullT.length > 0 && shortT.length > 0
  const allT = [...fullT, ...shortT, ...(module?.topics || [])]
  const picked: string[] = (raw?.topics || []).filter((id: string) => allT.some(tp => tp.id === id))
  // The version the session shows: from the switch, or from its pick.
  const version: Variant = variant ? variant.current
    : picked.length && picked.every(id => shortT.some(tp => tp.id === id)) ? 'condensed'
    : picked.length ? 'full' : raw?.version === 'condensed' && shortT.length ? 'condensed' : 'full'
  const partList = version === 'condensed' && shortT.length ? shortT : fullT.length ? fullT : module?.topics?.length ? module.topics : shortT
  const shown = new Set(picked.length ? picked : partList.map(tp => tp.id))

  const setVersion = (v: Variant) => {
    if (!lib || !raw) return
    if (variant) { const u = switchVariant(raw, lib, v); if (Object.keys(u).length) update(u); return }
    const p = pickedSession(lib, (v === 'condensed' ? shortT : fullT).map(tp => tp.id))
    update({ topics: p.topics, version: v, duration: p.duration })
  }
  const togglePart = (id: string) => {
    if (!lib) return
    const next = new Set([...shown].filter(x => partList.some(tp => tp.id === x)))
    if (next.has(id)) { if (next.size === 1) return; next.delete(id) } else next.add(id)
    const p = pickedSession(lib, partList.filter(tp => next.has(tp.id)).map(tp => tp.id))
    update({ topics: p.topics, version: p.version, duration: p.duration })
  }

  // The deck adds its own slides around the module's (an opening slide,
  // extra slides): remember that difference so both counts match the deck.
  const sum = (ts: { slideCount: number }[]) => ts.reduce((n, tp) => n + (tp.slideCount || 0), 0)
  const extra = useRef(new Map<string, number>())
  if (module && slidesCurrent) extra.current.set(key, session.slides.length - sum(partList.filter(tp => shown.has(tp.id))))
  const add = Math.max(0, extra.current.get(key) ?? 0)

  const end = clock(toMin(session.start) + session.minutes)
  const dayHeading = `${L('wsDay')} ${day.day}`

  return (
    <div className="grid gap-6">
      <div className="flex items-start gap-2">
        {isDay ? (
          <h2 className="flex-1 m-0 font-display font-semibold text-[20px] leading-tight text-fastr-primary-dark">{dayHeading}</h2>
        ) : (
          <div className="flex-1 min-w-0">
            <TitleField key={`t-${key}`} value={session.name} disabled={locked} label={L('wsTitle')} onCommit={v => update({ session: v })} />
          </div>
        )}
        <button type="button" onClick={onCollapse} aria-label={L('spHide')} title={L('spHide')}
          className={`flex-shrink-0 w-8 h-8 -mr-2 inline-flex items-center justify-center rounded-md text-slate-600 hover:bg-fastr-light hover:text-fastr-primary-dark ${FOCUS}`}>
          <PanelRightClose className="w-4 h-4" aria-hidden />
        </button>
      </div>

      {isDay ? (
        <div className="grid gap-4 -mt-2">
          <CommitField key={`dt-${day.day}`} id="sp-day-title" label={L('wsDayTitle')} value={day.title} disabled={locked}
            placeholder={dayHeading} onCommit={v => store().updateDayTitle(day.day, v.trim())} />
          <div className="grid grid-cols-2 gap-3">
            <CommitField key={`ds-${day.day}`} id="sp-day-start" type="time" label={L('wsDayStarts')} value={day.start} disabled={locked}
              onCommit={v => /^\d{2}:\d{2}$/.test(v) && store().updateDayStartTime(day.day, v)} />
            <CommitField key={`de-${day.day}`} id="sp-day-end" type="time" label={L('wsDayEnds')} value={dayEnd} disabled={locked}
              onCommit={v => /^\d{2}:\d{2}$/.test(v) && store().updateDayEndTime(day.day, v)} />
          </div>
          {onDeleteDay && day.day > 1 && (
            <button type="button" onClick={() => onDeleteDay(day.day)}
              className="justify-self-start -ml-1 px-1 min-h-[32px] rounded-sm text-body-sm font-semibold text-[#C53030] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C53030]/40">
              {L('wsDeleteDay').replace('{n}', String(day.day))}
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="-mt-3 flex items-center gap-2">
            <p className="m-0 flex-1 text-body-sm text-slate-800 tabular-nums">{L('spFromTo').replace('{start}', session.start).replace('{end}', end)}</p>
            <CommitField key={`m-${key}`} id="sp-minutes" type="number" min={0} ariaLabel={L('wsMinutes')} value={String(session.minutes)} disabled={locked}
              className={`${INPUT} !w-[64px] !min-h-[36px] text-right`}
              onCommit={v => { const n = Math.max(0, Math.round(Number(v))); if (Number.isFinite(n)) update({ duration: n }) }} />
            <span className="text-body-sm text-slate-700" aria-hidden>{L('spMin')}</span>
          </div>

          {module && (
            <div>
              <span className={LABEL}>{L('spModule')}</span>
              <p className="m-0 text-body-sm font-semibold text-fastr-primary">{module.name}</p>
            </div>
          )}

          {module && twoVersions && (
            <fieldset className="m-0 p-0 border-0" disabled={locked}>
              <legend className={LABEL}>{L('spVersion')}</legend>
              {(['full', 'condensed'] as const).map(v => (
                <label key={v} className="flex items-center gap-2 py-1.5 text-body-sm text-slate-900 cursor-pointer">
                  <input type="radio" name={`sp-version-${key}`} className="accent-fastr-primary w-4 h-4" checked={!!variant && version === v} onChange={() => setVersion(v)} />
                  <span className="flex-1">{L(v === 'full' ? 'wsFull' : 'wsShort')}</span>
                  <span className="text-caption text-slate-600 tabular-nums">{sum(v === 'full' ? fullT : shortT) + add} {L('wsSlidesLower')}</span>
                </label>
              ))}
            </fieldset>
          )}

          {module && partList.length > 1 && (
            <div>
              <button type="button" aria-expanded={partsOpen} aria-controls="sp-parts" onClick={() => setPartsOpen(o => !o)}
                className={`w-full flex items-center gap-2 -mx-1 px-1 min-h-[32px] rounded-sm text-left hover:bg-fastr-light-warm ${FOCUS}`}>
                <span className="flex-1 text-caption font-semibold text-slate-800">{L('spParts')}</span>
                <span className="text-caption text-slate-600 tabular-nums">{L('spPartsCount').replace('{n}', String(partList.filter(tp => shown.has(tp.id)).length)).replace('{total}', String(partList.length))}</span>
                <ChevronDown className={`w-4 h-4 text-slate-600 transition-transform ${partsOpen ? 'rotate-180' : ''}`} aria-hidden />
              </button>
            {partsOpen && (
            <fieldset id="sp-parts" className="m-0 mt-1 p-0 border-0" disabled={locked}>
              <legend className="sr-only">{L('spParts')}</legend>
              <ul className="list-none m-0 p-0">
                {partList.map(tp => (
                  <li key={tp.id}>
                    <label className="flex items-baseline gap-2 py-1 text-body-sm text-slate-800 cursor-pointer">
                      <input type="checkbox" className="accent-fastr-primary translate-y-[1px]" checked={shown.has(tp.id)} onChange={() => togglePart(tp.id)} />
                      <span className="flex-1 min-w-0">{tp.title}</span>
                      <span className="text-caption text-slate-600 tabular-nums">{tp.slideCount}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>
            )}
            </div>
          )}

          {!isBreak && (
            <CommitField key={`p-${key}`} id="sp-presenter" label={L('wsPresenter')} value={raw?.speaker || ''} placeholder={L('wsAddName')} disabled={locked}
              onCommit={v => update({ speaker: v.trim() || undefined })} />
          )}

          {handouts.length > 0 && (
            <div>
              <span className={LABEL}>{L('spHandouts')}</span>
              <ul className="list-none m-0 p-0 grid gap-2">
                {handouts.map(h => (
                  <li key={h.id}>
                    <a href={h.pdfUrl || undefined} target="_blank" rel="noreferrer" className={`flex items-center gap-3 rounded-sm group ${FOCUS}`}>
                      {h.thumbUrl
                        ? <img src={h.thumbUrl} alt="" className="w-11 h-[62px] object-cover object-top border border-fastr-rule bg-white flex-shrink-0" />
                        : <span className="w-11 h-[62px] border border-fastr-rule bg-fastr-light-warm flex-shrink-0" aria-hidden />}
                      <span className="min-w-0">
                        <span className="block text-body-sm font-semibold text-fastr-primary-dark group-hover:underline">{h.title}</span>
                        <span className="block text-caption text-slate-600">{L('wsHandoutParticipant')}, PDF</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {onRemove && (
            <button type="button" onClick={() => onRemove(session)}
              className="justify-self-start -ml-1 px-1 min-h-[32px] rounded-sm text-body-sm font-semibold text-[#C53030] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C53030]/40">
              {L('spRemoveSession')}
            </button>
          )}
        </>
      )}
    </div>
  )
}
