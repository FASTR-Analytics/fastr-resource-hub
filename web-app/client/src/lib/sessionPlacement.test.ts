import { describe, it, expect } from 'vitest'
import { insertIndexFor } from './sessionPlacement'

describe('insertIndexFor', () => {
  it('goes before End of day', () => {
    expect(insertIndexFor([{ type: 'day_title' }, {}, { type: 'day_end' }])).toBe(2)
  })
  it('goes before the recap and End of day', () => {
    expect(insertIndexFor([{}, { type: 'day_recap' }, { type: 'day_end' }])).toBe(1)
  })
  it('goes at the end when the day has no closer', () => {
    expect(insertIndexFor([{}, {}])).toBe(2)
    expect(insertIndexFor([])).toBe(0)
  })
  it('a recap in the middle of the day is not a closer', () => {
    expect(insertIndexFor([{ type: 'day_recap' }, {}, { type: 'day_end' }])).toBe(2)
  })
  it('after an index when asked', () => {
    expect(insertIndexFor([{}, {}, { type: 'day_end' }], 0)).toBe(1)
    expect(insertIndexFor([{}, { type: 'day_end' }], -1)).toBe(0)
  })
})
