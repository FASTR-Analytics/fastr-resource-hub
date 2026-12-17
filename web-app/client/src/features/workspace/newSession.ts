import type { ModuleLike, Variant } from './sessionVariant'

interface TopicLike { id: string; file?: string; slideCount: number }
export interface LibModule extends ModuleLike {
  name: string
  fullTopics?: TopicLike[]
  condensedTopics?: TopicLike[]
  topics?: TopicLike[]
}

/** About three minutes a slide, in 5-minute steps, at least 15. */
export const minutesFor = (slides: number) => Math.max(15, Math.round((slides * 3) / 5) * 5)

const allTopics = (m: LibModule) => {
  const full = m.fullTopics || []
  const short = m.condensedTopics || []
  return full.length || short.length ? [...full, ...short] : m.topics || []
}

/** A session showing the whole module, in one version. */
export function moduleSession(m: LibModule, variant: Variant = 'full') {
  const list = variant === 'condensed' && m.condensedTopics?.length ? m.condensedTopics : m.fullTopics?.length ? m.fullTopics : allTopics(m)
  const slides = list.reduce((n, t) => n + (t.slideCount || 0), 0)
  return { session: m.name, module: m.id, version: variant, duration: minutesFor(slides) }
}

/** A session showing only the chosen parts of a module, in module order. */
export function pickedSession(m: LibModule, topicIds: string[]) {
  const chosen = allTopics(m).filter(t => topicIds.includes(t.id))
  const short = new Set((m.condensedTopics || []).map(t => t.id))
  const slides = chosen.reduce((n, t) => n + (t.slideCount || 0), 0)
  const version: Variant = chosen.length && chosen.every(t => short.has(t.id)) ? 'condensed' : 'full'
  return { session: m.name, module: m.id, topics: chosen.map(t => t.id), version, duration: minutesFor(slides) }
}

/** The session for a break, divider or other building block. */
export function blockSession(b: { id: string; name: string; file?: string }) {
  const minutes: Record<string, number> = { tea: 15, lunch: 60, activity: 30 }
  return {
    session: b.name,
    type: b.id === 'tea' || b.id === 'lunch' ? ('break' as const) : undefined,
    duration: minutes[b.id] ?? 5,
    slides: b.file ? [b.file] : [],
  }
}
