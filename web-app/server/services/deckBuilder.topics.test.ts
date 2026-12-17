import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'
import yaml from 'js-yaml'
import { buildSessionMarkdownWithSources } from './deckBuilder'
import type { WorkshopConfig } from '../db/database'

/**
 * A module session that carries a topics list shows only those topics.
 * Before this, one topic picked from the library was saved as
 * slides + module + topics, and the export held the whole module with the
 * picked topic two or three times.
 */

const config: WorkshopConfig = {
  workshop: { name: 'Test', country: 'Test', location: 'Test', date: '', facilitators: 'A' },
  schedule: { days: 1 },
  content: { modules: [], custom_slides: [] },
}

const M4 = path.resolve(__dirname, '../../../core_content/m4_data_quality_assessment')
const meta = yaml.load(fs.readFileSync(path.join(M4, '_meta.yaml'), 'utf-8')) as { slides: { file: string; order: number; variant?: string }[] }
const fullFiles = meta.slides
  .filter(s => s.variant !== 'condensed')
  .sort((a, b) => a.order - b.order)
  .map(s => s.file)
  .filter(f => fs.existsSync(path.join(M4, f)))
const stem = (f: string) => f.replace(/\.md$/, '')

async function refs(session: any): Promise<string[]> {
  const r = await buildSessionMarkdownWithSources(session, config, 1, undefined, 'en')
  return (r?.chunks || []).filter(c => c.source.kind === 'library').map(c => c.source.ref as string)
}

describe('topic picks from a module', () => {
  it('one topic picked from the library gives that topic only, once', async () => {
    const topic = 'm4_3_outliers'
    const out = await refs({ session: 'Outliers', module: 'm4', topics: [topic], slides: [`${topic}.md`] })
    expect(out).toEqual([`${topic}.md`])
  })

  it('a whole module dropped on a day gives every full file once, in module order', async () => {
    const out = await refs({ session: 'DQA', module: 'm4', topics: fullFiles.map(stem), slides: fullFiles })
    expect(out).toEqual(fullFiles)
  })

  it('a condensed topic pick renders the condensed file', async () => {
    const out = await refs({ session: 'Short', module: 'm4', topics: ['m4_s3_dqa_completeness'], slides: ['m4_s3_dqa_completeness.md'] })
    expect(out).toEqual(['m4_s3_dqa_completeness.md'])
  })

  it('a module session without topics still gives the whole module', async () => {
    const out = await refs({ session: 'DQA', module: 'm4' })
    expect(out).toEqual(fullFiles)
  })

  it('a topic from another module added to the session renders after the module pick', async () => {
    const out = await refs({
      session: 'Mixed', module: 'm4',
      topics: ['m4_3_outliers', 'm5_1_from_detection_to_correction'],
      slides: ['m4_3_outliers.md', 'm5_1_from_detection_to_correction.md'],
    })
    expect(out).toEqual(['m4_3_outliers.md', 'm5_1_from_detection_to_correction.md'])
  })

  it('never renders the same library file twice in one session', async () => {
    const out = await refs({ session: 'Dup', slides: ['m4_3_outliers.md', 'm4_3_outliers.md'], topics: ['m4_3_outliers'] })
    expect(out).toEqual(['m4_3_outliers.md'])
  })
})
