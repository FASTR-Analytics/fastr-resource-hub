import { useEffect, useMemo, useRef, useState } from 'react'
import { MoreHorizontal } from 'lucide-react'
import api, { type WorkshopInfo, type Language, type DeckTemplateInfo } from '../../../lib/api'
import { t, type TranslationKey } from '../../i18n/translations'
import { useCountries, countryLabel } from '../../lib/useCountries'
import { formatEdited } from '../../lib/formatEdited'
import type { StartFrom } from '../new-deck/NewDeckDialog'
import { HandoutViewer } from '../library/HandoutViewer'

interface HomePageProps {
  decks: WorkshopInfo[]
  language: Language
  onOpen: (deck: WorkshopInfo) => void
  /** Open the new-deck dialog with this way of starting chosen */
  onStart: (start: StartFrom) => void
  onCopy: (deck: WorkshopInfo) => void
  onDelete: (deck: WorkshopInfo) => void
  onLibrary: (view: 'browse' | 'handouts') => void
}

interface HandoutThumb { id: string; title: string; type: string; pdfUrl: string | null; thumbUrl: string | null }

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const LOCALE: Record<Language, string> = { en: 'en-GB', fr: 'fr-FR', pt: 'pt-PT' }
const H2 = 'font-display text-[26px] leading-tight font-bold text-fastr-primary-dark m-0'

/** Home: ways to start a deck, the decks edited last, the library, then every deck. */
export function HomePage({ decks, language, onOpen, onStart, onCopy, onDelete, onLibrary }: HomePageProps) {
  const L = (k: TranslationKey) => t(k, language)
  const countries = useCountries()
  const [query, setQuery] = useState('')
  const [menuFor, setMenuFor] = useState<string | null>(null)
  const [templates, setTemplates] = useState<DeckTemplateInfo[]>([])
  const [handouts, setHandouts] = useState<HandoutThumb[]>([])
  const [reading, setReading] = useState<HandoutThumb | null>(null)

  useEffect(() => { api.listDeckTemplates().then(setTemplates).catch(() => setTemplates([])) }, [])
  useEffect(() => {
    let live = true
    fetch(`/api/content/handouts?language=${language === 'fr' ? 'fr' : 'en'}`, { credentials: 'include' })
      .then(r => (r.ok ? r.json() : []))
      .then((groups: { handouts: HandoutThumb[] }[]) => {
        const all = groups.flatMap(g => g.handouts).filter(h => h.thumbUrl && h.pdfUrl && h.type !== 'facilitator')
        if (live) setHandouts(all.slice(0, 6))
      })
      .catch(() => { if (live) setHandouts([]) })
    return () => { live = false }
  }, [language])

  const langName = (l?: Language | null) =>
    l === 'fr' ? L('langNameFr') : l === 'pt' ? L('langNamePt') : l === 'en' ? L('langNameEn') : ''
  const daysText = (n?: number) => (!n ? '' : n === 1 ? L('ndOneDay') : L('homeDays').replace('{n}', String(n)))
  const edited = (iso?: string | null) => {
    if (!iso) return ''
    const d = new Date(iso)
    if (isNaN(d.getTime())) return ''
    if (d.toDateString() === new Date().toDateString()) {
      return L('homeEditedToday').replace('{time}', d.toLocaleTimeString(LOCALE[language], { hour: '2-digit', minute: '2-digit' }))
    }
    return L('homeEditedOn').replace('{date}', formatEdited(iso, language, L('todayAt')))
  }

  const withCountry = useMemo(() => decks.map(d => ({
    deck: d,
    country: countryLabel(countries, d.countryCode, language, d.country || ''),
  })).sort((a, b) => (b.deck.updatedAt || '').localeCompare(a.deck.updatedAt || '')), [decks, countries, language])

  const rows = useMemo(() => {
    const q = norm(query.trim())
    return q
      ? withCountry.filter(r => norm(r.deck.name || '').includes(q) || norm(r.country).includes(q) || norm(r.deck.country || '').includes(q))
      : withCountry
  }, [withCountry, query])
  const recent = withCountry.slice(0, 3)

  const template = templates.find(x => x.id === 'intro-1day' && x.language === (language === 'fr' ? 'fr' : 'en'))
  const ways: { start: StartFrom; title: string; desc: string }[] = [
    ...(template ? [{ start: 'template' as const, title: template.name, desc: `${L('ndTemplateDesc')} (${L('ndOneDay')})` }] : []),
    { start: 'ai', title: L('ndAI'), desc: L('ndAIDesc') },
    ...(decks.length ? [{ start: 'copy' as const, title: L('ndCopy'), desc: L('ndCopyDesc') }] : []),
    { start: 'blank', title: L('ndBlank'), desc: L('ndBlankDesc') },
  ]

  return (
    <div className="h-full overflow-auto">
      <div className="max-w-[1120px] mx-auto px-6 pt-10 pb-16">
        <h1 className="sr-only">{L('navWorkshops')}</h1>
        <div className={`grid gap-14 ${recent.length ? 'grid-cols-[minmax(300px,380px)_minmax(0,1fr)]' : 'grid-cols-[minmax(300px,480px)]'}`}>
          <section aria-labelledby="home-new">
            <h2 id="home-new" className={`${H2} mb-4`}>{L('homeNew')}</h2>
            <ul className="list-none m-0 p-0">
              {ways.map(w => (
                <li key={w.start} className="border-b border-fastr-rule">
                  <button type="button" onClick={() => onStart(w.start)} className="group w-full text-left py-3.5 grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 items-center focus-ring rounded-sm">
                    <span>
                      <span className="block font-semibold text-fastr-primary-dark group-hover:underline">{w.title}</span>
                      <span className="block text-body-sm text-slate-600">{w.desc}</span>
                    </span>
                    <span className="text-body-sm font-semibold text-fastr-primary">{L('homeStart')}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {recent.length > 0 && (
            <div className="min-w-0">
              <section aria-labelledby="home-continue">
                <h2 id="home-continue" className={`${H2} mb-4`}>{L('homeContinue')}</h2>
                <ul className="list-none m-0 p-0 grid grid-cols-3 gap-6">
                  {recent.map(({ deck, country }) => (
                    <li key={deck.id} className="min-w-0">
                      <button type="button" onClick={() => onOpen(deck)} className="group block w-full text-left focus-ring rounded-sm">
                        <span
                          aria-hidden
                          className="block aspect-video rounded-sm bg-fastr-primary bg-cover bg-center p-3.5 overflow-hidden"
                          style={{ backgroundImage: 'url(/resources/backgrounds/cover_slide_clean.png)' }}
                        >
                          <span className="font-display font-semibold text-[13px] leading-snug text-white line-clamp-3 max-w-[85%]">{deck.name || deck.id}</span>
                        </span>
                        <span className="block mt-2.5 font-semibold text-fastr-primary-dark group-hover:underline line-clamp-2">{deck.name || deck.id}</span>
                      </button>
                      <p className="m-0 mt-1 text-body-sm text-slate-600">
                        {[country, langName(deck.language), daysText(deck.days)].filter(Boolean).join(', ')}
                        <br />{edited(deck.updatedAt)}
                        {deck.locked && <><br />{L('lockedLabel')}</>}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>

              <section aria-labelledby="home-library" className="mt-10">
                <div className="flex items-center gap-3 mb-3.5">
                  <h2 id="home-library" className="font-display text-[18px] font-semibold text-fastr-primary-dark m-0 mr-auto">{L('homeLibrary')}</h2>
                  <button type="button" className="btn-secondary" onClick={() => onLibrary('browse')}>{L('libSlides')}</button>
                  <button type="button" className="btn-secondary" onClick={() => onLibrary('handouts')}>{L('libHandouts')}</button>
                </div>
                {handouts.length > 0 && (
                  <ul className="list-none m-0 p-0 grid grid-cols-6 gap-3">
                    {handouts.map(h => (
                      <li key={h.id}>
                        <button type="button" onClick={() => setReading(h)} title={h.title} className="block w-full p-0 border-0 bg-transparent cursor-pointer focus-ring rounded-sm hover:opacity-90">
                          <img src={h.thumbUrl!} alt={h.title} loading="lazy" className="block w-full border border-fastr-rule bg-white rounded-sm" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <HandoutViewer handout={reading && { title: reading.title, pdfUrl: reading.pdfUrl! }} onClose={() => setReading(null)} />
              </section>
            </div>
          )}
        </div>

        {decks.length > 0 && (
          <section aria-labelledby="home-all" className="mt-12 pt-6 border-t border-fastr-rule">
            <div className="flex items-center gap-4 mb-5">
              <h2 id="home-all" className="font-display text-[18px] font-semibold text-fastr-primary-dark m-0 mr-auto">
                {L('homeAllDecks')} <span className="font-sans font-normal text-body-sm text-slate-600">{decks.length}</span>
              </h2>
              <label className="sr-only" htmlFor="deck-search">{L('searchDecks')}</label>
              <input
                id="deck-search"
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={L('searchDecks')}
                className="w-[300px] min-h-[40px] bg-white border border-[#C9BFB4] rounded-md px-3 text-body-sm text-slate-900 placeholder-slate-500 focus:outline-none focus:border-fastr-secondary focus:ring-2 focus:ring-fastr-secondary/30"
              />
            </div>
            <table className="w-full bg-white border border-fastr-rule rounded-lg border-separate border-spacing-0 overflow-hidden">
              <thead>
                <tr className="text-left text-caption font-semibold text-slate-700">
                  <th className="px-5 py-3 border-b border-fastr-rule font-semibold">{L('colDeck')}</th>
                  <th className="px-4 py-3 border-b border-fastr-rule font-semibold w-[170px]">{t('colCountry', language)}</th>
                  <th className="px-4 py-3 border-b border-fastr-rule font-semibold w-[120px]">{t('colLanguage', language)}</th>
                  <th className="px-4 py-3 border-b border-fastr-rule font-semibold w-[70px]">{t('colDays', language)}</th>
                  <th className="px-4 py-3 border-b border-fastr-rule font-semibold w-[180px] whitespace-nowrap">{t('colEdited', language)}</th>
                  <th className="py-3 border-b border-fastr-rule w-[64px]"><span className="sr-only">{t('moreActions', language)}</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ deck, country }, i) => (
                  <tr key={deck.id} className="text-body-sm text-slate-800 hover:bg-fastr-light/50">
                    <td className={`px-5 py-4 ${i < rows.length - 1 ? 'border-b border-fastr-rule' : ''}`}>
                      <button
                        type="button"
                        onClick={() => onOpen(deck)}
                        className="text-left font-semibold text-fastr-primary-dark hover:underline focus-ring rounded-sm"
                      >
                        {deck.name || deck.id}
                      </button>
                      {deck.locked && <span className="ml-2.5 text-caption font-normal text-slate-600">{t('lockedLabel', language)}</span>}
                    </td>
                    <td className={`px-4 py-4 ${i < rows.length - 1 ? 'border-b border-fastr-rule' : ''}`}>{country || <span className="text-slate-500">{t('noCountry', language)}</span>}</td>
                    <td className={`px-4 py-4 ${i < rows.length - 1 ? 'border-b border-fastr-rule' : ''}`}>{langName(deck.language)}</td>
                    <td className={`px-4 py-4 tabular-nums ${i < rows.length - 1 ? 'border-b border-fastr-rule' : ''}`}>{deck.days || ''}</td>
                    <td className={`px-4 py-4 text-slate-700 ${i < rows.length - 1 ? 'border-b border-fastr-rule' : ''}`}>{formatEdited(deck.updatedAt, language, t('todayAt', language))}</td>
                    <td className={`pr-3 py-4 text-right ${i < rows.length - 1 ? 'border-b border-fastr-rule' : ''}`}>
                      <RowMenu
                        open={menuFor === deck.id}
                        onToggle={() => setMenuFor(menuFor === deck.id ? null : deck.id)}
                        onClose={() => setMenuFor(null)}
                        label={`${t('moreActions', language)}: ${deck.name}`}
                        items={[
                          { label: t('actionOpen', language), onSelect: () => onOpen(deck) },
                          { label: t('actionCopy', language), onSelect: () => onCopy(deck) },
                          ...(!deck.locked ? [{ label: t('actionDelete', language), onSelect: () => onDelete(deck), danger: true }] : []),
                        ]}
                      />
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr><td colSpan={6} className="px-5 py-8 text-body-sm text-slate-600">{t('noDecksMatch', language)}</td></tr>
                )}
              </tbody>
            </table>
          </section>
        )}
      </div>
    </div>
  )
}

interface MenuItem { label: string; onSelect: () => void; danger?: boolean }

function RowMenu({ open, onToggle, onClose, label, items }: { open: boolean; onToggle: () => void; onClose: () => void; label: string; items: MenuItem[] }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) onClose() }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey) }
  }, [open, onClose])
  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={onToggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        className="w-9 h-9 inline-flex items-center justify-center rounded-md text-slate-700 hover:bg-fastr-light focus-ring"
      >
        <MoreHorizontal className="w-5 h-5" aria-hidden />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full mt-1 z-30 min-w-[180px] bg-white border border-[#C9BFB4] rounded-md py-1 shadow-elevated text-left">
          {items.map(item => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              onClick={() => { onClose(); item.onSelect() }}
              className={`w-full text-left px-4 min-h-[36px] text-body-sm hover:bg-fastr-light focus-visible:outline-none focus-visible:bg-fastr-light ${item.danger ? 'text-[#C53030]' : 'text-slate-800'}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
