import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useToast } from '../../components/Toast'
import { SlideMarkdownEditor } from '../../components/SlideMarkdownEditor'
import { t, type TranslationKey } from '../../i18n/translations'
import { useWorkshopStore } from '../../stores/workshop'
import { fieldsFit, parse, serialize, type SlideFields } from '../../lib/slideShape'
import { SlideFieldsEditor } from './SlideFieldsEditor'
import { loadSlide, saveSlide, useLibraryVersion, type SlideOrigin } from './slideSource'
import { hasDiagramBlock } from '../../../../server/shared/diagram'

export interface EditableSlide extends SlideOrigin {
  id: string
  editable: boolean
  sessionName: string
}

/** Under the slide: Edit opens simple slides in fields and the rest in the
 *  Markdown editor. Saving keeps the view on the same slide; `onSaved` asks
 *  the workspace to rebuild it. */
export function SlideEditPanel({ workshopId, slide, locked, onSaved, autoOpen, onOpened, onEditDiagram }: {
  workshopId: string; slide: EditableSlide; locked: boolean; onSaved: () => void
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
      if (slide.sourceKind === 'custom' && before && slide.sessionName === before.title && fields.title.trim() !== before.title) {
        useWorkshopStore.getState().updateSession(slide.dayNumber, slide.sessionIndex, { session: fields.title.trim() })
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
          <SlideFieldsEditor fields={fields} onChange={setFields} disabled={busy} labels={{
            title: L('sfTitle'), text: L('sfText'), points: L('sfPoints'), addPoint: L('sfAddPoint'),
            after: L('sfAfter'), notes: L('sfNotes'), moveUp: L('sfMoveUp'), moveDown: L('sfMoveDown'),
            removePoint: L('sfRemovePoint'), point: L('sfPoint'),
          }} />
          {!fits && <p role="alert" className="m-0 mt-3 text-body-sm text-[#C53030]">{L('sfTooLong')}</p>}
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
