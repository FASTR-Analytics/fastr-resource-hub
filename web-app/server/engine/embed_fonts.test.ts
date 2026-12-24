import fs from 'fs'
import os from 'os'
import path from 'path'
import JSZip from 'jszip'
import { describe, expect, it } from 'vitest'
import { eot } from './embed_fonts.js'
import { loadTheme, repoRoot } from './theme.js'
import { readSlides } from './read_markdown.js'
import { layoutDeck } from './layout.js'
import { writePptx } from './draw_pptx.js'
import { symbolPieces, textWidth } from './measure.js'

const t = loadTheme('fastr')
const regular = path.join(repoRoot(), t.fonts.dir, t.fonts.files['400'])

describe('Poppins inside the PowerPoint file', () => {
  it('wraps the TrueType file in an EOT header', () => {
    const ttf = fs.readFileSync(regular)
    const e = eot(regular)
    expect(e.readUInt32LE(0)).toBe(e.length)          // EOTSize
    expect(e.readUInt32LE(4)).toBe(ttf.length)        // FontDataSize
    expect(e.readUInt32LE(8)).toBe(0x00020001)        // Version
    expect(e.readUInt16LE(34)).toBe(0x504c)           // MagicNumber
    expect(e.subarray(e.length - ttf.length).equals(ttf)).toBe(true)
    expect(e.toString('utf16le', 86, 86 + e.readUInt16LE(84))).toBe('Poppins')   // FamilyName after Padding1 + size
  })

  it('adds the four styles to the written deck', async () => {
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'emb-')), 'd.pptx')
    await writePptx(t, layoutDeck(t, readSlides('## A slide\n\nSome **bold** and *italic* text.', { baseDir: '.' })), file)
    const zip = await JSZip.loadAsync(fs.readFileSync(file))
    expect(Object.keys(zip.files).filter(n => n.endsWith('.fntdata'))).toHaveLength(4)
    const pres = await zip.file('ppt/presentation.xml')!.async('string')
    expect(pres).toMatch(/<p:notesSz[^>]*\/><p:embeddedFontLst><p:embeddedFont><p:font typeface="Poppins"/)
    expect(pres).toContain('embedTrueTypeFonts="1"')
    expect(await zip.file('[Content_Types].xml')!.async('string')).toContain('Extension="fntdata"')
  })
})

describe('characters Poppins lacks', () => {
  it('measures them in the symbol font, not as empty boxes', () => {
    expect(symbolPieces(t, 'Import → Analyse')).toEqual([{ text: 'Import ', symbol: false }, { text: '→', symbol: true }, { text: ' Analyse', symbol: false }])
    expect(symbolPieces(t, 'Café déjà vu')).toEqual([{ text: 'Café déjà vu', symbol: false }])
    const arrow = textWidth(t, '→', { size: 24, weight: 400 })
    expect(arrow).toBeGreaterThan(10)
    expect(textWidth(t, 'a → b', { size: 24, weight: 400 })).toBeCloseTo(textWidth(t, 'a ', { size: 24, weight: 400 }) + arrow + textWidth(t, ' b', { size: 24, weight: 400 }), 0)
  })

  it('writes them as runs in the symbol font and embeds it once, after Poppins', async () => {
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'emb-')), 'd.pptx')
    await writePptx(t, layoutDeck(t, readSlides('## A slide\n\nImport → **analyse ✓**', { baseDir: '.' })), file)
    const zip = await JSZip.loadAsync(fs.readFileSync(file))
    expect(Object.keys(zip.files).filter(n => n.endsWith('.fntdata'))).toHaveLength(6)
    const pres = await zip.file('ppt/presentation.xml')!.async('string')
    expect(pres.match(/<p:embeddedFontLst>/g)).toHaveLength(1)
    expect(pres).toMatch(/typeface="Poppins"[\s\S]*typeface="Deck Symbols"/)
    const slide = await zip.file('ppt/slides/slide1.xml')!.async('string')
    expect(slide).toMatch(/<a:latin typeface="Deck Symbols"[^>]*\/>[\s\S]*?<a:t>→<\/a:t>/)
  })

  it('leaves the symbol font out of decks that do not need it', async () => {
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'emb-')), 'd.pptx')
    await writePptx(t, layoutDeck(t, readSlides('## A slide\n\nPlain text.', { baseDir: '.' })), file)
    const zip = await JSZip.loadAsync(fs.readFileSync(file))
    expect(await zip.file('ppt/presentation.xml')!.async('string')).not.toContain('Deck Symbols')
  })
})
