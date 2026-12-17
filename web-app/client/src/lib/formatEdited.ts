import type { Language } from '../../lib/api'

const LOCALE: Record<Language, string> = { en: 'en-GB', fr: 'fr-FR', pt: 'pt-PT' }

/** "Today, 09:40", "12 Dec", or "12 Dec 2025" for other years. */
export function formatEdited(iso: string | null | undefined, language: Language, todayWord: string, now = new Date()): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (isNaN(d.getTime())) return ''
  const locale = LOCALE[language]
  if (d.toDateString() === now.toDateString()) {
    return `${todayWord} ${d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}`
  }
  const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }
  if (d.getFullYear() !== now.getFullYear()) opts.year = 'numeric'
  return d.toLocaleDateString(locale, opts)
}
