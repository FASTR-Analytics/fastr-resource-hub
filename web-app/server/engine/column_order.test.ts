import { describe, expect, it } from 'vitest'
import { readSlides } from './read_markdown.js'
import { layoutDeck, type TextEl } from './layout.js'
import { loadTheme } from './theme.js'

const t = loadTheme('fastr')
const md = `## Title\n\nBefore the columns.\n\n<div class="columns">\n<div>\n\nLeft column.\n\n</div>\n<div>\n\nRight column.\n\n</div>\n</div>\n\nAfter the columns.`

describe('text around columns', () => {
  it('keeps the source order: text before on top, text after underneath', () => {
    const l = layoutDeck(t, readSlides(md, { baseDir: '/x' }))[0]
    const y = (s: string) => {
      const e = l.els.find((e): e is TextEl => e.type === 'text' && JSON.stringify(e).includes(s))
      expect(e, s).toBeDefined()
      return e!.y
    }
    expect(y('Before the columns')).toBeLessThan(y('Left column'))
    expect(y('After the columns')).toBeGreaterThan(y('Left column'))
    expect(y('After the columns')).toBeGreaterThan(y('Right column'))
  })
})
