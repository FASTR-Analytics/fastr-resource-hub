import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { Module, Topic } from '../../../lib/api'

export interface ModuleListLabels {
  add: string
  addShort: string
  chooseSlides: string
  full: string
  short: string
  slides: string
  /** Singular of slides */
  slide: string
  addChosen: string
  cancel: string
  noMatch: string
}

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary'
const BTN = `min-h-[32px] px-3 rounded-md border text-body-sm font-semibold ${FOCUS}`

const count = (ts: Topic[] = []) => ts.reduce((n, t) => n + (t.slideCount || 0), 0)
/** Every topic of a module once (the plain list can repeat the versioned ones). */
const topicsOf = (m: Module) => [...new Map([...(m.fullTopics || []), ...(m.condensedTopics || []), ...(m.topics || [])].map(t => [t.id, t])).values()]

/** Tick the parts of a module to show. Full and short versions are listed apart. */
export function TopicChecklist({ module, selected, onToggle, labels, idPrefix }: {
  module: Module; selected: Set<string>; onToggle: (id: string) => void; labels: ModuleListLabels; idPrefix: string
}) {
  const groups: { label: string; topics: Topic[] }[] = []
  if (module.fullTopics?.length) groups.push({ label: labels.full, topics: module.fullTopics })
  if (module.condensedTopics?.length) groups.push({ label: labels.short, topics: module.condensedTopics })
  if (!groups.length) groups.push({ label: '', topics: module.topics || [] })
  return (
    <div className="grid gap-3">
      {groups.map(g => (
        <fieldset key={g.label} className="m-0 p-0 border-0">
          {g.label && groups.length > 1 && <legend className="text-caption font-semibold text-slate-800 mb-1">{g.label}</legend>}
          <ul className="list-none m-0 p-0">
            {g.topics.map(tp => {
              const id = `${idPrefix}-${tp.id}`
              return (
                <li key={tp.id}>
                  <label htmlFor={id} className="flex items-baseline gap-2 py-1 text-body-sm text-slate-800 cursor-pointer">
                    <input id={id} type="checkbox" className="accent-fastr-primary translate-y-[1px]" checked={selected.has(tp.id)} onChange={() => onToggle(tp.id)} />
                    <span className="flex-1 min-w-0">{tp.title}</span>
                    <span className="text-caption text-slate-600 tabular-nums whitespace-nowrap">{tp.slideCount} {tp.slideCount === 1 ? labels.slide : labels.slides}</span>
                  </label>
                </li>
              )
            })}
          </ul>
        </fieldset>
      ))}
    </div>
  )
}

/** The library's modules: add one whole, or choose some of its slides. */
export function ModuleList({ modules, query, onAdd, onAddPicked, disabled, labels }: {
  modules: Module[]
  query: string
  onAdd: (m: Module, variant: 'full' | 'condensed') => void
  onAddPicked: (m: Module, topicIds: string[]) => void
  disabled?: boolean
  labels: ModuleListLabels
}) {
  const [picking, setPicking] = useState<string | null>(null)
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const q = query.trim().toLowerCase()
  const shown = q
    ? modules.filter(m => m.name.toLowerCase().includes(q) || topicsOf(m).some(t => t.title.toLowerCase().includes(q)))
    : modules

  if (!shown.length) return <p className="m-0 text-body-sm text-slate-600">{labels.noMatch}</p>

  return (
    <ul className="list-none m-0 p-0 divide-y divide-fastr-rule border-y border-fastr-rule">
      {shown.map(m => {
        const full = count(m.fullTopics) || count(m.topics)
        const short = count(m.condensedTopics)
        const open = picking === m.id
        return (
          <li key={m.id} className="py-3">
            <p className="m-0 text-body-sm font-semibold text-fastr-ink">{m.name}</p>
            <p className="m-0 mt-0.5 text-caption text-slate-600 tabular-nums">
              {full} {labels.slides}{short ? ` · ${labels.short}: ${short} ${labels.slides}` : ''}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" disabled={disabled} onClick={() => onAdd(m, 'full')} className={`${BTN} border-fastr-primary bg-fastr-primary text-white hover:bg-fastr-primary-dark disabled:opacity-60`}>
                {labels.add}
              </button>
              {short > 0 && (
                <button type="button" disabled={disabled} onClick={() => onAdd(m, 'condensed')} className={`${BTN} border-fastr-primary text-fastr-primary-dark bg-white hover:bg-fastr-light disabled:opacity-60`}>
                  {labels.addShort}
                </button>
              )}
              <button
                type="button"
                aria-expanded={open}
                disabled={disabled}
                onClick={() => { setPicking(open ? null : m.id); setPicked(new Set()) }}
                className={`${BTN} border-transparent text-fastr-primary-dark hover:bg-fastr-light inline-flex items-center gap-1 disabled:opacity-60`}
              >
                {labels.chooseSlides}<ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
              </button>
            </div>
            {open && (
              <div className="mt-3 pl-3 border-l-2 border-fastr-secondary">
                <TopicChecklist module={m} selected={picked} idPrefix={`pick-${m.id}`} labels={labels}
                  onToggle={id => setPicked(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n })} />
                <div className="mt-3 flex gap-2">
                  <button type="button" disabled={!picked.size} onClick={() => { onAddPicked(m, [...picked]); setPicking(null) }}
                    className={`${BTN} border-fastr-primary bg-fastr-primary text-white hover:bg-fastr-primary-dark disabled:opacity-50`}>
                    {labels.addChosen.replace('{n}', String(count(topicsOf(m).filter(t => picked.has(t.id)))))}
                  </button>
                  <button type="button" onClick={() => setPicking(null)} className={`${BTN} border-transparent text-slate-700 hover:bg-slate-100`}>{labels.cancel}</button>
                </div>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
