import { describe, it, expect } from 'vitest'
import { migrateConfig, inferLanguage } from './migrateV2'

const deck = (sessions: any[], workshop: any = {}) => ({ workshop, schedule: { days: 1, day1: sessions }, content: {} })

describe('migrateConfig', () => {
  it('keeps a language already set', () => {
    const r = migrateConfig(deck([{ session: 'Jour 1' }, { session: 'Pause café' }], { language: 'en' }))
    expect(r.config.workshop.language).toBe('en')
    expect(r.changes).toEqual([])
  })

  it('sets French from French session titles', () => {
    expect(inferLanguage(deck([{ session: 'Jour 1' }, { session: 'Pause café' }, { session: 'Fin du jour 1' }]))).toBe('fr')
  })

  it('asks when the language is unclear', () => {
    const r = migrateConfig(deck([{ session: 'DQA' }]))
    expect(r.config.workshop.language).toBeUndefined()
    expect(r.questions[0]).toMatch(/Language unclear/)
  })

  it('drops slide entries a topic already names, keeps topics', () => {
    const r = migrateConfig(deck([{ session: 'Outliers', module: 'm4', topics: ['m4_3_outliers'], slides: ['m4_3_outliers.md', 'intro.md'] }], { language: 'en' }))
    const s = r.config.schedule.day1[0]
    expect(s.topics).toEqual(['m4_3_outliers'])
    expect(s.slides).toEqual(['intro.md'])
    expect(r.changes).toHaveLength(1)
  })

  it('moves sessions after End of day to just before it, in order', () => {
    const r = migrateConfig(deck([{ session: 'A' }, { session: 'End', type: 'day_end' }, { session: 'Late 1' }, { session: 'Late 2' }], { language: 'en' }))
    expect(r.config.schedule.day1.map((s: any) => s.session)).toEqual(['A', 'Late 1', 'Late 2', 'End'])
    expect(r.changes[0]).toMatch(/moved 2 session/)
  })

  it('adds the country code and keeps the name', () => {
    const r = migrateConfig(deck([], { language: 'fr', country: 'Bénin' }))
    expect(r.config.workshop.countryCode).toBe('BEN')
    expect(r.config.workshop.country).toBe('Bénin')
  })

  it('asks about a country it cannot match', () => {
    const r = migrateConfig(deck([], { language: 'en', country: 'Multi-country' }))
    expect(r.config.workshop.countryCode).toBeUndefined()
    expect(r.questions[0]).toMatch(/matches no country/)
  })

  it('applies a decision instead of asking', () => {
    const r = migrateConfig(deck([{ session: 'Coverage' }], { country: 'Global' }), { language: 'en', noCountry: true })
    expect(r.config.workshop.language).toBe('en')
    expect(r.config.workshop.countryCode).toBeUndefined()
    expect(r.questions).toEqual([])
  })

  it('does not change the input', () => {
    const input = deck([{ session: 'X', module: 'm4', topics: ['m4_3'], slides: ['m4_3_outliers.md'] }])
    const copy = JSON.stringify(input)
    migrateConfig(input)
    expect(JSON.stringify(input)).toBe(copy)
  })
})
