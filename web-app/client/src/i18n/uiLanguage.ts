import type { Language } from '../../lib/api'

const KEY = 'fastr.uiLanguage'
const SUPPORTED: Language[] = ['en', 'fr', 'pt']

/** The interface language: the one saved in this browser, else the browser's own language, else English. */
export function initialUiLanguage(
  stored: string | null = safeGet(),
  browserLanguages: readonly string[] = typeof navigator !== 'undefined' ? navigator.languages || [navigator.language] : [],
): Language {
  if (stored && (SUPPORTED as string[]).includes(stored)) return stored as Language
  for (const tag of browserLanguages) {
    const base = String(tag || '').toLowerCase().split('-')[0]
    if ((SUPPORTED as string[]).includes(base)) return base as Language
  }
  return 'en'
}

export function saveUiLanguage(language: Language) {
  try { localStorage.setItem(KEY, language) } catch { /* private mode: not saved */ }
}

function safeGet(): string | null {
  try { return typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null } catch { return null }
}
