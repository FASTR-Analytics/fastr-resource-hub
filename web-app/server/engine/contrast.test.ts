/**
 * Every text colour in the theme against the background it sits on meets
 * WCAG 2.1 AA: 4.5:1, or 3:1 for large text (24 px and up, or bold 18.7 px
 * and up).
 */
import { describe, expect, it } from 'vitest'
import { loadTheme } from './theme.js'

function luminance(hex: string): number {
  const c = [0, 2, 4].map(i => parseInt(hex.replace('#', '').slice(i, i + 2), 16) / 255)
    .map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
const needs = (size: number, weight: number) => (size >= 24 || (weight >= 700 && size >= 18.66) ? 3 : 4.5)

describe('theme colour contrast (WCAG AA)', () => {
  const t = loadTheme('fastr')
  const bg = t.colors.background
  const k = t.kinds
  const body = t.type.body.size, table = body * (21.3333 / 24), small = t.type.chrome.size
  const pairs: [string, string, string, number, number][] = [
    ['body', t.colors.ink, bg, table, 400],
    ['title', t.type.title.color, bg, t.type.title.size, 700],
    ['subhead', t.type.subhead.color, bg, t.type.subhead.size, 700],
    ['italic words', t.colors.em, bg, table, 400],
    ['quote', t.colors.quote, bg, table, 400],
    ['link', t.colors.link, bg, table, 400],
    ['table header', t.colors.tableHead, bg, table, 700],
    ['running head', t.type.chrome.color, bg, small, 400],
    ['running head topic', t.type.chrome.kickerColor, bg, small, 400],
    ['cover title', k.cover.title.color, k.cover.fill, k.cover.title.size, k.cover.title.weight],
    ['cover subtitle', k.cover.lead.color, k.cover.fill, k.cover.lead.size, k.cover.lead.weight],
    ['cover lines', k.cover.text.color, k.cover.fill, k.cover.text.size, k.cover.text.weight],
    ['section title', k.section.title.color, k.section.fill, k.section.title.size, 700],
    ['section line', k.section.text.color, k.section.fill, k.section.text.size, 400],
    ['break label', k.break.kind.color, k.break.fill, k.break.kind.size, k.break.kind.weight],
    ['break resume', k.break.back.color, k.break.fill, k.break.back.size, 400],
    ['agenda time', k.agenda.firstColColor, bg, k.agenda.cell.size, 400],
    ['activity text', k.activity.text.color, k.activity.fill, k.activity.text.size, 400],
    ['activity bold', k.activity.strongColor, k.activity.fill, k.activity.text.size, 700],
    ['activity italic', k.activity.emColor, k.activity.fill, k.activity.text.size, 400],
    ['activity running head', k.activity.chromeColor, k.activity.fill, small, 400],
  ]
  for (const [name, fg, back, size, weight] of pairs) {
    it(`${name}: ${fg} on ${back}`, () => {
      expect(contrast(fg, back)).toBeGreaterThanOrEqual(needs(size, weight))
    })
  }
})
