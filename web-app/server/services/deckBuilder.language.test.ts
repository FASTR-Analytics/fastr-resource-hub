import { describe, it, expect } from 'vitest'
import { buildSessionMarkdownWithSources } from './deckBuilder'
import type { WorkshopConfig } from '../db/database'

/** A deck carries its language in workshop.language; exports that send no
 *  language parameter must build in that language. */
const frConfig = {
  workshop: { name: 'Atelier', country: 'Tchad', location: "N'Djamena", date: '', facilitators: 'A', language: 'fr' },
  schedule: { days: 1 },
  content: { modules: [], custom_slides: [] },
} as WorkshopConfig

describe('deck language from the deck', () => {
  it('builds End of day in French with no language passed', async () => {
    const r = await buildSessionMarkdownWithSources({ session: 'Fin du jour 1', type: 'day_end' }, frConfig, 1)
    expect(r?.markdown).toContain('Messages clés et conclusion')
  })

  it('builds module content from the French library', async () => {
    const r = await buildSessionMarkdownWithSources({ session: 'Valeurs aberrantes', module: 'm4', topics: ['m4_3_outliers'] }, frConfig, 1)
    const fr = r?.chunks.find(c => c.source.ref === 'm4_3_outliers.md')
    expect(fr).toBeTruthy()
    expect(r?.markdown).toMatch(/aberrant/i)
  })

  it('a session with only a section divider shows its title, no placeholder', async () => {
    const r = await buildSessionMarkdownWithSources({ session: 'Travail en groupe', slides: ['section_divider.md'] }, frConfig, 1)
    expect(r?.markdown).toContain('# Travail en groupe')
    expect(r?.markdown).not.toMatch(/\{\{|PLACEHOLDER/)
  })
})
