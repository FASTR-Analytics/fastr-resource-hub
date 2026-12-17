import { describe, it, expect } from 'vitest'
import { formatEdited } from './formatEdited'

const now = new Date('2026-12-17T15:00:00')

describe('formatEdited', () => {
  it('shows the time for today', () => {
    expect(formatEdited(new Date('2026-12-17T09:40:00').toISOString(), 'en', 'Today,', now)).toBe('Today, 09:40')
  })
  it('shows day and month this year, with the year otherwise', () => {
    expect(formatEdited(new Date('2026-12-12T10:00:00').toISOString(), 'en', 'Today,', now)).toBe('12 Dec')
    expect(formatEdited(new Date('2025-11-03T10:00:00').toISOString(), 'en', 'Today,', now)).toBe('3 Nov 2025')
  })
  it('is empty for a missing date', () => {
    expect(formatEdited(null, 'fr', "Aujourd'hui,", now)).toBe('')
  })
})
