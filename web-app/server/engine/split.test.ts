import { describe, expect, it } from 'vitest'
import { readSlides } from './read_markdown.js'
import { layoutDeck, type TextEl } from './layout.js'
import { loadTheme } from './theme.js'

const t = loadTheme('fastr')
const deck = (md: string) => layoutDeck(t, readSlides(md, { baseDir: '.' }))
const titleOf = (l: ReturnType<typeof deck>[number]) => (l.els.find(e => e.type === 'text' && e.role === 'title') as TextEl).lines.map(x => x.frags.map(r => r.text).join("")).join(' ')
const words = (l: ReturnType<typeof deck>[number]) => l.els.flatMap(e => e.type === 'text' && e.role !== 'title' ? e.lines.flatMap(x => x.frags.map(r => r.text)) : []).join(' ')

describe('slides too long for one slide', () => {
  const items = Array.from({ length: 24 }, (_, i) => `${i + 1}. Step number ${i + 1}, described in one full sentence so that it takes room on the slide`).join('\n')
  const long = deck(`## Twenty-four steps\n\n${items}`)

  it('continue over slides that each fit, titled (k/n)', () => {
    expect(long.length).toBeGreaterThan(1)
    long.forEach((l, k) => {
      expect(l.issues.map(i => i.rule)).not.toContain('cut-off')
      expect(titleOf(l)).toBe(`Twenty-four steps (${k + 1}/${long.length})`)
    })
  })

  it('keep every item and continue the numbering', () => {
    const markers = long.flatMap(l => l.els.flatMap(e => (e.type === 'text' && e.marker ? [e.marker.text] : [])))
    expect(markers).toEqual(Array.from({ length: 24 }, (_, i) => `${i + 1}.`))
    for (let i = 1; i <= 24; i++) expect(long.map(words).join(' ')).toContain(`Step number ${i},`)
  })

  it('split a long table between rows, repeating the header', () => {
    const rows = Array.from({ length: 30 }, (_, i) => `| Row ${i + 1} | A value written out in full for row ${i + 1} |`).join('\n')
    const tbl = deck(`## Long table\n\n| Name | Value |\n|---|---|\n${rows}`)
    expect(tbl.length).toBeGreaterThan(1)
    for (const l of tbl) {
      expect(l.issues.map(i => i.rule)).not.toContain('cut-off')
      const table = l.els.find(e => e.type === 'table')
      expect(table && table.type === 'table' && table.cells[0][0].lines[0].frags[0].text).toBe('Name')
    }
  })

  it('leave a slide that fits alone', () => {
    const short = deck('## Short\n\n- One\n- Two')
    expect(short).toHaveLength(1)
    expect(titleOf(short[0])).toBe('Short')
  })
})
