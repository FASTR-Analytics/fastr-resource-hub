import { describe, expect, it } from 'vitest'
import { readSlides } from './read_markdown.js'
import { layoutDeck, type TextEl } from './layout.js'
import { loadTheme } from './theme.js'

const t = loadTheme('fastr')
const brk = (bg: string) => layoutDeck(t, readSlides(`<!-- _class: break -->\n${bg}\n<div class="kind">Lunch</div>\n\n# 90 min\n\n<div class="back">Back at <b>14:00</b></div>`, { baseDir: '/x' }))[0]
const colours = (l: ReturnType<typeof brk>) => l.els.filter((e): e is TextEl => e.type === 'text').map(e => e.style.color)

describe('break slides', () => {
  it('use the theme colours on the plain background', () => {
    expect(colours(brk(''))).toEqual([t.kinds.break.kind.color, t.kinds.break.title.color, t.kinds.break.back.color])
  })
  it('switch to light text over a picture (the 2026 deck theme)', () => {
    const l = brk('![bg](waves.png)')
    expect(colours(l)).toEqual([t.kinds.activity.strongColor, t.kinds.activity.title.color, t.kinds.activity.text.color])
    expect(l.dark).toBe(true)
  })
})
