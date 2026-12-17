import { describe, it, expect } from 'vitest'
import { variantInfo, switchVariant, type ModuleLike } from './sessionVariant'

const m4: ModuleLike = {
  id: 'm4',
  fullTopics: [{ id: 'm4_1_a', slideCount: 10 }, { id: 'm4_2_b', slideCount: 10 }],
  condensedTopics: [{ id: 'm4_s1_a', slideCount: 5 }],
}

describe('variantInfo', () => {
  it('reads the version of a whole-module session', () => {
    expect(variantInfo({ module: 'm4' }, m4)).toEqual({ current: 'full', full: 20, short: 5 })
    expect(variantInfo({ module: 'm4', version: 'condensed' }, m4)?.current).toBe('condensed')
  })
  it('reads it from a topic list that is one whole version', () => {
    expect(variantInfo({ module: 'm4', topics: ['m4_s1_a', 'm7_x'] }, m4)?.current).toBe('condensed')
  })
  it('is null for a partial pick or a one-version module', () => {
    expect(variantInfo({ module: 'm4', topics: ['m4_1_a'] }, m4)).toBeNull()
    expect(variantInfo({ module: 'm4' }, { id: 'm4', fullTopics: m4.fullTopics })).toBeNull()
  })
})

describe('switchVariant', () => {
  it('sets the version and scales minutes to the slide count', () => {
    expect(switchVariant({ module: 'm4', duration: 120 }, m4, 'condensed')).toEqual({ version: 'condensed', duration: 30 })
  })
  it('swaps the module topics and keeps topics from other modules', () => {
    expect(switchVariant({ module: 'm4', topics: ['m4_1_a', 'm4_2_b', 'm7_x'], duration: 0 }, m4, 'condensed'))
      .toEqual({ version: 'condensed', topics: ['m4_s1_a', 'm7_x'] })
  })
  it('does nothing when already on that version', () => {
    expect(switchVariant({ module: 'm4' }, m4, 'full')).toEqual({})
  })
})
