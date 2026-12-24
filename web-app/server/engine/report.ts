/**
 * What the engine did with each slide, and which rules it could not keep.
 * Feeds the export warnings and the pre-export check (deckPreflight.ts).
 */
import type { SlideLayout } from './layout.js'

export type Severity = 'error' | 'warning'

export interface ReportEntry {
  /** Index of the source slide in the Markdown (a split slide shares it). */
  source: number
  title: string
  layout: string
  bodySize: number
  rule: string
  detail: string
  severity: Severity
}

// Text cut off is the only thing that breaks a slide; the rest is a notice.
const SEVERITY: Record<string, Severity> = { 'cut-off': 'error' }

// Not reported: a slide split over several pages is the engine doing its job.
const QUIET = new Set(['split'])

// Slide ids are `prefix#n`, and `prefix#n/k` for the parts of a split slide.
const sourceIndex = (id: string) => Number(/#(\d+)/.exec(id)?.[1] ?? 0)

export function engineReport(layouts: SlideLayout[]): ReportEntry[] {
  const out: ReportEntry[] = []
  for (const l of layouts) {
    for (const i of l.issues) {
      if (QUIET.has(i.rule)) continue
      out.push({
        source: sourceIndex(l.slide.id),
        title: l.slide.title.map(r => r.text).join(''),
        layout: l.chosen.name,
        bodySize: l.chosen.bodySize,
        rule: i.rule,
        detail: i.detail,
        severity: SEVERITY[i.rule] ?? 'warning',
      })
    }
  }
  // One line per rule per source slide: a slide split in two reports once.
  const seen = new Set<string>()
  return out.filter(e => { const k = `${e.source}|${e.rule}|${e.detail}`; return seen.has(k) ? false : (seen.add(k), true) })
}
