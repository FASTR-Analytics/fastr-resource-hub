export type Variant = 'full' | 'condensed'

interface TopicLike { id: string; slideCount: number }
export interface ModuleLike { id: string; fullTopics?: TopicLike[]; condensedTopics?: TopicLike[] }
export interface SessionLike { module?: string; topics?: string[]; version?: Variant; duration?: number }

const sum = (ts: TopicLike[]) => ts.reduce((n, t) => n + (t.slideCount || 0), 0)
const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every(x => b.includes(x))

/**
 * Whether a session can switch between the full and short version of its
 * module, which one it uses now, and the slide count of each. null when the
 * module has only one version, or the session shows a hand-picked part of it.
 */
export function variantInfo(session: SessionLike, module: ModuleLike | undefined): { current: Variant; full: number; short: number } | null {
  const full = module?.fullTopics || []
  const short = module?.condensedTopics || []
  if (!session.module || !full.length || !short.length) return null
  const ids = new Set([...full, ...short].map(t => t.id))
  const picked = (session.topics || []).filter(t => ids.has(t))
  let current: Variant
  if (!picked.length) current = session.version === 'condensed' ? 'condensed' : 'full'
  else if (sameSet(picked, full.map(t => t.id))) current = 'full'
  else if (sameSet(picked, short.map(t => t.id))) current = 'condensed'
  else return null
  return { current, full: sum(full), short: sum(short) }
}

/** The session changes that switch it to the other version; minutes follow the slide count. */
export function switchVariant(session: SessionLike, module: ModuleLike, to: Variant): Partial<SessionLike> {
  const info = variantInfo(session, module)
  if (!info || info.current === to) return {}
  const target = (to === 'full' ? module.fullTopics : module.condensedTopics) || []
  const ids = new Set([...(module.fullTopics || []), ...(module.condensedTopics || [])].map(t => t.id))
  const others = (session.topics || []).filter(t => !ids.has(t))
  const hadPick = (session.topics || []).some(t => ids.has(t))
  const updates: Partial<SessionLike> = { version: to }
  if (hadPick) updates.topics = [...target.map(t => t.id), ...others]
  const from = info.current === 'full' ? info.full : info.short
  const next = to === 'full' ? info.full : info.short
  if (session.duration && from > 0) updates.duration = Math.max(5, Math.round((session.duration * next) / from / 5) * 5)
  return updates
}
