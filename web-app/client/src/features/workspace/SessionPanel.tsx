import { useEffect, useRef, useState } from 'react'
import { useWorkshopStore } from '../../stores/workshop'
import { t, type TranslationKey } from '../../i18n/translations'
import { isFixed, type OutlineDay, type OutlineSession } from './outlineModel'
import { switchVariant, variantInfo, type Variant } from './sessionVariant'

const LABEL = 'block text-caption font-semibold text-slate-800 mb-1.5'
const INPUT = 'w-full min-h-[40px] bg-white border border-[#C9BFB4] rounded-md px-3 text-body-sm text-slate-900 focus:outline-none focus:border-fastr-secondary focus:ring-2 focus:ring-fastr-secondary/30 disabled:bg-slate-100 disabled:text-slate-500'

/** A text field that saves when you leave it or press Enter; Escape puts the saved value back. */
function CommitField({ id, label, value, onCommit, type = 'text', disabled, placeholder, min }: {
  id: string; label: string; value: string; onCommit: (v: string) => void
  type?: 'text' | 'number' | 'time'; disabled?: boolean; placeholder?: string; min?: number
}) {
  const [draft, setDraft] = useState(value)
  useEffect(() => setDraft(value), [value])
  const commit = () => { if (draft !== value) onCommit(draft) }
  return (
    <div>
      <label htmlFor={id} className={LABEL}>{label}</label>
      <input
        id={id}
        type={type}
        min={min}
        className={`${INPUT} ${type !== 'text' ? 'tabular-nums' : ''}`}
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
    </div>
  )
}

interface Props {
  session: OutlineSession
  day: OutlineDay
  /** True when session.slides was built from the deck as it is now. */
  slidesCurrent: boolean
  locked: boolean
  onRemove: ((s: OutlineSession) => void) | null
}

export function SessionPanel({ session, day, slidesCurrent, locked, onRemove }: Props) {
  const ui = useWorkshopStore(s => s.contentLanguage)
  const raw: any = useWorkshopStore(s => (s.currentConfig?.schedule as any)?.[`day${session.day}`]?.[session.index])
  const library = useWorkshopStore(s => s.contentLibrary)
  const L = (k: TranslationKey) => t(k, ui)
  const store = useWorkshopStore.getState
  const update = (u: Record<string, unknown>) => store().updateSession(session.day, session.index, u as any)

  const module = session.module ? library.find(m => m.id === session.module) : undefined
  const variant = raw ? variantInfo(raw, module) : null
  const setVariant = (v: Variant) => { if (module && raw) { const u = switchVariant(raw, module, v); if (Object.keys(u).length) update(u) } }
  const key = session.id

  // The deck adds its own slides around the module's (an opening slide,
  // extra slides): remember that difference so both counts match the deck,
  // and the count changes the moment the version does.
  const extra = useRef(new Map<string, number>())
  if (variant && slidesCurrent) extra.current.set(key, session.slides.length - (variant.current === 'full' ? variant.full : variant.short))
  const add = extra.current.get(key)
  const fullCount = variant && add !== undefined ? variant.full + add : variant?.full
  const shortCount = variant && add !== undefined ? variant.short + add : variant?.short
  const slideCount = variant && add !== undefined ? (variant.current === 'full' ? fullCount : shortCount) : session.slides.length

  return (
    <div className="grid gap-6">
      <section aria-labelledby="sp-heading" className="grid gap-4">
        <h2 id="sp-heading" className="m-0 font-display font-semibold text-[17px] text-fastr-primary-dark">{L('wsSession')}</h2>
        <CommitField key={`t-${key}`} id="sp-title" label={L('wsTitle')} value={session.name} disabled={locked}
          onCommit={v => v.trim() && update({ session: v.trim() })} />

        {variant && (
          <div>
            <span id="sp-length" className={LABEL}>{L('wsLength')}</span>
            <div role="radiogroup" aria-labelledby="sp-length" className="grid grid-cols-2 border border-fastr-primary rounded-md overflow-hidden">
              {(['full', 'condensed'] as const).map(v => {
                const on = variant.current === v
                return (
                  <button key={v} type="button" role="radio" aria-checked={on} disabled={locked} onClick={() => setVariant(v)}
                    className={`min-h-[36px] text-body-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-fastr-secondary disabled:opacity-70 ${on ? 'bg-fastr-primary text-white' : 'bg-white text-fastr-primary-dark'}`}>
                    {L(v === 'full' ? 'wsFull' : 'wsShort')}
                  </button>
                )
              })}
            </div>
            <p className="m-0 mt-1.5 text-caption text-slate-600 tabular-nums">
              {L('wsFull')}: {fullCount} {L('wsSlidesLower')} · {L('wsShort')}: {shortCount} {L('wsSlidesLower')}
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className={LABEL}>{L('wsStart')}</span>
            <p className="m-0 min-h-[40px] flex items-center text-body-sm tabular-nums text-slate-900">{session.start}</p>
          </div>
          <CommitField key={`m-${key}`} id="sp-minutes" type="number" min={0} label={L('wsMinutes')} value={String(session.minutes)} disabled={locked}
            onCommit={v => { const n = Math.max(0, Math.round(Number(v))); if (Number.isFinite(n)) update({ duration: n }) }} />
        </div>

        <p className="m-0 text-body-sm text-slate-700 tabular-nums" aria-live="polite">{slideCount} {L('wsSlidesLower')}</p>

        <CommitField key={`p-${key}`} id="sp-presenter" label={L('wsPresenter')} value={raw?.speaker || ''} placeholder={L('wsAddName')} disabled={locked}
          onCommit={v => update({ speaker: v.trim() || undefined })} />

        {onRemove && !isFixed(session.type) && (
          <button type="button" onClick={() => onRemove(session)}
            className="justify-self-start min-h-[36px] px-3 rounded-md border border-[#C53030]/60 text-body-sm font-semibold text-[#C53030] hover:bg-[#FDE8E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C53030]/40">
            {L('wsRemove')}
          </button>
        )}
      </section>

      <section aria-labelledby="sp-day" className="grid gap-4 border-t border-fastr-rule pt-5">
        <h2 id="sp-day" className="m-0 font-display font-semibold text-[17px] text-fastr-primary-dark">{L('wsDay')} {day.day}</h2>
        <CommitField key={`dt-${day.day}`} id="sp-day-title" label={L('wsDayTitle')} value={day.title} disabled={locked}
          onCommit={v => store().updateDayTitle(day.day, v.trim())} />
        <CommitField key={`ds-${day.day}`} id="sp-day-start" type="time" label={L('wsDayStarts')} value={day.start} disabled={locked}
          onCommit={v => /^\d{2}:\d{2}$/.test(v) && store().updateDayStartTime(day.day, v)} />
      </section>
    </div>
  )
}
