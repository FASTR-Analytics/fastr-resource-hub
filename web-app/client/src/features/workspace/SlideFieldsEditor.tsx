import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react'
import { MAX_POINTS, type SlideFields } from '../../lib/slideShape'

const LABEL = 'block text-caption font-semibold text-slate-800 mb-1.5'
const INPUT = 'w-full bg-white border border-[#C9BFB4] rounded-md px-3 text-body-sm text-slate-900 focus:outline-none focus:border-fastr-secondary focus:ring-2 focus:ring-fastr-secondary/30 disabled:bg-slate-100 disabled:text-slate-500'
const ICON_BTN = 'inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-700 hover:bg-slate-100 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary'

export interface FieldLabels {
  title: string; text: string; points: string; addPoint: string; after: string; notes: string
  moveUp: string; moveDown: string; removePoint: string; point: string
}

/** The fields of a simple slide: title, text, points (add, remove, reorder),
 *  text below the points, presenter notes. */
export function SlideFieldsEditor({ fields, onChange, labels, disabled }: {
  fields: SlideFields; onChange: (f: SlideFields) => void; labels: FieldLabels; disabled?: boolean
}) {
  const set = (patch: Partial<SlideFields>) => onChange({ ...fields, ...patch })
  const setPoint = (i: number, v: string) => set({ points: fields.points.map((p, k) => (k === i ? v : p)) })
  const movePoint = (i: number, d: number) => {
    const p = [...fields.points]
    ;[p[i], p[i + d]] = [p[i + d], p[i]]
    set({ points: p })
  }
  const rows = (s: string) => Math.min(8, Math.max(2, s.split('\n').length + 1))

  return (
    <div className="grid gap-4">
      <div>
        <label htmlFor="sf-title" className={LABEL}>{labels.title}</label>
        <input id="sf-title" className={`${INPUT} min-h-[40px]`} value={fields.title} disabled={disabled}
          onChange={e => set({ title: e.target.value })} />
      </div>
      <div>
        <label htmlFor="sf-text" className={LABEL}>{labels.text}</label>
        <textarea id="sf-text" className={`${INPUT} py-2 leading-relaxed`} rows={rows(fields.text)} value={fields.text}
          disabled={disabled} onChange={e => set({ text: e.target.value })} />
      </div>
      <fieldset className="m-0 p-0 border-0 min-w-0">
        <legend className={LABEL}>{labels.points}</legend>
        <ol className="m-0 p-0 list-none grid gap-2">
          {fields.points.map((p, i) => (
            <li key={i} className="flex items-center gap-1">
              <span aria-hidden className="w-4 text-fastr-primary">•</span>
              <input aria-label={`${labels.point} ${i + 1}`} className={`${INPUT} min-h-[36px] flex-1`} value={p} disabled={disabled}
                onChange={e => setPoint(i, e.target.value)} />
              <button type="button" className={ICON_BTN} aria-label={`${labels.moveUp}: ${i + 1}`} disabled={disabled || i === 0}
                onClick={() => movePoint(i, -1)}><ArrowUp className="w-4 h-4" aria-hidden /></button>
              <button type="button" className={ICON_BTN} aria-label={`${labels.moveDown}: ${i + 1}`} disabled={disabled || i === fields.points.length - 1}
                onClick={() => movePoint(i, 1)}><ArrowDown className="w-4 h-4" aria-hidden /></button>
              <button type="button" className={ICON_BTN} aria-label={`${labels.removePoint}: ${i + 1}`} disabled={disabled}
                onClick={() => set({ points: fields.points.filter((_, k) => k !== i) })}><X className="w-4 h-4" aria-hidden /></button>
            </li>
          ))}
        </ol>
        <button type="button" className="btn-secondary mt-2" disabled={disabled || fields.points.length >= MAX_POINTS}
          onClick={() => set({ points: [...fields.points, ''] })}>
          <Plus className="w-4 h-4" aria-hidden />{labels.addPoint}
        </button>
      </fieldset>
      {(fields.points.length > 0 || fields.after) && (
        <div>
          <label htmlFor="sf-after" className={LABEL}>{labels.after}</label>
          <textarea id="sf-after" className={`${INPUT} py-2 leading-relaxed`} rows={rows(fields.after)} value={fields.after}
            disabled={disabled} onChange={e => set({ after: e.target.value })} />
        </div>
      )}
      <div>
        <label htmlFor="sf-notes" className={LABEL}>{labels.notes}</label>
        <textarea id="sf-notes" className={`${INPUT} py-2 leading-relaxed`} rows={rows(fields.notes)} value={fields.notes}
          disabled={disabled} onChange={e => set({ notes: e.target.value })} />
      </div>
    </div>
  )
}
