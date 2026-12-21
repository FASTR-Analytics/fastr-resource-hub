import { useEffect, useState } from 'react'
import { useWorkshopStore } from '../../stores/workshop'
import { t, type TranslationKey } from '../../i18n/translations'
import { HandoutViewer } from './HandoutViewer'

type Lang = 'en' | 'fr'

interface Handout {
  id: string
  title: string
  type: 'participant' | 'facilitator'
  duration: string | null
  pdfUrl: string | null
  thumbUrl: string | null
}
interface Group { moduleId: string; moduleName: string; handouts: Handout[] }

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary'
const SEG = (on: boolean) => `min-h-[32px] px-3 text-body-sm font-semibold ${FOCUS} ${on ? 'bg-fastr-primary text-white' : 'bg-white text-fastr-ink hover:bg-fastr-light'}`

/** The Library's handouts: a group per module on the left, every handout
 *  of the chosen group on the right with a picture of its first page. */
export function HandoutsPage() {
  const ui = useWorkshopStore(s => s.contentLanguage)
  const L = (k: TranslationKey) => t(k, ui)
  const [lang, setLang] = useState<Lang>(ui === 'fr' ? 'fr' : 'en')
  const [groups, setGroups] = useState<Group[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [currentId, setCurrentId] = useState<string | null>(null)
  const [reading, setReading] = useState<{ title: string; pdfUrl: string } | null>(null)

  useEffect(() => {
    let live = true
    setGroups(null); setFailed(false)
    fetch(`/api/content/handouts?language=${lang}`, { credentials: 'include' })
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json() })
      .then((g: Group[]) => { if (live) setGroups(g.filter(x => x.handouts.length)) })
      .catch(() => { if (live) { setGroups([]); setFailed(true) } })
    return () => { live = false }
  }, [lang])

  // Keep the same group when switching language, when it exists there.
  const current = groups?.find(g => g.moduleId === currentId) || groups?.[0] || null
  const count = (n: number) => `${n} ${L(n === 1 ? 'hoOne' : 'hoMany')}`
  const parts: [TranslationKey, Handout[]][] = current
    ? [['wsHandoutParticipant', current.handouts.filter(h => h.type !== 'facilitator')],
       ['wsHandoutFacilitator', current.handouts.filter(h => h.type === 'facilitator')]]
    : []

  return (
    <div className="h-full min-h-0 grid grid-cols-[320px_minmax(0,1fr)] bg-[#FBF8F4]">
      <nav aria-label={L('hoGroups')} className="min-h-0 flex flex-col bg-white border-r border-fastr-rule">
        <div className="px-5 pt-5 pb-3">
          <div role="group" aria-label={L('libLanguage')} className="inline-flex w-max border border-[#C9BFB4] rounded-md overflow-hidden">
            {(['en', 'fr'] as const).map(l => (
              <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={SEG(lang === l)}>{l === 'en' ? 'English' : 'Français'}</button>
            ))}
          </div>
        </div>
        <ul className="list-none m-0 p-0 flex-1 min-h-0 overflow-y-auto border-t border-fastr-rule">
          {!groups ? (
            <li className="px-5 py-3 text-body-sm text-slate-600">{L('loading')}</li>
          ) : groups.map(g => {
            const on = g.moduleId === current?.moduleId
            return (
              <li key={g.moduleId}>
                <button type="button" aria-current={on ? 'true' : undefined} onClick={() => setCurrentId(g.moduleId)}
                  className={`w-full text-left px-5 py-2.5 border-b border-fastr-rule ${FOCUS} ${on ? 'bg-fastr-light' : 'hover:bg-slate-50'}`}>
                  <span className={`block text-body-sm ${on ? 'font-semibold text-fastr-primary-dark' : 'text-fastr-ink'}`}>{g.moduleName}</span>
                  <span className="block text-[13px] text-slate-600">{count(g.handouts.length)}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <main className="min-h-0 overflow-y-auto px-8 py-6">
        {failed ? (
          <p role="alert" className="m-0 text-body-sm text-[#9B1C1C]">{L('hoFailed')}</p>
        ) : groups && !groups.length ? (
          <p className="m-0 text-body-sm text-slate-600">{L('hoNone')}</p>
        ) : current && (
          <div className="max-w-[960px] mx-auto grid gap-8">
            <h1 className="m-0 font-display font-semibold text-[24px] text-fastr-primary-dark">{current.moduleName}</h1>
            {parts.filter(([, hs]) => hs.length).map(([label, hs]) => (
              <section key={label} aria-labelledby={`ho-${label}`}>
                <h2 id={`ho-${label}`} className="m-0 mb-4 text-body font-semibold text-fastr-ink">{L(label)}</h2>
                <ul className="list-none m-0 p-0 grid grid-cols-[repeat(auto-fill,minmax(176px,1fr))] gap-x-6 gap-y-8">
                  {hs.map(h => <HandoutItem key={h.id} h={h} L={L} onRead={setReading} />)}
                </ul>
              </section>
            ))}
          </div>
        )}
      </main>
      <HandoutViewer handout={reading} onClose={() => setReading(null)} />
    </div>
  )
}

function HandoutItem({ h, L, onRead }: { h: Handout; L: (k: TranslationKey) => string; onRead: (h: { title: string; pdfUrl: string }) => void }) {
  const page = (
    <span className="block aspect-[240/340] bg-white border border-[#C9BFB4] overflow-hidden">
      {h.thumbUrl && <img src={h.thumbUrl} alt="" loading="lazy" className="block w-full h-full object-cover" />}
    </span>
  )
  return (
    <li className="grid gap-2 content-start">
      {h.pdfUrl ? (
        <button type="button" onClick={() => onRead({ title: h.title, pdfUrl: h.pdfUrl! })} tabIndex={-1} aria-hidden className="block w-full p-0 border-0 bg-transparent cursor-pointer text-left hover:opacity-90">{page}</button>
      ) : page}
      <span className="text-body-sm font-semibold text-fastr-ink leading-snug">{h.title}</span>
      {h.duration && <span className="text-[13px] text-slate-600 -mt-1">{h.duration}</span>}
      {h.pdfUrl ? (
        <button type="button" onClick={() => onRead({ title: h.title, pdfUrl: h.pdfUrl! })} className={`w-max p-0 border-0 bg-transparent cursor-pointer text-body-sm font-semibold text-fastr-primary underline underline-offset-2 hover:text-fastr-primary-dark ${FOCUS}`}>
          {L('hoOpenPdf')}<span className="sr-only">: {h.title}</span>
        </button>
      ) : <span className="text-[13px] text-slate-600">{L('wsHandoutNoPdf')}</span>}
    </li>
  )
}
