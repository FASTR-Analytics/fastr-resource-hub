import { describe, it, expect } from 'vitest'
import { minutesFor, moduleSession, pickedSession, blockSession, type LibModule } from './newSession'

const m4: LibModule = {
  id: 'm4', name: 'Data quality assessment',
  fullTopics: [{ id: 'm4_1_a', slideCount: 10 }, { id: 'm4_2_b', slideCount: 10 }],
  condensedTopics: [{ id: 'm4_s1_a', slideCount: 5 }],
}

describe('new sessions', () => {
  it('times about three minutes a slide', () => {
    expect([1, 7, 20].map(minutesFor)).toEqual([15, 20, 60])
  })
  it('adds a whole module in one version, without a topic list', () => {
    expect(moduleSession(m4)).toEqual({ session: 'Data quality assessment', module: 'm4', version: 'full', duration: 60 })
    expect(moduleSession(m4, 'condensed').duration).toBe(15)
  })
  it('keeps a pick in module order', () => {
    expect(pickedSession(m4, ['m4_2_b', 'm4_1_a']).topics).toEqual(['m4_1_a', 'm4_2_b'])
    expect(pickedSession(m4, ['m4_s1_a']).version).toBe('condensed')
  })
  it('makes breaks and dividers', () => {
    expect(blockSession({ id: 'lunch', name: 'Lunch', file: 'lunch_break.md' })).toEqual({ session: 'Lunch', type: 'break', duration: 60, slides: ['lunch_break.md'] })
    expect(blockSession({ id: 'section', name: 'Section', file: 'section_divider.md' }).type).toBeUndefined()
  })
})
