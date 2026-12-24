import path from 'path'
import { describe, expect, it } from 'vitest'
import { grid, loadTheme, repoRoot } from './theme.js'
import { readSlides } from './read_markdown.js'
import { layoutDeck, layoutSlide, type El } from './layout.js'

const t = loadTheme('fastr')
const g = grid(t)
const lib = (p: string) => path.join(repoRoot(), p)

describe('grid', () => {
  it('spans the page between the margins', () => {
    expect(g.x(0)).toBeCloseTo(t.grid.margin)
    expect(g.x(0) + g.w(t.grid.cols)).toBeCloseTo(t.page.w - t.grid.margin)
    // Columns and gaps add up for every split of the 12 columns.
    for (const k of [1, 2, 3, 4, 5, 6, 7, 8]) expect(g.x(k) - g.x(0)).toBeCloseTo(g.w(k) + t.grid.colGap)
  })

  it('keeps every element of every slide inside the margins', () => {
    const md = ['## Text\n\n' + 'A sentence that goes on for a while. '.repeat(12),
      '## Picture and text\n\n![](../../resources/screenshots/01_login_page.png)\n\nOne line about the picture.',
      '## Table\n\n| A | B |\n|---|---|\n| one | two |\n| three | four |'].join('\n\n---\n\n')
    const out: string[] = []
    for (const l of layoutDeck(t, readSlides(md, { baseDir: lib('core_content/m2_data_extraction') }))) {
      for (const e of l.els as El[]) {
        const w = e.type === 'table' ? e.colW.reduce((a, b) => a + b, 0) : e.type === 'rule' ? e.w : e.w
        const x = e.x
        if (x < g.left - 0.5 || x + w > g.right + 0.5) out.push(`${l.slide.title.map(r => r.text).join('')}: ${e.type} x ${x.toFixed(1)}–${(x + w).toFixed(1)}`)
      }
    }
    expect(out).toEqual([])
  })
})

describe('scoring', () => {
  const one = (md: string, base = '.') => layoutSlide(t, readSlides(md, { baseDir: base })[0])

  it('lower is better, and a layout that fits always beats one that does not', () => {
    const l = one('## Picture\n\n![](../../resources/screenshots/01_login_page.png)\n\n' + 'Words about it. '.repeat(20), lib('core_content/m2_data_extraction'))
    const fits = l.candidates.filter(c => c.fits).map(c => c.score)
    const not = l.candidates.filter(c => !c.fits).map(c => c.score)
    if (fits.length && not.length) expect(Math.max(...fits)).toBeLessThan(Math.min(...not))
    // No layout asked for: the lowest score is chosen.
    expect(l.chosen.score).toBe(Math.min(...l.candidates.map(c => c.score)))
    expect(l.chosen.fits).toBe(true)
  })

  it('a text-only slide that fits stays at full size', () => {
    const l = one('## Short\n\n- One\n- Two\n- Three')
    expect(l.chosen.name).toBe('text')
    expect(l.chosen.bodySize).toBe(t.type.body.size)
    expect(l.chosen.parts.size).toBe(0)
  })

  it("the author's columns win when they fit and are close to the best", () => {
    const l = one('## Two sides\n\n<div class="columns">\n<div>\n\nLeft side words here.\n\n</div>\n<div>\n\nRight side words here.\n\n</div>\n</div>')
    expect(l.chosen.name).toBe('columns-2')
  })
})
