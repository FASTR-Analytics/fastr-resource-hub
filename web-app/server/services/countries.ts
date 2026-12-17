import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

export interface Country { iso3: string; iso2: string; en: string; fr: string; pt: string; aliases?: string[] }

const here = path.dirname(fileURLToPath(import.meta.url))
let cache: Country[] | null = null

export function getCountries(): Country[] {
  if (!cache) {
    // server/data in dev (tsx); the compiled server runs from dist/server, so
    // also look in the source folder next to it
    const candidates = [
      path.join(here, '../data/countries.json'),
      path.join(here, '../../../server/data/countries.json'),
      path.join(process.cwd(), 'server/data/countries.json'),
    ]
    const file = candidates.find(f => fs.existsSync(f)) || candidates[0]
    cache = (JSON.parse(fs.readFileSync(file, 'utf-8')) as { countries: Country[] }).countries
  }
  return cache
}

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '')

/** Country for a free-text name or code as old decks stored it ("Bénin", "benin", "BEN"); null when unknown. */
export function matchCountry(value: string | null | undefined): Country | null {
  if (!value || !value.trim()) return null
  const v = value.trim()
  const list = getCountries()
  const upper = v.toUpperCase()
  const byCode = list.find(c => c.iso3 === upper || (v.length === 2 && c.iso2 === upper))
  if (byCode) return byCode
  const n = norm(v)
  return list.find(c => [c.en, c.fr, c.pt, ...(c.aliases || [])].some(name => norm(name) === n)) || null
}

export function countryName(iso3: string, language: 'en' | 'fr' | 'pt'): string | null {
  const c = getCountries().find(x => x.iso3 === iso3)
  return c ? c[language] : null
}
