import { describe, expect, it } from 'vitest'
import { readSlides } from './read_markdown.js'
import { layoutDeck, type TextEl } from './layout.js'
import path from 'path'
import { loadTheme, repoRoot } from './theme.js'

const t = loadTheme('fastr')
const brk = (bg: string) => layoutDeck(t, readSlides(`<!-- _class: break -->\n${bg}\n<div class="kind">Lunch</div>\n\n# 90 min\n\n<div class="back">Back at <b>14:00</b></div>`, { baseDir: '/x' }))[0]
const colours = (l: ReturnType<typeof brk>) => l.els.filter((e): e is TextEl => e.type === 'text').map(e => e.style.color)

describe('break slides', () => {
  it('always sit on the theme picture, with light text', () => {
    for (const bg of ['', '![bg](../../resources/backgrounds/section_slide.png)']) {
      const l = brk(bg)
      expect(l.slide.background).toBe(path.join(repoRoot(), 'resources/backgrounds/section_slide_2026.png'))
      expect(colours(l)).toEqual([t.kinds.activity.strongColor, t.kinds.activity.title.color, t.kinds.activity.text.color])
      expect(l.dark).toBe(true)
    }
  })
  it('keep the theme colours when the theme has no picture', () => {
    const plain = { ...t, backgrounds: undefined }
    const l = layoutDeck(plain, readSlides(`<!-- _class: break -->\n<div class="kind">Lunch</div>\n\n# 90 min`, { baseDir: '/x' }))[0]
    expect(colours(l)).toEqual([t.kinds.break.kind.color, t.kinds.break.title.color])
  })
})

describe('cover and section pictures', () => {
  const one = (md: string) => layoutDeck(t, readSlides(md, { baseDir: path.join(repoRoot(), 'templates', 'x') }))[0].slide.background
  it('replace the stock pictures with the theme ones', () => {
    expect(one('<!-- _class: title-cover -->\n![bg](../../resources/backgrounds/cover_slide_clean.png)\n\n# Workshop')).toBe(path.join(repoRoot(), 'resources/backgrounds/cover_slide_2026.png'))
    expect(one('<!-- _class: section -->\n![bg](../../resources/backgrounds/section_slide.png)\n\n# Day 1')).toBe(path.join(repoRoot(), 'resources/backgrounds/section_slide_2026.png'))
  })
  it('keep a picture of the deck\'s own', () => {
    expect(one('<!-- _class: title-cover -->\n![bg](../../resources/photos/abidjan.jpg)\n\n# Workshop')).toBe(path.join(repoRoot(), 'resources/photos/abidjan.jpg'))
  })
})

describe('placeholder slide (session with no content yet)', () => {
  // As deckBuilder.buildGenericSessionSlide writes it.
  const src = `## Data quality review

<div style="display: flex; justify-content: center; align-items: center; height: 65%; opacity: 0.15;">
<div style="text-align: center;">
<p style="font-size: 3em; font-weight: 700; letter-spacing: 0.15em; color: #09544F;">PLACEHOLDER</p>
</div>
</div>

*45 minutes*
`
  it('reads as a placeholder, with no inline-style warning', () => {
    const [s] = readSlides(src, { baseDir: '.' })
    expect(s.kind).toBe('placeholder')
    expect(s.dropped).toEqual([])
  })

  it('draws the word large, spaced, faded and centred under the title', () => {
    const [l] = layoutDeck(t, readSlides(src, { baseDir: '.' }))
    const texts = l.els.filter((e): e is TextEl => e.type === 'text')
    const word = texts.find(e => e.role === 'placeholder')!
    expect(word.lines[0].frags.map(f => f.text).join('')).toBe('PLACEHOLDER')
    expect(word.style.size).toBe(72)
    expect(word.style.tracking).toBeCloseTo(10.8)
    expect(word.align).toBe('center')
    // 15% of 09544F over the cream background.
    expect(word.style.color).toBe('D9DFD9')
    const title = texts.find(e => e.role === 'title')!
    const minutes = texts.find(e => e.role === 'paragraph')!
    expect(title.y).toBeLessThan(word.y)
    expect(minutes.y).toBeGreaterThan(word.y + word.lines.length * word.style.lineHeight)
  })
})

describe('nested lists', () => {
  it('numbers a numbered list inside another list', () => {
    const [l] = layoutDeck(t, readSlides('## Steps\n\n1. First\n   1. Sub a\n   2. Sub b\n2. Second\n   - a bullet\n', { baseDir: '.' }))
    const marks = l.els.filter((e): e is TextEl => e.type === 'text' && e.role === 'list').map(e => e.marker?.text)
    expect(marks).toEqual(['1.', '1.', '2.', '2.', '–'])
  })
})
