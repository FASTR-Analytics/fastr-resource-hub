/** Session types that close a day: new content goes in before them. */
const DAY_CLOSERS = new Set(['day_recap', 'day_end'])

/**
 * Where a new session goes in a day's list.
 * - `after` given: right after that index.
 * - otherwise: before the closing run at the end of the day (recap, end of
 *   day), or at the end when the day has none.
 */
export function insertIndexFor(sessions: { type?: string }[], after?: number): number {
  if (after !== undefined && after >= -1 && after < sessions.length) return after + 1
  let i = sessions.length
  while (i > 0 && DAY_CLOSERS.has(sessions[i - 1]?.type || '')) i--
  return i
}
