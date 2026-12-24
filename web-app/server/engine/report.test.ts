import { describe, expect, it } from 'vitest'
import { loadTheme } from './theme.js'
import { readSlides } from './read_markdown.js'
import { layoutDeck } from './layout.js'
import { engineReport } from './report.js'

const t = loadTheme('fastr')
const deck = (md: string) => layoutDeck(t, readSlides(md, { baseDir: '.', idPrefix: 'r' }))

describe('engine report', () => {
  it('is empty for a slide that fits', () => {
    expect(engineReport(deck('## Short\n\nOne line.'))).toEqual([])
  })

  it('points each finding at its source slide, once for a split slide', () => {
    const long = Array.from({ length: 40 }, (_, i) => `- Item ${i + 1} with a few words of text to fill the line`).join('\n')
    const md = `## First\n\nFine.\n\n---\n\n## Second\n\n<div style="color:red">styled</div>\n\n---\n\n## Third\n\n${long}`
    const r = engineReport(deck(md))
    const styled = r.find(e => e.rule === 'dropped')!
    expect(styled.source).toBe(1)
    expect(styled.severity).toBe('warning')
    expect(r.filter(e => e.source === 2 && e.rule === 'split')).toEqual([])
    const third = r.filter(e => e.source === 2)
    expect(new Set(third.map(e => e.rule)).size).toBe(third.length)
  })
})
