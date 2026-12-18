import { useEffect, useState } from 'react'
import { Modal } from '../../components/ui/Modal'
import { useWorkshopStore } from '../../stores/workshop'
import { t, type TranslationKey } from '../../i18n/translations'

const LABEL = 'block text-caption font-semibold text-slate-800 mb-1.5'
const INPUT = 'w-full min-h-[40px] bg-white border border-[#C9BFB4] rounded-md px-3 text-body-sm text-slate-900 focus:outline-none focus:border-fastr-secondary focus:ring-2 focus:ring-fastr-secondary/30 disabled:bg-slate-100 disabled:text-slate-500'
const AREA = `${INPUT} py-2 leading-relaxed`

type Key = 'title' | 'subtitle' | 'name' | 'country' | 'location' | 'venue' | 'facilitators' | 'contact_email' | 'website' | 'objectives' | 'expected_outputs'

/** One deck field: saves when you leave it; Escape puts the saved value back. */
function Field({ id, label, value, onCommit, disabled, multiline, type = 'text', placeholder }: {
  id: string; label: string; value: string; onCommit: (v: string) => void; disabled: boolean
  multiline?: boolean; type?: 'text' | 'email' | 'url' | 'date'; placeholder?: string
}) {
  const [draft, setDraft] = useState(value)
  useEffect(() => setDraft(value), [value])
  const commit = () => { if (draft !== value) onCommit(draft) }
  const common = {
    id, value: draft, disabled, placeholder,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDraft(e.target.value),
    onBlur: commit,
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setDraft(value) } },
  }
  return (
    <div>
      <label htmlFor={id} className={LABEL}>{label}</label>
      {multiline ? <textarea {...common} rows={5} className={AREA} /> : <input {...common} type={type} className={`${INPUT} ${type === 'date' ? 'tabular-nums' : ''}`} />}
    </div>
  )
}

const MONTHS: Record<string, string> = {
  january: '01', february: '02', march: '03', april: '04', may: '05', june: '06', july: '07', august: '08', september: '09', october: '10', november: '11', december: '12',
  janvier: '01', février: '02', mars: '03', avril: '04', mai: '05', juin: '06', juillet: '07', août: '08', septembre: '09', octobre: '10', novembre: '11', décembre: '12',
}

/** First and last day, from the saved dates or, for older decks, the written date ("12-14 March, 2026"). */
export function deckDates(ws: { start_date?: string; end_date?: string; date?: string }): { start: string; end: string } {
  let start = ws.start_date || ''
  let end = ws.end_date || ''
  if ((!start || !end) && ws.date) {
    const month = ws.date.toLowerCase().match(new RegExp(Object.keys(MONTHS).join('|')))
    const year = ws.date.match(/(\d{4})/)
    const days = ws.date.match(/(\d{1,2})\s*[-–]\s*(\d{1,2})/)
    if (month && year && days) {
      const mm = MONTHS[month[0]]
      if (!start) start = `${year[1]}-${mm}-${days[1].padStart(2, '0')}`
      if (!end) end = `${year[1]}-${mm}-${days[2].padStart(2, '0')}`
    }
  }
  return { start, end }
}

/** The deck's cover, workshop details and opening-slide text. */
export function DeckDetailsDialog({ open, onClose, locked }: { open: boolean; onClose: () => void; locked: boolean }) {
  const ui = useWorkshopStore(s => s.contentLanguage)
  const ws = useWorkshopStore(s => s.currentConfig?.workshop) as any
  const L = (k: TranslationKey) => t(k, ui)
  if (!open || !ws) return null
  const save = (u: Record<string, string>) => useWorkshopStore.getState().updateWorkshopSettings(u as any)
  const f = (k: Key, label: TranslationKey, extra: { multiline?: boolean; type?: 'text' | 'email' | 'url'; placeholder?: string } = {}) => (
    <Field id={`dd-${k}`} label={L(label)} value={ws[k] || ''} disabled={locked} onCommit={v => save({ [k]: v.trim() })} {...extra} />
  )
  const { start, end } = deckDates(ws)

  return (
    <Modal open onClose={onClose} title={L('ddTitle')} size="lg"
      footer={<button type="button" className="btn-primary" onClick={onClose}>{L('done')}</button>}>
      <div className="grid gap-7">
        <section aria-labelledby="dd-cover" className="grid gap-4">
          <h3 id="dd-cover" className="m-0 font-display font-semibold text-[17px] text-fastr-primary-dark">{L('ddCover')}</h3>
          <Field id="dd-title" label={L('ddPresTitle')} value={ws.title || ws.name || ''} disabled={locked} onCommit={v => save({ title: v.trim() })} />
          {f('subtitle', 'ddSubtitle')}
          <div>
            <label htmlFor="dd-theme" className={LABEL}>{L('ddStyle')}</label>
            <select id="dd-theme" className={INPUT} value={ws.theme || 'classic'} disabled={locked} onChange={e => save({ theme: e.target.value })}>
              <option value="classic">{L('ddStyleClassic')}</option>
              <option value="fastr2026">FASTR 2026</option>
              <option value="minimal">{L('ddStyleMinimal')}</option>
            </select>
          </div>
        </section>

        <section aria-labelledby="dd-workshop" className="grid gap-4 border-t border-fastr-rule pt-6">
          <h3 id="dd-workshop" className="m-0 font-display font-semibold text-[17px] text-fastr-primary-dark">{L('ddWorkshop')}</h3>
          {f('name', 'ddName')}
          <div className="grid grid-cols-2 gap-4">
            <Field id="dd-start" type="date" label={L('ddStart')} value={start} disabled={locked} onCommit={v => save({ start_date: v, end_date: end })} />
            <Field id="dd-end" type="date" label={L('ddEnd')} value={end} disabled={locked} onCommit={v => save({ start_date: start, end_date: v })} />
            {f('country', 'ddCountry')}
            {f('location', 'ddCity')}
          </div>
          {f('venue', 'ddVenue')}
          {f('facilitators', 'ddFacilitators')}
          <div className="grid grid-cols-2 gap-4">
            {f('contact_email', 'ddContact', { type: 'email' })}
            {f('website', 'ddWebsite', { type: 'url' })}
          </div>
        </section>

        <section aria-labelledby="dd-opening" className="grid gap-4 border-t border-fastr-rule pt-6">
          <h3 id="dd-opening" className="m-0 font-display font-semibold text-[17px] text-fastr-primary-dark">{L('ddOpening')}</h3>
          {f('objectives', 'ddObjectives', { multiline: true, placeholder: L('ddObjectivesExample') })}
          {f('expected_outputs', 'ddOutputs', { multiline: true, placeholder: L('ddOutputsExample') })}
        </section>
      </div>
    </Modal>
  )
}
