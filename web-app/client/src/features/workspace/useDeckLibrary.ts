import { useEffect, useState } from 'react'
import api, { type Module, type TemplateCategory } from '../../../lib/api'

type Lang = 'en' | 'fr' | 'pt'
interface DeckLibrary { modules: Module[]; blocks: { id: string; name: string; file?: string }[] }

const cache = new Map<Lang, Promise<DeckLibrary>>()

/** Building blocks offered next to the modules, in this order. */
const BLOCKS = ['tea', 'lunch', 'section', 'activity', 'meeting_norms', 'closing']

function load(lang: Lang): Promise<DeckLibrary> {
  if (!cache.has(lang)) {
    const p = Promise.all([api.getModules(lang as any), api.getTemplates(lang as any)]).then(([modules, cats]) => {
      const all = (cats as (TemplateCategory & { templates: any[] })[]).flatMap(c => c.templates)
      const blocks = BLOCKS.map(id => all.find(t => t.id === id)).filter(Boolean).map((t: any) => ({ id: t.id, name: t.name, file: t.file }))
      return { modules, blocks }
    })
    p.catch(() => cache.delete(lang))
    cache.set(lang, p)
  }
  return cache.get(lang)!
}

/** Modules and building blocks in the deck's own language. */
export function useDeckLibrary(lang: Lang): DeckLibrary | null {
  const [lib, setLib] = useState<DeckLibrary | null>(null)
  useEffect(() => {
    let live = true
    setLib(null)
    load(lang).then(l => { if (live) setLib(l) }).catch(() => {})
    return () => { live = false }
  }, [lang])
  return lib
}
