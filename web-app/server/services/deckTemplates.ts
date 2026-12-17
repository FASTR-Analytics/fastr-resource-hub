/**
 * Deck templates: ready-made decks kept as files in server/data/deck-templates
 * (<id>.<language>.json). Creating a deck from one copies its config and
 * fills in the name, country, place, dates and language.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { matchCountry, countryName } from './countries'

const here = path.dirname(fileURLToPath(import.meta.url))

export type TemplateLanguage = 'en' | 'fr' | 'pt'

export interface DeckTemplate {
  id: string
  language: TemplateLanguage
  name: string
  /** True while the content is a first draft awaiting review */
  draft?: boolean
  config: any
}

function templatesDir(): string {
  const candidates = [
    path.join(here, '../data/deck-templates'),
    path.join(here, '../../../server/data/deck-templates'),
    path.join(process.cwd(), 'server/data/deck-templates'),
  ]
  return candidates.find(d => fs.existsSync(d)) || candidates[0]
}

export function listTemplates(): DeckTemplate[] {
  const dir = templatesDir()
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir)
    .filter(f => /^[a-z0-9-]+\.(en|fr|pt)\.json$/.test(f))
    .map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')) as DeckTemplate)
}

export function getTemplate(id: string, language: TemplateLanguage): DeckTemplate | null {
  return listTemplates().find(t => t.id === id && t.language === language) || null
}

export interface TemplateFill {
  name: string
  countryCode?: string
  location?: string
  start_date?: string
  end_date?: string
}

/** A new deck config from a template. Every session gets a fresh _id. */
export function instantiateTemplate(template: DeckTemplate, fill: TemplateFill): any {
  const config = JSON.parse(JSON.stringify(template.config))
  const lang = template.language
  const country = fill.countryCode ? matchCountry(fill.countryCode) : null
  config.workshop = {
    ...config.workshop,
    name: fill.name,
    title: fill.name,
    country: country ? countryName(country.iso3, lang) : '',
    countryCode: country?.iso3,
    location: fill.location || '',
    start_date: fill.start_date || '',
    end_date: fill.end_date || fill.start_date || '',
    date: '',
    language: lang,
  }
  const stamp = Date.now().toString(36)
  let n = 0
  const days = Number(config.schedule?.days) || 0
  for (let d = 1; d <= days; d++) {
    const list = config.schedule[`day${d}`] || []
    config.schedule[`day${d}`] = list.map((s: any) => ({
      ...s,
      session: String(s.session).replace('{{NAME}}', fill.name),
      _id: `${stamp}-${(n++).toString(36)}`,
    }))
  }
  return config
}

/** A deck id from its name: "FASTR Bénin 2027" → "fastr-benin-2027". */
export function slugId(name: string): string {
  const slug = name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)
  return slug || 'deck'
}
