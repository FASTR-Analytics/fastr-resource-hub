import { describe, it, expect } from 'vitest'
import { describeAction, roundMinutes } from './aiActions.js'

const config = { schedule: { day1: [{ session: 'Welcome' }, { session: 'Tea Break' }, { session: 'Data quality' }] } }

describe('describeAction', () => {
  it('names the module, not its number, in the deck language', () => {
    const en = describeAction('add_module', { day: 2, module_number: '4', version: 'condensed' }, config, 'en')(true)
    expect(en.ok).toBe(true)
    expect(en.summary).toMatch(/^Added .+ \(short version\) to day 2$/)
    expect(en.summary).not.toMatch(/Module 4/)
    const fr = describeAction('add_module', { day: 1, module_number: '4', version: 'full' }, config, 'fr')(true)
    expect(fr.summary).toMatch(/\(version complète\) ajouté au jour 1$/)
  })

  it('reads session names before the tool changes the deck', () => {
    const a = describeAction('remove_session', { day: 1, position: 2 }, config, 'en')
    expect(a(true).summary).toBe('Removed “Data quality” from day 1')
    expect(a(false)).toEqual({ tool: 'remove_session', ok: false, summary: 'Could not remove “Data quality”' })
  })

  it('falls back to plain words for unknown modules and sessions', () => {
    expect(describeAction('add_module', { day: 1, module_number: 'zz', version: 'full' }, config, 'en')(false).summary)
      .toBe('Could not add this module to day 1')
    expect(describeAction('move_session', { day: 3, from_position: 0, to_position: 1 }, config, 'fr')(true).summary)
      .toBe('La session déplacée dans le jour 3')
  })

  it('treats any other deck language as English', () => {
    expect(describeAction('remove_day', { day: 2 }, config, 'pt')(true).summary).toBe('Removed day 2')
  })
})

describe('roundMinutes', () => {
  it('rounds to 5 minutes, at least 5', () => {
    expect(roundMinutes({ duration: 53 }).duration).toBe(55)
    expect(roundMinutes({ duration: 12 }).duration).toBe(10)
    expect(roundMinutes({ duration: 1 }).duration).toBe(5)
    expect(roundMinutes({ day: 1 })).toEqual({ day: 1 })
  })
})
