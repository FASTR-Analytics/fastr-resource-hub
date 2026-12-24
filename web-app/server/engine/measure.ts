/**
 * Text measurement and line breaking with the brand's real font files
 * (fontkit, kerning included), so every line break is known before anything
 * is drawn. The same lines are drawn on screen, in the PDF and in PowerPoint.
 */
import path from 'path'
import * as fontkit from 'fontkit'
import type { Run } from './model.js'
import { type Theme, repoRoot } from './theme.js'

type Font = { unitsPerEm: number; ascent: number; descent: number; layout(text: string): { advanceWidth: number }; hasGlyphForCodePoint(cp: number): boolean }

export interface TextStyle { size: number; weight: number; italic?: boolean }

/** One piece of a line: text in one style. */
export interface Frag { text: string; run: Run; w: number }
export interface Line { frags: Frag[]; w: number }
export interface Measured { lines: Line[]; w: number; lineHeight: number; h: number; overflowW: boolean; natural: boolean }

const fonts = new Map<string, Font>()
const widths = new Map<string, number>()

function fontFor(theme: Theme, weight: number, italic: boolean): Font {
  const want = [400, 500, 600, 700].reduce((a, b) => (Math.abs(b - weight) < Math.abs(a - weight) ? b : a))
  const key = `${theme.name}:${want}${italic ? 'i' : ''}`
  let f = fonts.get(key)
  if (!f) {
    const file = theme.fonts.files[`${want}${italic ? 'i' : ''}`] ?? theme.fonts.files[String(want)]
    f = fontkit.openSync(path.join(repoRoot(), theme.fonts.dir, file)) as unknown as Font
    fonts.set(key, f)
  }
  return f
}

function symbolFont(theme: Theme, weight: number): Font | undefined {
  const s = theme.fonts.symbols
  if (!s) return undefined
  const want = weight >= 600 && s.files['700'] ? '700' : '400'
  const key = `${theme.name}:sym${want}`
  let f = fonts.get(key)
  if (!f) {
    f = fontkit.openSync(path.join(repoRoot(), s.dir, s.files[want])) as unknown as Font
    fonts.set(key, f)
  }
  return f
}

/** Splits text into pieces for the main font and pieces for the symbol font
 *  (characters the main font lacks and the symbol font has). Screen, PDF and
 *  PowerPoint all draw the symbol pieces in the symbol font. */
export function symbolPieces(theme: Theme, text: string, weight = 400): { text: string; symbol: boolean }[] {
  const sym = symbolFont(theme, weight)
  if (!sym || !/[^\x00-\x7F]/.test(text)) return [{ text, symbol: false }]
  const main = fontFor(theme, weight, false)
  const out: { text: string; symbol: boolean }[] = []
  for (const ch of text) {
    const cp = ch.codePointAt(0)!
    const symbol = cp > 0x7f && !main.hasGlyphForCodePoint(cp) && sym.hasGlyphForCodePoint(cp)
    const last = out[out.length - 1]
    if (last && last.symbol === symbol) last.text += ch
    else out.push({ text: ch, symbol })
  }
  return out
}

export function textWidth(theme: Theme, text: string, style: TextStyle): number {
  if (!text) return 0
  const key = `${theme.name}|${style.weight}|${style.italic ? 1 : 0}|${text}`
  let px = widths.get(key)
  if (px === undefined) {
    const f = fontFor(theme, style.weight, !!style.italic)
    px = 0
    for (const p of symbolPieces(theme, text, style.weight)) {
      const g = p.symbol ? symbolFont(theme, style.weight)! : f
      px += g.layout(p.text).advanceWidth / g.unitsPerEm
    }
    widths.set(key, px)
  }
  return px * style.size
}

function runStyle(base: TextStyle, run: Run): TextStyle {
  return { size: base.size, weight: run.bold ? 700 : base.weight, italic: run.italic || base.italic }
}

// A word is a list of fragments with no breakable space between them
// ("**all**." is one word in two styles). `space` is the width of the space
// that follows it; `hard` marks a forced line break after it.
interface Word { frags: Frag[]; w: number; space: number; spaceRun: Run; hard: boolean }

function toWords(theme: Theme, runs: Run[], base: TextStyle): Word[] {
  const words: Word[] = []
  let cur: Word = { frags: [], w: 0, space: 0, spaceRun: runs[0] ?? { text: '' }, hard: false }
  const push = () => { if (cur.frags.length) words.push(cur); cur = { frags: [], w: 0, space: 0, spaceRun: cur.spaceRun, hard: false } }
  for (const run of runs) {
    const st = runStyle(base, run)
    // Split on spaces and newlines, keeping them as separators.
    for (const part of run.text.split(/(\n| +)/)) {
      if (!part) continue
      if (part === '\n') { if (cur.frags.length) { cur.hard = true; push() } else if (words.length) words[words.length - 1].hard = true; continue }
      if (part.startsWith(' ')) {
        if (cur.frags.length) { cur.space = textWidth(theme, ' ', st); cur.spaceRun = run; push() }
        continue
      }
      const w = textWidth(theme, part, st)
      cur.frags.push({ text: part, run, w })
      cur.w += w
    }
  }
  push()
  return words
}

function breakWords(words: Word[], maxW: number): Line[] {
  const lines: Line[] = []
  let line: Word[] = []
  let w = 0
  const flush = () => {
    if (!line.length) return
    const frags: Frag[] = []
    let lw = 0
    line.forEach((wd, i) => {
      for (const f of wd.frags) { frags.push({ ...f }); lw += f.w }
      if (i < line.length - 1) { frags.push({ text: ' ', run: wd.spaceRun, w: wd.space }); lw += wd.space }
    })
    lines.push({ frags: mergeFrags(frags), w: lw })
    line = []; w = 0
  }
  for (const wd of words) {
    const add = line.length ? line[line.length - 1].space + wd.w : wd.w
    if (line.length && w + add > maxW + 0.01) flush()
    w += line.length ? line[line.length - 1].space + wd.w : wd.w
    line.push(wd)
    if (wd.hard) flush()
  }
  flush()
  return lines
}

function mergeFrags(frags: Frag[]): Frag[] {
  const out: Frag[] = []
  for (const f of frags) {
    const last = out[out.length - 1]
    if (last && last.run === f.run) { last.text += f.text; last.w += f.w } else out.push({ ...f })
  }
  return out
}

export interface BreakOptions {
  /** 'balance': lines of even length (titles). 'pretty': never one short word alone on the last line. */
  wrap?: 'greedy' | 'balance' | 'pretty'
  lineHeight: number
}

export function measureText(theme: Theme, runs: Run[], base: TextStyle, maxW: number, opt: BreakOptions): Measured {
  const words = toWords(theme, runs, base)
  let lines = breakWords(words, maxW)
  if (opt.wrap === 'balance' && lines.length > 1) {
    // Narrowest width that keeps the same number of lines.
    let lo = maxW / lines.length, hi = maxW
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2
      if (breakWords(words, mid).length > lines.length) lo = mid; else hi = mid
    }
    lines = breakWords(words, hi)
  } else if (opt.wrap === 'pretty' && lines.length > 1 && lineWordCount(lines[lines.length - 1]) === 1) {
    // Pull one more word down, without adding a line.
    for (let w = maxW - 4; w > maxW * 0.7; w -= 4) {
      const alt = breakWords(words, w)
      if (alt.length > lines.length) break
      if (lineWordCount(alt[alt.length - 1]) >= 2) { lines = alt; break }
    }
  }
  const w = Math.max(0, ...lines.map(l => l.w))
  // `natural`: the lines are what plain left-to-right filling gives, so an
  // editor that wraps by itself (PowerPoint) breaks them the same way.
  const greedy = breakWords(words, maxW)
  const natural = greedy.length === lines.length && greedy.every((g, i) => lineText(g) === lineText(lines[i])) && !words.some(wd => wd.hard)
  return { lines, w, lineHeight: opt.lineHeight, h: lines.length * opt.lineHeight, overflowW: w > maxW + 0.5, natural }
}

function lineWordCount(l: Line): number {
  return l.frags.map(f => f.text).join('').trim().split(/\s+/).filter(Boolean).length
}

export function lineText(l: Line): string {
  return l.frags.map(f => f.text).join('')
}

/** Ascent of the brand font as a share of the font size (for baseline placement). */
export function ascentRatio(theme: Theme, weight = 400): number {
  const f = fontFor(theme, weight, false)
  return f.ascent / f.unitsPerEm
}
export function descentRatio(theme: Theme, weight = 400): number {
  const f = fontFor(theme, weight, false)
  return -f.descent / f.unitsPerEm
}
