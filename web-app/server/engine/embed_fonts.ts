/**
 * Puts the deck's font inside the .pptx, so the slides look the same on a
 * computer that does not have it installed (Poppins is under the SIL Open
 * Font License, which allows embedding).
 *
 * PowerPoint keeps embedded fonts as parts `ppt/fonts/fontN.fntdata`, each an
 * Embedded OpenType (EOT) wrapper around the TrueType file, listed in
 * `p:embeddedFontLst` of presentation.xml with up to four styles of one
 * typeface. pptxgenjs cannot do this, so it is added to the written file.
 * The EOT here is version 0x00020001, uncompressed and not XOR-encoded.
 */
import fs from 'fs'
import type JSZip from 'jszip'
import * as fontkit from 'fontkit'

export interface FontFiles { regular: string; bold?: string; italic?: string; boldItalic?: string }

const utf16 = (s: string) => Buffer.from(s, 'utf16le')

/** Offset of a table in a TrueType file. */
function table(ttf: Buffer, tag: string): number {
  const n = ttf.readUInt16BE(4)
  for (let i = 0; i < n; i++) {
    const rec = 12 + i * 16
    if (ttf.toString('latin1', rec, rec + 4) === tag) return ttf.readUInt32BE(rec + 8)
  }
  throw new Error(`font has no ${tag} table`)
}

/** An EOT (version 2.1) wrapper around one TrueType file. */
export function eot(ttfPath: string): Buffer {
  const ttf = fs.readFileSync(ttfPath)
  const os2 = table(ttf, 'OS/2'), head = table(ttf, 'head')
  const rec = (fontkit.create(ttf) as any).name.records
  const name = (k: string) => utf16(String(rec[k]?.en ?? Object.values(rec[k] ?? {})[0] ?? ''))
  const names = [name('fontFamily'), name('fontSubfamily'), name('version'), name('fullName')]

  const fixed = Buffer.alloc(82)
  let o = 8                                          // EOTSize, FontDataSize: set last
  fixed.writeUInt32LE(0x00020001, o); o += 4         // Version
  fixed.writeUInt32LE(0, o); o += 4                  // Flags: no compression, no XOR
  ttf.copy(fixed, o, os2 + 32, os2 + 42); o += 10    // PANOSE
  fixed.writeUInt8(1, o); o += 1                     // Charset: DEFAULT_CHARSET
  fixed.writeUInt8(ttf.readUInt16BE(os2 + 62) & 1, o); o += 1        // Italic (fsSelection bit 0)
  fixed.writeUInt32LE(ttf.readUInt16BE(os2 + 4), o); o += 4          // usWeightClass
  fixed.writeUInt16LE(ttf.readUInt16BE(os2 + 8), o); o += 2          // fsType
  fixed.writeUInt16LE(0x504c, o); o += 2             // MagicNumber
  for (let i = 0; i < 4; i++) { fixed.writeUInt32LE(ttf.readUInt32BE(os2 + 42 + 4 * i), o); o += 4 }  // ulUnicodeRange1-4
  const v = ttf.readUInt16BE(os2)
  for (let i = 0; i < 2; i++) { fixed.writeUInt32LE(v >= 1 ? ttf.readUInt32BE(os2 + 78 + 4 * i) : 0, o); o += 4 }  // ulCodePageRange1-2
  fixed.writeUInt32LE(ttf.readUInt32BE(head + 8), o); o += 4         // checkSumAdjustment
  // Reserved1-4 stay 0.

  const parts: Buffer[] = [fixed]
  for (const n of names) {
    const sz = Buffer.alloc(4)
    sz.writeUInt16LE(n.length, 2)                    // Padding 0, then size in bytes
    parts.push(sz, n)
  }
  parts.push(Buffer.alloc(4), ttf)                   // Padding5 + RootStringSize 0, font data
  const out = Buffer.concat(parts)
  out.writeUInt32LE(out.length, 0)
  out.writeUInt32LE(ttf.length, 4)
  return out
}

const FONT_REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/font'

/** Adds the styles of `typeface` to an open .pptx zip; call once per typeface. */
export async function embedFonts(zip: JSZip, typeface: string, files: FontFiles): Promise<void> {
  const relsName = 'ppt/_rels/presentation.xml.rels'
  let rels = await zip.file(relsName)!.async('string')
  let pres = await zip.file('ppt/presentation.xml')!.async('string')
  let types = await zip.file('[Content_Types].xml')!.async('string')

  const used = [...rels.matchAll(/Id="rId(\d+)"/g)].map(m => +m[1])
  let rid = Math.max(0, ...used) + 1
  // A second call (another typeface) continues the numbering and the list.
  let n = 1 + Object.keys(zip.files).filter(k => /^ppt\/fonts\/font\d+\.fntdata$/.test(k)).length
  const slots: string[] = []
  for (const [slot, file] of [['regular', files.regular], ['bold', files.bold], ['italic', files.italic], ['boldItalic', files.boldItalic]] as const) {
    if (!file) continue
    const part = `fonts/font${n++}.fntdata`
    zip.file(`ppt/${part}`, eot(file))
    rels = rels.replace('</Relationships>', `<Relationship Id="rId${rid}" Type="${FONT_REL}" Target="${part}"/></Relationships>`)
    slots.push(`<p:${slot} r:id="rId${rid++}"/>`)
  }
  const font = `<p:embeddedFont><p:font typeface="${typeface}" pitchFamily="2" charset="0"/>${slots.join('')}</p:embeddedFont>`
  if (pres.includes('</p:embeddedFontLst>')) pres = pres.replace('</p:embeddedFontLst>', `${font}</p:embeddedFontLst>`)
  // Schema order: … sldSz, notesSz, smartTags?, embeddedFontLst, …
  else pres = pres.replace(/(<p:notesSz\b[^>]*\/>(?:<p:smartTags\b[^>]*\/>)?)/, `$1<p:embeddedFontLst>${font}</p:embeddedFontLst>`)
  if (!pres.includes('embedTrueTypeFonts=')) pres = pres.replace(/<p:presentation\b/, '<p:presentation embedTrueTypeFonts="1"')
  if (!types.includes('Extension="fntdata"')) types = types.replace('<Types ', '<Types ').replace(/(<Types\b[^>]*>)/, '$1<Default Extension="fntdata" ContentType="application/x-fontdata"/>')

  zip.file(relsName, rels)
  zip.file('ppt/presentation.xml', pres)
  zip.file('[Content_Types].xml', types)
}
