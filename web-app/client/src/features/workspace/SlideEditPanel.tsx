import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useToast } from '../../components/Toast'
import { SlideMarkdownEditor } from '../../components/SlideMarkdownEditor'
import { t, type TranslationKey } from '../../i18n/translations'
import { useWorkshopStore } from '../../stores/workshop'
import { fieldsFit, parse, serialize, titleOf, type SlideFields } from '../../lib/slideShape'
import { SlideFieldsEditor } from './SlideFieldsEditor'
import { loadSlide, saveSlide, useLibraryVersion, type SlideOrigin } from './slideSource'
import { hasDiagramBlock } from '../../../../server/shared/diagram'

export interface EditableSlide extends SlideOrigin {
  id: string
  editable: boolean
  sessionName: string
}

/** Under the slide: Edit opens the slide in fields (text, subheads and lists
 *  editable, pictures and layouts kept); a file of several slides opens in the
 *  Markdown editor. Saving keeps the view on the same slide; `onSaved` asks
 *  the workspace to rebuild it. */
/** Deck details fields that fill a {{PLACEHOLDER}}. */
const PLACEHOLDER_LABELS: Record<string, TranslationKey> = {
  OBJECTIVES: 'ddObjectives', EXPECTED_OUTPUTS: 'ddOutputs', TITLE: 'ddPresTitle', SUBTITLE: 'ddSubtitle',
  CONTACT_EMAIL: 'ddContact', WEBSITE: 'ddWebsite', LOCATION: 'ddCity', COUNTRY: 'ddCountry', DATE: 'ddStart', LAST_DAY: 'ddEnd',
}

export function SlideEditPanel({ workshopId, slide, locked, onSaved, autoOpen, onOpened, onEditDiagram, onOpenDetails }: {
  workshopId: string; slide: EditableSlide; locked: boolean; onSaved: () => void
  /** Opens Deck details, for the parts of a slide it fills in. */
  onOpenDetails?: () => void
  /** A diagram slide opens in the diagram editor instead. */
  onEditDiagram: (markdown: string) => void
  /** Open at once (a new text slide). */
  autoOpen?: boolean; onOpened?: () => void
}) {
  const ui = useWorkshopStore(s => s.contentLanguage)
  const L = (k: TranslationKey) => t(k, ui)
  const { showToast } = useToast()
  const [state, setState] = useState<'idle' | 'loading' | 'fields' | 'markdown'>('idle')
  const [fields, setFields] = useState<SlideFields | null>(null)
  const [original, setOriginal] = useState('')
  const [maxPoints, setMaxPoints] = useState<number[]>([])
  const [busy, setBusy] = useState(false)

  // Another slide: close whatever was open.
  useEffect(() => { setState('idle'); setFields(null) }, [slide.id])

  const open = async () => {
    setState('loading')
    try {
      const md = await loadSlide(workshopId, slide)
      if (hasDiagramBlock(md)) { setState('idle'); onEditDiagram(md); return }
      const f = parse(md)
      setOriginal(md)
      setFields(f)
      setMaxPoints(f ? f.blocks.flatMap(b => (b.kind === 'points' ? [b.items.length] : [])) : [])
      setState(f ? 'fields' : 'markdown')
    } catch (err: any) {
      showToast(`${L('smeLoadFailed')}: ${err.message}`, 'error')
      setState('idle')
    }
  }

  useEffect(() => {
    if (autoOpen && !locked && slide.editable && state === 'idle') { onOpened?.(); open() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpen, slide.id])

  const save = async () => {
    if (!fields) return
    setBusy(true)
    try {
      const r = await saveSlide(workshopId, slide, serialize(fields))
      // A deck's own one-slide session is named after its slide: keep the
      // name in step when the title changes.
      const before = parse(original)
      const was = before ? titleOf(before) : ''
      const now = titleOf(fields)
      if (slide.sourceKind === 'custom' && was && slide.sessionName === was && now !== was) {
        useWorkshopStore.getState().updateSession(slide.dayNumber, slide.sessionIndex, { session: now })
      }
      showToast(L(r === 'copied' ? 'smeCopyCreated' : 'smeSaved'), 'success')
      setState('idle')
      onSaved()
    } catch (err: any) {
      showToast(`${L('smeSaveFailed')}: ${err.message}`, 'error')
    } finally {
      setBusy(false)
    }
  }

  const reset = async () => {
    if (!confirm(L('resetToLibraryConfirm'))) return
    setBusy(true)
    try {
      await useLibraryVersion(workshopId, slide)
      showToast(L('resetToLibrary'), 'success')
      setState('idle')
      onSaved()
    } catch (err: any) {
      showToast(`${L('smeResetFailed')}: ${err.message}`, 'error')
    } finally {
      setBusy(false)
    }
  }

  if (!slide.editable) return null
  const isCopy = slide.overridden && slide.sourceKind !== 'custom'
  const changed = !!fields && serialize(fields) !== serialize(parse(original) ?? fields)
  const fits = !!fields && fieldsFit(fields)

  return (
    <div className="mt-4">
      {state !== 'fields' && (
        <div className="flex flex-wrap items-center gap-3">
          {!locked && (
            <button type="button" className="btn-primary" onClick={open} disabled={state === 'loading' || busy}>
              {state === 'loading' && <Loader2 className="w-4 h-4 animate-spin" aria-hidden />}{L('editSlide')}
            </button>
          )}
          {isCopy && <span className="text-body-sm text-slate-700">{L('sfEditedForDeck')}</span>}
          {isCopy && !locked && (
            <button type="button" className="btn-ghost" onClick={reset} disabled={busy}>{L('resetToLibrary')}</button>
          )}
        </div>
      )}
      {slide.stale && state !== 'fields' && <p className="m-0 mt-2 text-body-sm text-[#5C4400]">{L('sfLibraryChanged')}</p>}

      {state === 'fields' && fields && (
        <section aria-label={L('editSlide')} className="bg-white border border-fastr-rule px-5 py-4">
          <SlideFieldsEditor fields={fields} onChange={setFields} disabled={busy} maxPoints={maxPoints}
            onOpenDetails={onOpenDetails}
            placeholderLabel={k => (PLACEHOLDER_LABELS[k] ? L(PLACEHOLDER_LABELS[k]) : null)}
            labels={{
              title: L('sfTitle'), text: L('sfText'), subhead: L('sfSubhead'), points: L('sfPoints'), addPoint: L('sfAddPoint'),
              notes: L('sfNotes'), moveUp: L('sfMoveUp'), moveDown: L('sfMoveDown'),
              removePoint: L('sfRemovePoint'), point: L('sfPoint'),
              picture: L('sfPicture'), table: L('sfTable'), layout: L('sfLayout'), other: L('sfOther'), deckDetails: L('ddTitle'),
            }} />
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <button type="button" className="btn-primary" onClick={save} disabled={busy || !changed || !fits}>
              {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden />}{L('saveChanges')}
            </button>
            <button type="button" className="btn-secondary" onClick={() => setState('idle')} disabled={busy}>{L('cancel')}</button>
            <button type="button" className="btn-ghost ml-auto" onClick={() => setState('markdown')} disabled={busy || changed}>{L('sfMarkdown')}</button>
          </div>
        </section>
      )}

      {state === 'markdown' && (
        <SlideMarkdownEditor
          workshopId={workshopId}
          slide={{ ...slide, stale: slide.stale }}
          onSaved={onSaved}
          onClose={() => setState('idle')}
        />
      )}
    </div>
  )
}
