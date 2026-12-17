import { describe, it, expect } from 'vitest'
import { deckModules, deckHandoutGroups } from './deckHandouts'

const g = (moduleId: string, n = 1) => ({ moduleId, moduleName: moduleId, handouts: Array.from({ length: n }, (_, i) => ({ id: `${moduleId}_${i}`, title: 't', type: 'participant' as const, pdfUrl: null })) })
const groups = [g('methodology'), g('m7'), g('m7c'), g('m7d'), g('m9a'), g('m9c'), g('m9c', 0), g('custom')]

describe('deckModules', () => {
  it('reads module ids from day lists only', () => {
    const ids = deckModules({ day1: [{ module: 'm4' }, { session: 'Tea' }], day2: [{ module: 'm9c' }], notes: [{ module: 'x' }] } as any)
    expect([...ids].sort()).toEqual(['m4', 'm9c'])
  })
})

describe('deckHandoutGroups', () => {
  const ids = (mods: string[]) => deckHandoutGroups(groups, new Set(mods)).map(x => x.moduleId)
  it('matches module folders and skips empty groups and custom', () => {
    expect(ids(['m9c', 'm0'])).toEqual(['m9c'])
  })
  it('adds the shared methodology handouts for methods modules', () => {
    expect(ids(['m5'])).toEqual(['methodology'])
  })
  it('adds the shared m7 guide for m7c to m7f, and all m7 for an old m7 deck', () => {
    expect(ids(['m7c'])).toEqual(['m7', 'm7c'])
    expect(ids(['m7'])).toEqual(['m7', 'm7c', 'm7d'])
  })
})
