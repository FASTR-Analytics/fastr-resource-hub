/**
 * What the AI assistant did, as one plain sentence per action in the deck's
 * language. The model sees the detailed tool messages; the person sees these.
 */
import { getModuleName } from './moduleRegistry.js'

type Lang = 'en' | 'fr'
export interface AIAction { tool: string; ok: boolean; summary: string }

const q = (s: unknown) => `“${String(s ?? '').trim()}”`

function moduleLabel(num: unknown, lang: Lang): string {
  const name = getModuleName(String(num ?? ''), lang)
  if (!name || name.startsWith('Module ')) return lang === 'fr' ? 'ce module' : 'this module'
  return name
}

/** Name of the session at a position, read before the tool changes the deck. */
function sessionAt(config: any, day: unknown, pos: unknown): string | null {
  const s = config?.schedule?.[`day${day}`]?.[Number(pos)]
  return s?.session ? String(s.session) : null
}

/** [done, failed] sentences for one tool call. */
function sentences(tool: string, input: any, config: any, lang: Lang): [string, string] {
  const fr = lang === 'fr'
  const d = input?.day
  const session = (day: unknown, pos: unknown) => {
    const n = sessionAt(config, day, pos)
    return n ? q(n) : (fr ? 'la session' : 'the session')
  }
  switch (tool) {
    case 'add_module': {
      const name = moduleLabel(input?.module_number, lang)
      const ver = input?.version === 'condensed' ? (fr ? 'version courte' : 'short version') : (fr ? 'version complète' : 'full version')
      return fr
        ? [`${name} (${ver}) ajouté au jour ${d}`, `Impossible d'ajouter ${name} au jour ${d}`]
        : [`Added ${name} (${ver}) to day ${d}`, `Could not add ${name} to day ${d}`]
    }
    case 'add_break': {
      const lunch = input?.break_type === 'lunch'
      return fr
        ? [`${lunch ? 'Déjeuner' : 'Pause'} ajouté${lunch ? '' : 'e'} au jour ${d}`, `Impossible d'ajouter la pause au jour ${d}`]
        : [`Added a ${lunch ? 'lunch' : 'tea'} break to day ${d}`, `Could not add the break to day ${d}`]
    }
    case 'add_custom_session':
      return fr
        ? [`Session ${q(input?.session_name)} ajoutée au jour ${d}`, `Impossible d'ajouter la session ${q(input?.session_name)}`]
        : [`Added the session ${q(input?.session_name)} to day ${d}`, `Could not add the session ${q(input?.session_name)}`]
    case 'add_custom_slide':
      return fr
        ? [`Diapositive ${q(input?.title)} ajoutée au jour ${d}`, `Impossible d'ajouter la diapositive ${q(input?.title)}`]
        : [`Added the slide ${q(input?.title)} to day ${d}`, `Could not add the slide ${q(input?.title)}`]
    case 'add_diagram':
      return fr
        ? [`Schéma ${q(input?.slide_title)} ajouté au jour ${d}`, `Impossible d'ajouter le schéma ${q(input?.slide_title)}`]
        : [`Added the diagram ${q(input?.slide_title)} to day ${d}`, `Could not add the diagram ${q(input?.slide_title)}`]
    case 'update_workshop_settings':
      return fr
        ? ['Informations du deck mises à jour', 'Impossible de mettre à jour les informations du deck']
        : ['Updated the deck details', 'Could not update the deck details']
    case 'move_session':
      return fr
        ? [`${session(d, input?.from_position)} déplacée dans le jour ${d}`, `Impossible de déplacer ${session(d, input?.from_position)}`]
        : [`Moved ${session(d, input?.from_position)} within day ${d}`, `Could not move ${session(d, input?.from_position)}`]
    case 'remove_session':
      return fr
        ? [`${session(d, input?.position)} retirée du jour ${d}`, `Impossible de retirer ${session(d, input?.position)}`]
        : [`Removed ${session(d, input?.position)} from day ${d}`, `Could not remove ${session(d, input?.position)}`]
    case 'restructure_schedule':
      return fr
        ? [`Le deck compte maintenant ${input?.new_num_days} jour(s)`, `Impossible de passer à ${input?.new_num_days} jour(s)`]
        : [`The deck now has ${input?.new_num_days} day(s)`, `Could not change the deck to ${input?.new_num_days} day(s)`]
    case 'remove_day':
      return fr
        ? [`Jour ${d} retiré`, `Impossible de retirer le jour ${d}`]
        : [`Removed day ${d}`, `Could not remove day ${d}`]
    case 'move_session_to_day': {
      const s = session(input?.from_day, input?.from_position)
      return fr
        ? [`${s} déplacée au jour ${input?.to_day}`, `Impossible de déplacer ${s} au jour ${input?.to_day}`]
        : [`Moved ${s} to day ${input?.to_day}`, `Could not move ${s} to day ${input?.to_day}`]
    }
    case 'add_topic_to_session': {
      const s = session(d, input?.session_position)
      const name = moduleLabel(input?.module_number, lang)
      return fr
        ? [`Un sujet de ${name} ajouté à ${s}`, `Impossible d'ajouter le sujet à ${s}`]
        : [`Added a ${name} topic to ${s}`, `Could not add the topic to ${s}`]
    }
    default:
      return fr ? ['Modification faite', 'Modification impossible'] : ['Change made', 'Could not make the change']
  }
}

/** Call before the tool runs: positions still point at the right sessions. */
export function describeAction(tool: string, input: any, configBefore: any, language: string | undefined): (ok: boolean) => AIAction {
  const lang: Lang = language === 'fr' ? 'fr' : 'en'
  const [done, failed] = sentences(tool, input, configBefore, lang)
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
  return ok => ({ tool, ok, summary: cap(ok ? done : failed) })
}

/** Session lengths in steps of 5 minutes, at least 5. */
export function roundMinutes(input: any): any {
  if (input && typeof input.duration === 'number' && Number.isFinite(input.duration)) {
    return { ...input, duration: Math.max(5, Math.round(input.duration / 5) * 5) }
  }
  return input
}
