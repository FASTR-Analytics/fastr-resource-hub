import { describe, it, expect } from 'vitest'
import { listTemplates, getTemplate, instantiateTemplate, slugId, blankTemplate } from './deckTemplates'
import { buildSessionMarkdownWithSources } from './deckBuilder'

describe('deck templates', () => {
  it('has the 1-day introduction in English and French with the same sessions', () => {
    const en = getTemplate('intro-1day', 'en')!
    const fr = getTemplate('intro-1day', 'fr')!
    expect(en && fr).toBeTruthy()
    const shape = (t: any) => t.config.schedule.day1.map((s: any) => [s.type || '', s.module || '', s.duration])
    expect(shape(fr)).toEqual(shape(en))
    expect(listTemplates().length).toBeGreaterThanOrEqual(2)
  })

  it('fills name, country in the deck language, dates and fresh ids', () => {
    const config = instantiateTemplate(getTemplate('intro-1day', 'fr')!, { name: 'Atelier FASTR Bénin', countryCode: 'BEN', location: 'Cotonou', start_date: '2027-02-03' })
    expect(config.workshop).toMatchObject({ name: 'Atelier FASTR Bénin', country: 'Bénin', countryCode: 'BEN', location: 'Cotonou', start_date: '2027-02-03', end_date: '2027-02-03', language: 'fr' })
    const day1 = config.schedule.day1
    expect(day1[0].session).toBe('Atelier FASTR Bénin')
    expect(new Set(day1.map((s: any) => s._id)).size).toBe(day1.length)
    expect(day1[day1.length - 1].type).toBe('day_end')
  })

  it('every template session builds without a placeholder slide', async () => {
    for (const lang of ['en', 'fr'] as const) {
      const config = instantiateTemplate(getTemplate('intro-1day', lang)!, { name: 'X', countryCode: 'SEN' })
      for (const s of config.schedule.day1) {
        const built = await buildSessionMarkdownWithSources(s, config, 1)
        expect(built, `${lang}: ${s.session}`).toBeTruthy()
        expect(built!.markdown, `${lang}: ${s.session}`).not.toMatch(/PLACEHOLDER/)
      }
    }
  })

  it('a blank deck has only opening and closing slides on each day', async () => {
    const config = instantiateTemplate(blankTemplate('fr', 2), { name: 'Atelier', countryCode: 'TCD' })
    expect(config.schedule.days).toBe(2)
    expect(config.schedule.day1.map((s: any) => s.type)).toEqual(['day_title', 'section', 'day_end'])
    expect(config.schedule.day2.map((s: any) => s.type)).toEqual(['day_title', 'day_recap', 'section', 'day_end'])
    expect(config.workshop.country).toBe('Tchad')
    for (const d of [1, 2]) for (const s of config.schedule[`day${d}`]) {
      const built = await buildSessionMarkdownWithSources(s, config, d)
      expect(built!.markdown).not.toMatch(/PLACEHOLDER/)
    }
  })

  it('makes ids from names', () => {
    expect(slugId('Atelier FASTR – Bénin 2027')).toBe('atelier-fastr-benin-2027')
    expect(slugId('***')).toBe('deck')
  })
})
