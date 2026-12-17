import { describe, it, expect } from 'vitest'
import {
  M, COL_GAP, ROW_GAP, COLS, ROWS, SLIDE_W, SLIDE_H, colX, rowY, spanW, spanH, cell, ZONE, TYPE,
  textWidth, textCols, lineCount, textHeight, flow, tableRowModules, type FlowItem, rowsFor, splitBlocks, pictureInColumns, planTextPicture, bodySizeFor,
  type TextBlock,
} from './pptxGrid'

const bullets = (n: number, len = 70): TextBlock[] =>
  Array.from({ length: n }, () => ({ kind: 'bullet', text: Array.from({ length: Math.ceil(len / 6) }, () => 'words').join(' ').slice(0, len) }))
const onColEdge = (x: number) => Array.from({ length: COLS }, (_, c) => colX(c)).some(e => Math.abs(e - x) < 1e-6)

describe('grid from one unit', () => {
  it('gaps derive from the margin', () => {
    expect(COL_GAP).toBe(M / 2); expect(ROW_GAP).toBe(COL_GAP / 2)
  })
  it('12 columns and 12 rows fill the space inside the margins exactly', () => {
    expect(colX(COLS - 1) + spanW(1)).toBeCloseTo(SLIDE_W - M, 6)
    expect(rowY(ROWS - 1) + spanH(1)).toBeCloseTo(SLIDE_H - M, 6)
  })
  it('zones do not overlap and cover the rows', () => {
    expect(ZONE.titleRow).toBe(ZONE.chromeRow + 1)
    expect(ZONE.bodyRow).toBe(ZONE.titleRow + ZONE.titleRows)
    expect(ZONE.footerRow).toBe(ZONE.bodyRow + ZONE.bodyRows)
    expect(ZONE.footerRow).toBe(ROWS - 1)
  })
})

describe('measuring text with Calibri widths', () => {
  it('measures plausible widths', () => {
    const w = textWidth('The quick brown fox jumps over the lazy dog', 24)
    expect(w).toBeGreaterThan(5); expect(w).toBeLessThan(7)
  })
  it('wraps by words', () => {
    expect(lineCount('one two three', 24, 100)).toBe(1)
    expect(lineCount('aaaa bbbb cccc dddd', 24, textWidth('aaaa bbbb', 24) + 0.01)).toBe(2)
  })
  it('text-only lines hold 60 to 75 characters', () => {
    for (const size of [TYPE.body, TYPE.lead]) {
      const avg = textWidth('The quick brown fox jumps over the lazy dog. ', size) / 45
      const perLine = spanW(textCols(size)) / avg
      expect(perLine).toBeGreaterThanOrEqual(60); expect(perLine).toBeLessThanOrEqual(75)
    }
  })
  it('rowsFor gives whole rows that hold the height', () => {
    expect(rowsFor(spanH(3))).toBe(3)
    expect(rowsFor(spanH(3) + 0.01)).toBe(4)
  })
})

describe('splitting instead of shrinking', () => {
  it('keeps short text on one slide', () => {
    expect(splitBlocks(bullets(3), TYPE.body, COLS, ZONE.bodyRows)).toHaveLength(1)
  })
  it('splits long text into pages that each fit', () => {
    const pages = splitBlocks(bullets(20, 120), TYPE.body, COLS, ZONE.bodyRows)
    expect(pages.length).toBeGreaterThan(1)
    for (const p of pages) expect(textHeight(p, TYPE.body, spanW(COLS))).toBeLessThanOrEqual(spanH(ZONE.bodyRows))
    expect(pages.flat()).toHaveLength(20)
  })
  it('keeps a subhead with the text under it', () => {
    const blocks: TextBlock[] = [...bullets(7, 140), { kind: 'header', text: 'Next part' }, ...bullets(3)]
    const pages = splitBlocks(blocks, TYPE.body, COLS, ZONE.bodyRows)
    for (const p of pages) expect(p[p.length - 1].kind).not.toBe('header')
  })
  it('uses the lead size only for one or two short paragraphs', () => {
    expect(bodySizeFor([{ kind: 'paragraph', text: 'A short statement.' }])).toBe(TYPE.lead)
    expect(bodySizeFor(bullets(2))).toBe(TYPE.body)
  })
})

describe('pictures in whole columns', () => {
  it('a wide picture takes all 12 columns when the height allows', () => {
    const p = pictureInColumns(3, 0, COLS, rowY(3), spanH(8))!
    expect(p.w).toBeCloseTo(spanW(12))
  })
  it('a tall picture takes fewer whole columns and starts on a column edge', () => {
    const p = pictureInColumns(0.8, 0, COLS, rowY(3), spanH(8), true)!
    expect(p.h).toBeLessThanOrEqual(spanH(8) + 1e-6)
    expect(onColEdge(p.x)).toBe(true)
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].some(n => Math.abs(spanW(n) - p.w) < 1e-6)).toBe(true)
  })
})

describe('text with a picture', () => {
  it('puts a screenshot beside a few bullets, both on column edges', () => {
    const p = planTextPicture(bullets(4, 50), 1.5)
    expect(p.layout).toBe('side'); expect(p.fits).toBe(true)
    expect(onColEdge(p.text.x)).toBe(true); expect(onColEdge(p.picture.x)).toBe(true)
    expect(p.picture.x).toBeGreaterThan(p.text.x + p.text.w)
  })
  it('puts a very wide chart under one short line', () => {
    const p = planTextPicture([{ kind: 'paragraph', text: 'One line about the chart below.' }], 3.5)
    expect(p.layout).toBe('stack'); expect(p.picture.w).toBeCloseTo(spanW(12))
  })
  it('text boxes span whole rows inside the body zone', () => {
    for (const a of [0.7, 1.3, 2, 3]) {
      const p = planTextPicture(bullets(4), a)
      const r0 = cell(0, 1, ZONE.bodyRow, 1).y
      expect(p.text.y).toBeCloseTo(r0)
      expect([1, 2, 3, 4, 5, 6, 7, 8].some(n => Math.abs(spanH(n) - p.text.h) < 1e-6)).toBe(true)
      expect(p.picture.y + p.picture.h).toBeLessThanOrEqual(rowY(ZONE.bodyRow) + spanH(ZONE.bodyRows) + 1e-6)
    }
  })
  it('says when nothing fits', () => {
    expect(planTextPicture(bullets(25, 150), 1.5).fits).toBe(false)
  })
})

describe('balanced split', () => {
  it('splits into parts of similar height', () => {
    const blocks = bullets(11, 120)
    const pages = splitBlocks(blocks, TYPE.body, COLS, ZONE.bodyRows)
    const hs = pages.map(p => textHeight(p, TYPE.body, spanW(COLS)))
    expect(Math.min(...hs) / Math.max(...hs)).toBeGreaterThan(0.6)
  })
})

describe('bold and flow', () => {
  it('bold words make a line longer', () => {
    const plain = 'word '.repeat(40), bold = '**' + 'word '.repeat(40).trim() + '**'
    expect(lineCount(bold, 22, 6)).toBeGreaterThanOrEqual(lineCount(plain, 22, 6))
    expect(textWidth('word', 22, true)).toBeGreaterThan(textWidth('word', 22))
  })
  it('a long table continues on the next slide with its header', () => {
    const items: FlowItem[] = [{ kind: 'row', cells: ['A', 'B'], header: true },
      ...Array.from({ length: 20 }, (_, i) => ({ kind: 'row' as const, cells: [`row ${i}`, 'x'], header: false }))]
    const { pages } = flow(items, 12, 8, 8)
    expect(pages.length).toBeGreaterThan(1)
    for (const p of pages) {
      const t = p[0] as any
      expect(t.header).toEqual(['A', 'B'])
      expect(t.modules.reduce((a: number, b: number) => a + b, 0)).toBeLessThanOrEqual(8)
    }
    expect(pages.flatMap(p => (p[0] as any).rows)).toHaveLength(20)
  })
  it('text then table share a slide when they fit', () => {
    const items: FlowItem[] = [{ kind: 'text', block: { kind: 'paragraph', text: 'Intro line.' }, src: null },
      { kind: 'row', cells: ['A', 'B'], header: true }, { kind: 'row', cells: ['1', '2'], header: false }]
    expect(flow(items, 12, 8, 8).pages).toHaveLength(1)
  })
  it('wrapping cells take more modules', () => {
    expect(tableRowModules(['short', 'x'], spanW(12), false)).toBe(1)
    expect(tableRowModules(['a long cell '.repeat(12), 'x'], spanW(6), false)).toBeGreaterThan(1)
  })
})
