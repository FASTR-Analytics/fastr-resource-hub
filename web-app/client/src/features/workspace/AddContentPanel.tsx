import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { useWorkshopStore } from '../../stores/workshop'
import { t, type TranslationKey } from '../../i18n/translations'
import { ModuleList, type ModuleListLabels } from '../library/ModuleList'
import { useDeckLibrary } from './useDeckLibrary'
import { blockSession, moduleSession, pickedSession, type LibModule } from './newSession'

interface Props {
  day: number
  /** Adds the session to the day and returns nothing; the page selects it. */
  onAdd: (session: Record<string, unknown>) => void
  onClose: () => void
  locked: boolean
  /** Adds a one-slide session with a new text slide and opens it in fields. */
  onNewTextSlide: () => void
  onNewDiagram: () => void
  /** Opens the slide import wizard. */
  onImport: () => void
}

const INPUT = 'w-full min-h-[40px] bg-white border border-[#C9BFB4] rounded-md px-3 text-body-sm text-slate-900 focus:outline-none focus:border-fastr-secondary focus:ring-2 focus:ring-fastr-secondary/30'

export function AddContentPanel({ day, onAdd, onClose, locked, onNewTextSlide, onNewDiagram, onImport }: Props) {
  const ui = useWorkshopStore(s => s.contentLanguage)
  const deckLang = ((useWorkshopStore(s => s.currentConfig?.workshop) as any)?.language || 'en') as 'en' | 'fr' | 'pt'
  const lib = useDeckLibrary(deckLang)
  const L = (k: TranslationKey) => t(k, ui)
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => { searchRef.current?.focus() }, [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const labels: ModuleListLabels = {
    add: L('acAdd'), addShort: L('acAddShort'), chooseSlides: L('acChooseSlides'), full: L('wsFull'), short: L('wsShort'),
    slides: L('wsSlidesLower'), slide: L('wsSlideLower'), addChosen: L('acAddChosen'), cancel: L('cancel'), noMatch: L('acNoMatch'),
  }

  return (
    <section aria-labelledby="ac-heading" className="grid gap-4">
      <div className="flex items-center gap-2">
        <h2 id="ac-heading" className="m-0 font-display font-semibold text-[17px] text-fastr-primary-dark">{L('acTitle')} {day}</h2>
        <button type="button" onClick={onClose} aria-label={L('acClose')} className="ml-auto w-8 h-8 rounded-md flex items-center justify-center text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary">
          <X className="w-4 h-4" aria-hidden />
        </button>
      </div>
      <div>
        <label htmlFor="ac-search" className="sr-only">{L('acSearch')}</label>
        <input id="ac-search" ref={searchRef} type="search" className={INPUT} placeholder={L('acSearch')} value={query} onChange={e => setQuery(e.target.value)} />
      </div>

      {!query.trim() && (
        <div>
          <h3 className="m-0 mb-2 text-body-sm font-semibold text-fastr-ink">{L('newSlide')}</h3>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-primary" disabled={locked} onClick={onNewTextSlide}>{L('acTextSlide')}</button>
            <button type="button" className="btn-secondary" disabled={locked} onClick={onNewDiagram}>{L('acDiagram')}</button>
            <button type="button" className="btn-secondary" disabled={locked} onClick={onImport}>{L('importSlides')}</button>
          </div>
        </div>
      )}

      {!lib ? (
        <p className="m-0 text-body-sm text-slate-600">{L('loading')}</p>
      ) : (
        <>
          <div>
            <h3 className="m-0 mb-2 text-body-sm font-semibold text-fastr-ink">{L('acModules')}</h3>
            <ModuleList
              modules={lib.modules}
              query={query}
              disabled={locked}
              labels={labels}
              onAdd={(m, v) => onAdd(moduleSession(m as unknown as LibModule, v))}
              onAddPicked={(m, ids) => onAdd(pickedSession(m as unknown as LibModule, ids))}
            />
          </div>
          {!query.trim() && (
            <div>
              <h3 className="m-0 mb-2 text-body-sm font-semibold text-fastr-ink">{L('acBlocks')}</h3>
              <ul className="list-none m-0 p-0 flex flex-wrap gap-2">
                {lib.blocks.map(b => (
                  <li key={b.id}>
                    <button type="button" disabled={locked} onClick={() => onAdd(blockSession(b))}
                      className="min-h-[32px] px-3 rounded-md border border-[#C9BFB4] bg-white text-body-sm text-fastr-ink hover:border-fastr-secondary hover:bg-fastr-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary disabled:opacity-60">
                      {b.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  )
}
