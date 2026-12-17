import { useWorkshopStore } from '../stores/workshop'
import { t, type TranslationKey } from './translations'

/** t() bound to the current interface language. */
export function useT() {
  const language = useWorkshopStore(s => s.contentLanguage)
  return (key: TranslationKey) => t(key, language)
}
