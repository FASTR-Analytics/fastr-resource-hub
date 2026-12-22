// The preview/PDF theme (fastr-theme.css) and the PowerPoint export
// (pptxGrid.ts) lay slides out on the same grid. The theme can't import the
// TypeScript values, so it repeats them as CSS variables; this test fails if
// the two drift apart.
import { describe, it, expect } from 'vitest'
import path from 'path'
import fs from 'fs'
import { M, COL_GAP, ROW_GAP, COL_W, ROW_H, spanW, TYPE, textCols } from './pptxGrid'

const REPO = path.resolve(__dirname, '../../..')
const css = fs.readFileSync(path.join(REPO, 'fastr-theme.css'), 'utf8')
const PX = 96          // px per inch on the 1280 x 720 Marp canvas
const PT = 4 / 3       // px per point

function cssPx(name: string): number {
  const m = css.match(new RegExp(`--${name}:\\s*([\\d.]+)px`))
  if (!m) throw new Error(`--${name} not set in fastr-theme.css`)
  return parseFloat(m[1])
}

describe('fastr-theme.css uses the PowerPoint grid', () => {
  it('margin, gaps, columns and rows', () => {
    expect(cssPx('grid-m')).toBeCloseTo(M * PX, 2)
    expect(cssPx('grid-cg')).toBeCloseTo(COL_GAP * PX, 2)
    expect(cssPx('grid-rg')).toBeCloseTo(ROW_GAP * PX, 2)
    expect(cssPx('grid-cw')).toBeCloseTo(COL_W * PX, 2)
    expect(cssPx('grid-rh')).toBeCloseTo(ROW_H * PX, 2)
    expect(cssPx('grid-row')).toBeCloseTo((ROW_H + ROW_GAP) * PX, 2)
  })

  it('body text line length is the export\'s text width', () => {
    expect(cssPx('text-w')).toBeCloseTo(spanW(textCols(18)) * PX, 0)
    expect(cssPx('text-w-small')).toBeCloseTo(spanW(textCols(16)) * PX, 0)
  })

  it('type sizes', () => {
    expect(cssPx('type-title')).toBeCloseTo(TYPE.title * PT, 2)
    expect(cssPx('type-subhead')).toBeCloseTo(24 * PT, 2)
    expect(cssPx('type-body')).toBeCloseTo(18 * PT, 2)
    expect(cssPx('type-small')).toBeCloseTo(16 * PT, 2)
    expect(cssPx('type-chrome')).toBeCloseTo(TYPE.chrome * PT, 2)
  })
})
