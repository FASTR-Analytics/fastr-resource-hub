/** One rendered slide, as POST /api/export/:id/slides returns it. */
export interface WorkspaceSlide {
  id: string
  sessionId: string
  dayNumber: number
  sessionIndex: number
  slideIndex: number
  sessionName: string
  sessionType: string
  moduleId: string | null
  editable: boolean
  body: string
}

export interface OutlineSession {
  id: string
  day: number
  index: number
  name: string
  type: string
  module: string | null
  start: string
  minutes: number
  slides: WorkspaceSlide[]
}

export interface OutlineDay {
  day: number
  start: string
  sessions: OutlineSession[]
}

const toMinutes = (hhmm: string) => {
  const [h, m] = (hhmm || '09:00').split(':').map(n => parseInt(n, 10))
  return (Number.isFinite(h) ? h : 9) * 60 + (Number.isFinite(m) ? m : 0)
}
const clock = (mins: number) =>
  `${String(Math.floor(mins / 60) % 24).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`

/** Days → sessions (with clock times) → their rendered slides, in deck order. */
export function buildOutline(config: any, slides: WorkspaceSlide[]): OutlineDay[] {
  const schedule = config?.schedule || {}
  const days = Number(schedule.days) || 0
  const bySession = new Map<string, WorkspaceSlide[]>()
  for (const s of slides) {
    const key = `${s.dayNumber}:${s.sessionIndex}`
    if (!bySession.has(key)) bySession.set(key, [])
    bySession.get(key)!.push(s)
  }
  const out: OutlineDay[] = []
  for (let d = 1; d <= days; d++) {
    const start = schedule.day_start_times?.[d] || schedule.day_start_times?.[String(d)] || '09:00'
    let at = toMinutes(start)
    const sessions = (schedule[`day${d}`] || []).map((s: any, i: number): OutlineSession => {
      const minutes = Number(s?.duration) || 0
      const row: OutlineSession = {
        id: s?._id || `day${d}-session${i}`,
        day: d,
        index: i,
        name: s?.session || '',
        type: s?.type || (s?.module ? 'module' : 'custom'),
        module: s?.module || null,
        start: clock(at),
        minutes,
        slides: bySession.get(`${d}:${i}`) || [],
      }
      at += minutes
      return row
    })
    out.push({ day: d, start: clock(toMinutes(start)), sessions })
  }
  return out
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'", nbsp: ' ' }
const decode = (s: string) => s.replace(/&(#\d+|#x[0-9a-f]+|\w+);/gi, (m, e) => {
  if (ENTITIES[e]) return ENTITIES[e]
  if (e[0] === '#') {
    const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
    return Number.isFinite(n) ? String.fromCodePoint(n) : m
  }
  return m
})

/** The slide's first heading as plain text, or '' when it has none. */
export function slideTitle(body: string): string {
  const m = body.match(/<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/i)
  if (!m) return ''
  return decode(m[2].replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim()
}

/** "45 min", "2 h", "1 h 30". Empty for 0. */
export function formatMinutes(mins: number): string {
  if (!mins) return ''
  if (mins < 60) return `${mins} min`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`
}
