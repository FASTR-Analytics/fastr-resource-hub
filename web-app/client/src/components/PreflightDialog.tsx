import { AlertCircle, AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react'
import { PreflightFinding, PreflightResult } from '../../lib/api'
import { t, TranslationKey } from '../i18n/translations'
import { useWorkshopStore } from '../stores/workshop'
import { Modal } from './ui/Modal'
import { Button } from './ui/Button'

interface PreflightDialogProps {
  result: PreflightResult | null
  loading: boolean
  /** When set, this export runs on "Export anyway". Absent for a standalone check. */
  pendingFormat?: 'html' | 'pdf' | 'pptx' | null
  onExportAnyway?: () => void
  onClose: () => void
  /** Opens the slide a finding is about; the dialog closes first. */
  onGoTo?: (f: PreflightFinding) => void
}

/** Resolve a finding to human copy. message is a key; detail interpolates {x}. */
function findingText(f: PreflightFinding, lang: 'en' | 'fr' | 'pt'): string {
  const key: Record<string, TranslationKey> = {
    'placeholder': 'pfPlaceholder',
    'unsubstituted-var': 'pfUnfilledVar',
    'unfilled-objectives': 'pfUnfilledObjectives',
    'missing-image': 'pfMissingImage',
    'overflow-split': 'pfOverflowSplit',
    'overflow-flag': 'pfOverflowFlag',
    'stale-fork': 'pfStaleFork',
    'layout-cut-off': 'pfLayoutCutOff',
    'layout-smaller-text': 'pfLayoutSmallerText',
    'layout-pic-shot': 'pfLayoutPicShot',
    'layout-pic-space': 'pfLayoutPicSpace',
    'layout-long-title': 'pfLayoutLongTitle',
    'layout-dropped': 'pfLayoutDropped',
  }
  const k = key[f.message]
  if (!k) return f.detail ? `${f.message}: ${f.detail}` : f.message
  return t(k, lang).replace('{x}', f.detail ?? '')
}

function Row({ finding, onGoTo }: { finding: PreflightFinding; onGoTo?: (f: PreflightFinding) => void }) {
  const { contentLanguage } = useWorkshopStore()
  const isError = finding.severity === 'error'
  const go = onGoTo && finding.sessionId ? () => onGoTo(finding) : undefined
  const Tag = go ? 'button' : 'div'
  return (
    <li>
    <Tag {...(go ? { type: 'button' as const, onClick: go } : {})}
      className={`w-full text-left flex items-start gap-2 py-1.5 px-1 -mx-1 rounded ${go ? 'hover:bg-fastr-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary' : ''}`}>
      {isError
        ? <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-500" />
        : <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-500" />}
      <div className="min-w-0">
        <div className="text-body-sm text-slate-800">{findingText(finding, contentLanguage)}</div>
        {(finding.sessionName || finding.dayNumber) && (
          <div className="text-caption text-slate-500">
            {finding.dayNumber ? `${t('day', contentLanguage)} ${finding.dayNumber}` : ''}
            {finding.sessionName ? ` · ${finding.sessionName}` : ''}
            {go && finding.slideIndex !== undefined ? ` · ${t('wsSlide', contentLanguage)} ${finding.slideIndex + 1}` : ''}
          </div>
        )}
      </div>
    </Tag>
    </li>
  )
}

export function PreflightDialog({ result, loading, pendingFormat, onExportAnyway, onClose, onGoTo }: PreflightDialogProps) {
  const { contentLanguage } = useWorkshopStore()
  const errors = result?.findings.filter(f => f.severity === 'error') ?? []
  const warnings = result?.findings.filter(f => f.severity === 'warning') ?? []
  const clear = !loading && result && result.findings.length === 0

  return (
    <Modal
      open
      onClose={onClose}
      title={t('preflightTitle', contentLanguage)}
      size="md"
      footer={
        <div className="flex w-full items-center justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            {pendingFormat ? t('cancel', contentLanguage) : t('close', contentLanguage)}
          </Button>
          {pendingFormat && onExportAnyway && (
            <Button variant={errors.length > 0 ? 'secondary' : 'primary'} onClick={onExportAnyway} disabled={loading}>
              {t('exportAnyway', contentLanguage)}
            </Button>
          )}
        </div>
      }
    >
      {loading ? (
        <div className="flex items-center gap-2 text-body-sm text-slate-500 py-4">
          <Loader2 className="w-4 h-4 animate-spin" />
          {t('checkingDeck', contentLanguage)}
        </div>
      ) : clear ? (
        <div className="flex items-center gap-2 text-body-sm text-slate-700 py-4">
          <CheckCircle2 className="w-5 h-5 text-green-600" />
          {t('preflightAllClear', contentLanguage)}
        </div>
      ) : (
        <div className="space-y-4">
          {errors.length > 0 && (
            <div>
              <h3 className="m-0 mb-1 text-body-sm font-semibold text-fastr-ink">
                {t('preflightErrorsLabel', contentLanguage)}
              </h3>
              {pendingFormat && (
                <p className="text-caption text-slate-600 mb-2">{t('preflightFixBeforeExport', contentLanguage)}</p>
              )}
              <ul className="divide-y divide-slate-100">
                {errors.map((f, i) => <Row key={`e${i}`} finding={f} onGoTo={onGoTo} />)}
              </ul>
            </div>
          )}
          {warnings.length > 0 && (
            <div>
              <h3 className="m-0 mb-1 text-body-sm font-semibold text-fastr-ink">
                {t('preflightWarningsLabel', contentLanguage)}
              </h3>
              <ul className="divide-y divide-slate-100">
                {warnings.map((f, i) => <Row key={`w${i}`} finding={f} onGoTo={onGoTo} />)}
              </ul>
            </div>
          )}
        </div>
      )}
    </Modal>
  )
}
