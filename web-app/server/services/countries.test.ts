import { describe, it, expect } from 'vitest'
import { matchCountry, countryName } from './countries'

describe('countries', () => {
  it('matches English, French and accent-free names to one code', () => {
    expect(matchCountry('Benin')?.iso3).toBe('BEN')
    expect(matchCountry('Bénin')?.iso3).toBe('BEN')
    expect(matchCountry('benin')?.iso3).toBe('BEN')
    expect(matchCountry('Tchad')?.iso3).toBe('TCD')
    expect(matchCountry("Cote d'Ivoire")?.iso3).toBe('CIV')
  })
  it('matches codes and aliases', () => {
    expect(matchCountry('SEN')?.iso3).toBe('SEN')
    expect(matchCountry('RDC')?.iso3).toBe('COD')
    expect(matchCountry('DRC')?.iso3).toBe('COD')
  })
  it('returns null for unknown or empty values', () => {
    expect(matchCountry('Multi-country')).toBeNull()
    expect(matchCountry('')).toBeNull()
  })
  it('gives the name in each language', () => {
    expect(countryName('CIV', 'fr')).toBe("Côte d'Ivoire")
    expect(countryName('COD', 'pt')).toBe('República Democrática do Congo')
  })
})
