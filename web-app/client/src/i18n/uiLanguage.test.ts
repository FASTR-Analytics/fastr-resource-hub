import { describe, it, expect } from 'vitest'
import { initialUiLanguage } from './uiLanguage'

describe('initialUiLanguage', () => {
  it('uses the saved choice first', () => {
    expect(initialUiLanguage('fr', ['en-US'])).toBe('fr')
  })
  it('falls back to the browser language', () => {
    expect(initialUiLanguage(null, ['fr-SN', 'en'])).toBe('fr')
    expect(initialUiLanguage(null, ['de-DE', 'pt-BR'])).toBe('pt')
  })
  it('ignores an unknown saved value and defaults to English', () => {
    expect(initialUiLanguage('xx', ['de'])).toBe('en')
  })
})
