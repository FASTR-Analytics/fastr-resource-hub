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
