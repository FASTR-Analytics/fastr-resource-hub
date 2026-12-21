import { Download } from 'lucide-react'
import { Modal } from '../../components/ui/Modal'
import { useWorkshopStore } from '../../stores/workshop'
import { t } from '../../i18n/translations'

/** A handout's PDF, read inside the app. */
export function HandoutViewer({ handout, onClose }: {
  handout: { title: string; pdfUrl: string } | null
  onClose: () => void
}) {
  const language = useWorkshopStore(s => s.contentLanguage)
  if (!handout) return null
  return (
    <Modal
      open
      onClose={onClose}
      title={handout.title}
      size="xl"
      className="h-[95vh] !max-h-[95vh] !rounded-[3px]"
      bodyClassName="!p-0 !overflow-hidden bg-slate-100"
      footer={
        <>
          <a href={handout.pdfUrl} download className="btn-secondary">
            <Download className="w-4 h-4" aria-hidden />{t('hoDownload', language)}
          </a>
          <button type="button" className="btn-primary" onClick={onClose}>{t('close', language)}</button>
        </>
      }
    >
      <iframe src={`${handout.pdfUrl}#navpanes=0&view=FitH`} title={handout.title} className="block w-full h-full border-0" />
    </Modal>
  )
}
