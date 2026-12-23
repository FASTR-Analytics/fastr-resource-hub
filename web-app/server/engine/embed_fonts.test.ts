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
