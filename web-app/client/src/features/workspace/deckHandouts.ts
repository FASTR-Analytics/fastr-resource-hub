/** Handout folders (handouts/<lang>/<folder>/) that belong to a deck. */
export interface HandoutLink { id: string; title: string; type: 'participant' | 'facilitator'; pdfUrl: string | null }
export interface HandoutGroupLite { moduleId: string; moduleName: string; handouts: HandoutLink[] }

/** The shared methodology handouts, by the module each one goes with. */
const METHODS: Record<string, string[]> = {
  m4: ['h_methodology_dqa'],
  m5: ['h_methodology_adjustment'],
  m6: ['h_methodology_service_use', 'h_methodology_disruption', 'h_methodology_coverage'],
}

/** The deck's modules, from its schedule. */
export function deckModules(schedule: Record<string, unknown> | undefined): Set<string> {
  const ids = new Set<string>()
  for (const [k, v] of Object.entries(schedule || {})) {
    if (!/^day\d+$/.test(k) || !Array.isArray(v)) continue
    for (const s of v as any[]) if (typeof s?.module === 'string' && s.module) ids.add(s.module)
  }
  return ids
}

/** Groups whose handouts go with these modules, in the server's order.
 *  m7 holds the guide shared by m7c–m7f; an old deck's "m7" covers all m7x;
 *  methodology goes with the methods modules; custom one-offs never do. */
export function deckHandoutGroups<G extends HandoutGroupLite>(groups: G[], modules: Set<string>): G[] {
  const has = (id: string) => modules.has(id)
  const any = (f: (m: string) => boolean) => [...modules].some(f)
  const methods = new Set([...modules].flatMap(m => METHODS[m] || []))
  return groups.map(g => g.moduleId === 'methodology'
    ? { ...g, handouts: g.handouts.filter(h => methods.has(h.id)) }
    : g,
  ).filter(g => {
    const id = g.moduleId
    if (id === 'custom' || g.handouts.length === 0) return false
    if (has(id)) return true
    if (id === 'methodology') return true
    if (id === 'm7') return any(m => /^m7[c-f]?$/.test(m))
    if (/^m7[a-f]$/.test(id)) return has('m7')
    return false
  })
}
