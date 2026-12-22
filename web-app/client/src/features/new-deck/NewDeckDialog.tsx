import { useEffect, useMemo, useState } from 'react'
import api, { type Language, type WorkshopInfo, type DeckTemplateInfo } from '../../../lib/api'
import { Modal } from '../../components/ui/Modal'
import { t } from '../../i18n/translations'
import { useCountries } from '../../lib/useCountries'

export type StartFrom = 'template' | 'ai' | 'copy' | 'blank'

export interface NewDeckBasics {
  language: Language
  name: string
  countryCode: string
  countryName: string
  location: string
  start_date: string
  end_date: string
  days: number
}

export interface AIStep {
  /** Questions the AI asks before drafting; answer and send again */
  questions?: string[]
  /** The new deck's id once created */
  id?: string
}

interface NewDeckDialogProps {
  open: boolean
  uiLanguage: Language
  decks: WorkshopInfo[]
  /** Open with "Copy a past deck" chosen and this deck picked */
  copyFrom?: WorkshopInfo | null
  /** Way of starting chosen when the dialog opens */
  initialStart?: StartFrom
  onClose: () => void
  onCreated: (id: string) => void
  onAIGenerate: (basics: NewDeckBasics, prompt: string, answers?: { question: string; answer: string }[]) => Promise<AIStep>
  onCopy: (sourceId: string, basics: NewDeckBasics) => Promise<string>
}

const DECK_LANGUAGES: { id: Language; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'fr', label: 'Français' },
  { id: 'pt', label: 'Português' },
]

function addDays(iso: string, n: number): string {
  if (!iso) return ''
  const d = new Date(`${iso}T12:00:00`)
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

export function NewDeckDialog({ open, uiLanguage, decks, copyFrom, initialStart, onClose, onCreated, onAIGenerate, onCopy }: NewDeckDialogProps) {
  const L = uiLanguage
  const countries = useCountries()
  const [templates, setTemplates] = useState<DeckTemplateInfo[]>([])
  const [language, setLanguage] = useState<Language>(uiLanguage === 'fr' ? 'fr' : 'en')
  const [countryCode, setCountryCode] = useState('')
  const [name, setName] = useState('')
  const [nameTouched, setNameTouched] = useState(false)
  const [location, setLocation] = useState('')
  const [startDate, setStartDate] = useState('')
  const [days, setDays] = useState(2)
  const [start, setStart] = useState<StartFrom>('template')
  const [templateId, setTemplateId] = useState('intro-1day')
  const [prompt, setPrompt] = useState('')
  const [questions, setQuestions] = useState<string[]>([])
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [copyId, setCopyId] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    api.listDeckTemplates().then(setTemplates).catch(() => setTemplates([]))
    setError(null)
    setBusy(false)
    setQuestions([])
    setAnswers({})
    if (copyFrom) {
      setStart('copy')
      setCopyId(copyFrom.id)
      if (copyFrom.language) setLanguage(copyFrom.language)
      if (copyFrom.countryCode) setCountryCode(copyFrom.countryCode)
      setName(`${copyFrom.name} (${t('deckCopySuffix', copyFrom.language || L)})`)
      setNameTouched(true)
    } else {
      setStart(initialStart || 'template')
      setTemplateId('intro-1day')
      setCopyId('')
      setCountryCode('')
      setName(t('ndDefaultName', language))
      setNameTouched(false)
    }
  }, [open, copyFrom, initialStart]) // eslint-disable-line react-hooks/exhaustive-deps

  const sortedCountries = useMemo(
    () => [...countries].sort((a, b) => (a[language] || a.en).localeCompare(b[language] || b.en, language)),
    [countries, language],
  )
  const countryName = (code: string, lang: Language) => {
    const c = countries.find(x => x.iso3 === code)
    return c ? c[lang] || c.en : ''
  }

  const langTemplates = templates
    .filter(x => x.language === language)
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.name.localeCompare(b.name))
  // Keep the chosen template when the language changes; else the first one offered
  const template = langTemplates.find(x => x.id === templateId) || langTemplates[0]

  // Suggest a name from the talk (or "FASTR workshop") and the country until the user types one
  useEffect(() => {
    if (nameTouched) return
    const base = start === 'template' && template && template.id !== 'intro-1day' ? template.name : t('ndDefaultName', language)
    const cn = countryName(countryCode, language)
    setName(cn ? `${base} – ${cn}` : base)
  }, [countryCode, language, nameTouched, countries, start, template?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const effectiveDays = start === 'template' ? template?.days || 1 : days
  const copySource = decks.find(d => d.id === copyId)

  const basics = (): NewDeckBasics => ({
    language: start === 'copy' && copySource?.language ? copySource.language : language,
    name: name.trim(),
    countryCode,
    countryName: countryName(countryCode, start === 'copy' && copySource?.language ? copySource.language : language),
    location: location.trim(),
    start_date: startDate,
    end_date: startDate ? addDays(startDate, effectiveDays - 1) : '',
    days: effectiveDays,
  })

  const submit = async () => {
    setError(null)
    if (!name.trim()) return setError(t('ndNameRequired', L))
    if (start === 'copy' && !copyId) return setError(t('ndPickDeck', L))
    if (start === 'template' && !template) return setError(t('ndFailed', L))
    if (start === 'ai' && !prompt.trim()) return setError(t('ndDescribeFirst', L))
    setBusy(true)
    try {
      const b = basics()
      if (start === 'template' || start === 'blank') {
        const { id } = await api.createFromTemplate({
          templateId: start === 'blank' ? 'blank' : template!.id,
          language: b.language,
          name: b.name,
          countryCode: b.countryCode || undefined,
          location: b.location || undefined,
          start_date: b.start_date || undefined,
          end_date: b.end_date || undefined,
          days: b.days,
        })
        onCreated(id)
      } else if (start === 'copy') {
        onCreated(await onCopy(copyId, b))
      } else {
        const step = await onAIGenerate(b, prompt.trim(), questions.length
          ? questions.map((q, i) => ({ question: q, answer: answers[i] || '' }))
          : undefined)
        if (step.questions?.length) {
          setQuestions(step.questions)
          setAnswers({})
          setBusy(false)
          return
        }
        if (step.id) onCreated(step.id)
      }
    } catch (err: any) {
      setError(`${t('ndFailed', L)} ${err?.message || ''}`.trim())
      setBusy(false)
    }
  }

  const option = (id: StartFrom, title: string, desc: string, extra?: React.ReactNode) => (
    <div className={`border-b border-fastr-rule last:border-b-0 ${start === id ? 'bg-fastr-light/60' : ''}`}>
      <label className="flex items-start gap-3 px-4 py-3 cursor-pointer">
        <input
          type="radio"
          name="start-from"
          checked={start === id}
          onChange={() => setStart(id)}
          className="mt-1 w-4 h-4 accent-[#0A544F]"
        />
        <span>
          <span className="block text-body-sm font-semibold text-slate-900">{title}</span>
          <span className="block text-caption font-normal text-slate-600">{desc}</span>
        </span>
      </label>
      {start === id && extra && <div className="pl-11 pr-4 pb-4">{extra}</div>}
    </div>
  )

  const labelCls = 'block text-caption font-semibold text-slate-800 mb-1.5'
  const inputCls = 'w-full min-h-[40px] bg-white border border-[#C9BFB4] rounded-md px-3 text-body-sm text-slate-900 focus:outline-none focus:border-fastr-secondary focus:ring-2 focus:ring-fastr-secondary/30 disabled:bg-slate-100 disabled:text-slate-500'
  const languageLocked = start === 'copy'

  return (
    <Modal
      open={open}
      onClose={busy ? () => {} : onClose}
      size="lg"
      title={<span className="font-display text-[26px] text-fastr-primary-dark">{t('newDeck', L)}</span>}
      footer={
        <div className="flex items-center justify-end gap-3 w-full">
          {error && <p role="alert" className="mr-auto text-body-sm text-[#C53030] m-0">{error}</p>}
          <button type="button" className="btn-secondary min-h-[40px] px-4" onClick={onClose} disabled={busy}>{t('cancel', L)}</button>
          <button type="button" className="btn-primary min-h-[40px] px-4" onClick={submit} disabled={busy}>
            {busy ? (start === 'ai' ? t('ndDrafting', L) : t('ndCreating', L)) : t('ndCreate', L)}
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-2 gap-x-5 gap-y-4">
        <div>
          <span className={labelCls} id="nd-lang">{t('ndLanguage', L)}</span>
          <div role="radiogroup" aria-labelledby="nd-lang" className="inline-flex border border-fastr-primary rounded-md overflow-hidden">
            {DECK_LANGUAGES.map(l => {
              const on = (languageLocked && copySource?.language ? copySource.language : language) === l.id
              return (
                <button
                  key={l.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={languageLocked}
                  onClick={() => setLanguage(l.id)}
                  className={`px-4 min-h-[36px] text-body-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-fastr-secondary disabled:opacity-70 ${on ? 'bg-fastr-primary text-white' : 'bg-white text-fastr-primary-dark'}`}
                >
                  {l.label}
                </button>
              )
            })}
          </div>
        </div>
        <div>
          <label className={labelCls} htmlFor="nd-country">{t('ndCountry', L)}</label>
          <select id="nd-country" className={inputCls} value={countryCode} onChange={e => setCountryCode(e.target.value)}>
            <option value="">{t('ndCountryNone', L)}</option>
            {sortedCountries.map(c => <option key={c.iso3} value={c.iso3}>{c[language] || c.en}</option>)}
          </select>
        </div>
        <div className="col-span-2">
          <label className={labelCls} htmlFor="nd-name">{t('ndName', L)}</label>
          <input id="nd-name" className={inputCls} value={name} onChange={e => { setName(e.target.value); setNameTouched(true) }} />
        </div>
        <div>
          <label className={labelCls} htmlFor="nd-city">{t('ndCity', L)}</label>
          <input id="nd-city" className={inputCls} value={location} onChange={e => setLocation(e.target.value)} />
        </div>
        <div className="grid grid-cols-[1fr_110px] gap-3">
          <div>
            <label className={labelCls} htmlFor="nd-date">{t('ndFirstDay', L)}</label>
            <input id="nd-date" type="date" className={inputCls} value={startDate} onChange={e => setStartDate(e.target.value)} />
          </div>
          <div>
            <label className={labelCls} htmlFor="nd-days">{t('ndDays', L)}</label>
            <input
              id="nd-days"
              type="number"
              min={1}
              max={10}
              className={inputCls}
              value={start === 'template' ? effectiveDays : days}
              disabled={start === 'template' || start === 'copy'}
              onChange={e => setDays(Math.min(10, Math.max(1, Number(e.target.value) || 1)))}
            />
          </div>
        </div>
      </div>

      <div className="mt-6">
        <span className={labelCls}>{t('ndStartFrom', L)}</span>
        <div role="radiogroup" className="border border-fastr-rule rounded-md overflow-hidden bg-white">
          {langTemplates.length > 0 && option('template', t('ndTemplate', L), t('ndTemplateDesc', L), (
            <div role="radiogroup" aria-label={t('ndTemplate', L)} className="border-t border-fastr-rule">
              {langTemplates.map(x => (
                <label key={x.id} className="flex items-start gap-3 py-2.5 border-b border-fastr-rule last:border-b-0 cursor-pointer">
                  <input
                    type="radio"
                    name="nd-template"
                    checked={template?.id === x.id}
                    onChange={() => setTemplateId(x.id)}
                    className="mt-1 w-4 h-4 shrink-0 accent-[#0A544F]"
                  />
                  <span>
                    <span className="block text-body-sm font-semibold text-slate-900">{x.name}</span>
                    {x.description && <span className="block text-caption text-slate-600">{x.description}</span>}
                  </span>
                </label>
              ))}
            </div>
          ))}
          {option('ai', t('ndAI', L), t('ndAIDesc', L), (
            <div className="space-y-3">
              <textarea
                aria-label={t('ndAI', L)}
                className={`${inputCls} py-2 min-h-[84px]`}
                placeholder={t('ndAIPlaceholder', language)}
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
              />
              {questions.length > 0 && (
                <div className="space-y-3">
                  <p className="text-body-sm font-semibold text-slate-900 m-0">{t('ndAIQuestions', L)}</p>
                  {questions.map((q, i) => (
                    <div key={i}>
                      <label className="block text-body-sm text-slate-800 mb-1" htmlFor={`nd-q${i}`}>{q}</label>
                      <input id={`nd-q${i}`} className={inputCls} value={answers[i] || ''} onChange={e => setAnswers({ ...answers, [i]: e.target.value })} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          {decks.length > 0 && option('copy', t('ndCopy', L), t('ndCopyDesc', L), (
            <div>
              <label className="sr-only" htmlFor="nd-copy">{t('ndCopyPick', L)}</label>
              <select id="nd-copy" className={inputCls} value={copyId} onChange={e => setCopyId(e.target.value)}>
                <option value="">{t('ndCopyPick', L)}</option>
                {decks.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
          ))}
          {option('blank', t('ndBlank', L), t('ndBlankDesc', L))}
        </div>
      </div>
    </Modal>
  )
}
