import { useEffect, useState } from 'react'
import api, { type CountryOption, type Language } from '../../lib/api'

let cache: CountryOption[] | null = null
let pending: Promise<CountryOption[]> | null = null

/** The fixed country list (ISO3 + names), loaded once per page. */
export function useCountries(): CountryOption[] {
  const [list, setList] = useState<CountryOption[]>(cache || [])
  useEffect(() => {
    if (cache) return
    pending = pending || api.listCountries().then(r => (cache = r))
    pending.then(setList).catch(() => { pending = null })
  }, [])
  return list
}

export function countryLabel(list: CountryOption[], iso3: string | null | undefined, language: Language, fallback = ''): string {
  if (!iso3) return fallback
  const c = list.find(x => x.iso3 === iso3)
  return c ? c[language] || c.en : fallback
}
