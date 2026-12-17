import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { Modal } from '../../components/ui/Modal'
import { useWorkshopStore } from '../../stores/workshop'
import { t, type TranslationKey } from '../../i18n/translations'
import { deckHandoutGroups, deckModules, type HandoutGroupLite } from './deckHandouts'

/** The handouts of the deck's modules, in the deck language, with their PDFs. */
export function DeckHandouts({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ui = useWorkshopStore(s => s.contentLanguage)
  const L = (k: TranslationKey) => t(k, ui)
  const config = useWorkshopStore(s => s.currentConfig) as any
  const lang = (config?.workshop?.language || 'en') as string
  const [groups, setGroups] = useState<HandoutGroupLite[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!open) return
    let live = true
    setGroups(null); setFailed(false)
    fetch(`/api/content/handouts?language=${encodeURIComponent(lang)}`, { credentials: 'include' })
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json() })
      .then((all: HandoutGroupLite[]) => { if (live) setGroups(deckHandoutGroups(all, deckModules(config?.schedule))) })
      .catch(() => { if (live) setFailed(true) })
    return () => { live = false }
  }, [open, lang]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Modal open={open} onClose={onClose} title={L('wsHandouts')} size="lg">
      {failed ? (
        <p role="alert" className="m-0 text-body-sm text-[#9B1C1C]">{L('handoutsLoadFailed')}</p>
      ) : !groups ? (
        <p className="m-0 text-body-sm text-slate-600">{L('loading')}</p>
      ) : groups.length === 0 ? (
        <p className="m-0 text-body-sm text-slate-700">{L('wsHandoutsNone')}</p>
      ) : (
        <div className="grid gap-5">
          {groups.map(g => (
            <section key={g.moduleId}>
              <h3 className="m-0 mb-2 text-body-sm font-semibold text-fastr-ink">{g.moduleName}</h3>
              <ul className="list-none m-0 p-0 border-t border-fastr-rule">
                {g.handouts.map(h => (
                  <li key={h.id} className="flex items-center gap-3 py-2 border-b border-fastr-rule text-body-sm">
                    <span className="flex-1 min-w-0">
                      <span className="text-fastr-ink">{h.title}</span>
                      <span className="block text-[13px] text-slate-600">{L(h.type === 'facilitator' ? 'wsHandoutFacilitator' : 'wsHandoutParticipant')}</span>
                    </span>
                    {h.pdfUrl ? (
                      <a href={h.pdfUrl} download className="inline-flex items-center gap-1.5 min-h-[32px] px-3 rounded-md border border-[#C9BFB4] text-fastr-primary hover:border-fastr-secondary hover:bg-fastr-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary">
                        <Download className="w-4 h-4" aria-hidden />PDF<span className="sr-only">: {h.title}</span>
                      </a>
                    ) : (
                      <span className="text-[13px] text-slate-600">{L('wsHandoutNoPdf')}</span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Modal>
  )
}
