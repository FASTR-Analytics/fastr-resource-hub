import { useEffect, useMemo, useRef, useState } from 'react'
import { Plus, MoreHorizontal } from 'lucide-react'
import type { WorkshopInfo, Language } from '../../../lib/api'
import { t } from '../../i18n/translations'
import { useCountries, countryLabel } from '../../lib/useCountries'
import { formatEdited } from '../../lib/formatEdited'

interface HomePageProps {
  decks: WorkshopInfo[]
  language: Language
  onOpen: (deck: WorkshopInfo) => void
  onNew: () => void
  onCopy: (deck: WorkshopInfo) => void
  onDelete: (deck: WorkshopInfo) => void
}

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export function HomePage({ decks, language, onOpen, onNew, onCopy, onDelete }: HomePageProps) {
  const countries = useCountries()
  const [query, setQuery] = useState('')
  const [menuFor, setMenuFor] = useState<string | null>(null)

  const langName = (l?: Language | null) =>
    l === 'fr' ? t('langNameFr', language) : l === 'pt' ? t('langNamePt', language) : l === 'en' ? t('langNameEn', language) : ''

  const rows = useMemo(() => {
    const withCountry = decks.map(d => ({
      deck: d,
      country: countryLabel(countries, d.countryCode, language, d.country || ''),
    }))
    const q = norm(query.trim())
    const filtered = q
      ? withCountry.filter(r => norm(r.deck.name || '').includes(q) || norm(r.country).includes(q) || norm(r.deck.country || '').includes(q))
      : withCountry
    return [...filtered].sort((a, b) => (b.deck.updatedAt || '').localeCompare(a.deck.updatedAt || ''))
  }, [decks, countries, language, query])

  return (
    <div className="h-full overflow-auto">
      <div className="max-w-[1040px] mx-auto px-6 py-12">
        <div className="flex items-center gap-4 mb-7">
          <h1 className="font-display text-[34px] leading-tight font-bold text-fastr-primary-dark m-0 mr-auto">
            {t('homeTitle', language)}
          </h1>
          <label className="sr-only" htmlFor="deck-search">{t('searchDecks', language)}</label>
          <input
            id="deck-search"
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={t('searchDecks', language)}
            className="w-[300px] min-h-[40px] bg-white border border-[#C9BFB4] rounded-md px-3 text-body-sm text-slate-900 placeholder-slate-500 focus:outline-none focus:border-fastr-secondary focus:ring-2 focus:ring-fastr-secondary/30"
          />
          <button type="button" onClick={onNew} className="btn-primary min-h-[40px] px-4">
            <Plus className="w-4 h-4" aria-hidden />
            {t('newDeck', language)}
          </button>
        </div>

        {decks.length === 0 ? (
          <div className="bg-white border border-fastr-rule rounded-lg px-8 py-14 text-center">
            <h2 className="text-h2 text-fastr-primary-dark m-0 mb-2">{t('noWorkshopsYet', language)}</h2>
            <button type="button" onClick={onNew} className="btn-primary mt-3">
              <Plus className="w-4 h-4" aria-hidden />
              {t('newDeck', language)}
            </button>
          </div>
        ) : (
          <table className="w-full bg-white border border-fastr-rule rounded-lg border-separate border-spacing-0 overflow-hidden">
            <thead>
              <tr className="text-left text-caption font-semibold text-slate-700">
                <th className="px-5 py-3 border-b border-fastr-rule font-semibold">{t('colDeck', language)}</th>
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
