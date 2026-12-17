/**
 * Moves a saved deck config to the shape the redesigned app expects.
 * Additive only: nothing is renamed, so the current app keeps working with a
 * migrated deck. Pure function, so the script can run it as a dry run.
 */
import path from 'path'
import { matchCountry } from './countries.js'

export interface MigrationResult {
  config: any
  /** What was changed, one line each */
  changes: string[]
  /** What needs a person to decide; nothing is changed for these */
  questions: string[]
}

const FR_MARKERS = [/\bJour\b/i, /\bPause\b/i, /Fin du jour/i, /R[ée]capitulatif/i, /d[ée]jeuner/i, /\bcaf[ée]\b/i, /\bOuverture\b/i, /Pr[ée]sentations/i]
const EN_MARKERS = [/\bDay\b/, /\bBreak\b/i, /End of Day/i, /\bRecap\b/i, /\bLunch\b/i, /\bTea\b/i, /\bOpening\b/i, /Introductions/i]

/** Guess the deck language from its session titles; null when unclear. */
export function inferLanguage(config: any): 'en' | 'fr' | null {
  let fr = 0
  let en = 0
  for (const session of allSessions(config)) {
    const title = String(session.s.session || '')
    if (FR_MARKERS.some(re => re.test(title))) fr++
    if (EN_MARKERS.some(re => re.test(title))) en++
  }
  if (fr >= 2 && fr >= en * 3) return 'fr'
  if (en >= 2 && en >= fr * 3) return 'en'
  return null
}

function allSessions(config: any): { day: number; i: number; s: any }[] {
  const out: { day: number; i: number; s: any }[] = []
  const days = Number(config?.schedule?.days) || 0
  for (let d = 1; d <= days; d++) {
    const list = config.schedule[`day${d}`]
    if (Array.isArray(list)) list.forEach((s: any, i: number) => out.push({ day: d, i, s }))
  }
  return out
}

const CLOSERS = new Set(['day_recap', 'day_end'])

const title = (s: any) => (s?.session ? `"${s.session}"` : '(untitled session)')

/** A decision Claire made about one deck, applied instead of a question. */
export interface DeckDecision {
  language?: 'en' | 'fr' | 'pt'
  /** The deck belongs to no single country */
  noCountry?: boolean
}

export function migrateConfig(input: any, decision: DeckDecision = {}): MigrationResult {
  const config = JSON.parse(JSON.stringify(input))
  const changes: string[] = []
  const questions: string[] = []
  config.workshop = config.workshop || {}

  // Language
  if (!config.workshop.language && decision.language) {
    config.workshop.language = decision.language
    changes.push(`Language set to ${decision.language} (decided)`)
  } else if (!config.workshop.language) {
    const guess = inferLanguage(config)
    if (guess) {
      config.workshop.language = guess
      changes.push(`Language set to ${guess} from the session titles`)
    } else {
      questions.push('Language unclear from the session titles: English or French?')
    }
  }

  // Country code, so "Benin" and "Bénin" are one country
  if (!config.workshop.countryCode && !decision.noCountry) {
    const country = matchCountry(config.workshop.country)
    if (country) {
      config.workshop.countryCode = country.iso3
      changes.push(`Country code ${country.iso3} from "${config.workshop.country}"`)
    } else if (config.workshop.country) {
      questions.push(`Country "${config.workshop.country}" matches no country: which one, or none (multi-country)?`)
    }
  }

  for (const { day, s } of allSessions(config)) {
    // A module session with a topics list renders only those topics; slide
    // entries a topic already names are repeats and are dropped.
    if (s.module && Array.isArray(s.topics) && s.topics.length && Array.isArray(s.slides) && s.slides.length) {
      const kept = s.slides.filter((f: string) => !s.topics.some((t: string) => path.basename(f).startsWith(t)))
      if (kept.length !== s.slides.length) {
        changes.push(`Day ${day}, ${title(s)}: removed ${s.slides.length - kept.length} repeated slide entr${s.slides.length - kept.length === 1 ? 'y' : 'ies'}`)
        if (kept.length) s.slides = kept
        else delete s.slides
      }
    }
  }

  // Content placed after End of day (the old app appended there) moves to
  // just before the day's closing slides (recap, End of day), in its order.
  const days = Number(config?.schedule?.days) || 0
  for (let d = 1; d <= days; d++) {
    const list: any[] = config.schedule[`day${d}`] || []
    const endIdx = list.findIndex(s => s?.type === 'day_end')
    if (endIdx < 0) continue
    const after = list.slice(endIdx + 1).filter(s => !CLOSERS.has(s?.type))
    if (!after.length) continue
    const rest = list.filter(s => !after.includes(s))
    let at = rest.findIndex(s => s?.type === 'day_end')
    while (at > 0 && rest[at - 1]?.type === 'day_recap') at--
    config.schedule[`day${d}`] = [...rest.slice(0, at), ...after, ...rest.slice(at)]
    changes.push(`Day ${d}: moved ${after.length} session(s) before End of day (${after.map(title).join(', ')})`)
  }

  return { config, changes, questions }
}
