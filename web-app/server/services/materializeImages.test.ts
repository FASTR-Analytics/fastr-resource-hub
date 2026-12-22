import { describe, it, expect } from 'vitest'
import path from 'path'
import fs from 'fs'
import { materializeExternalImages } from './deckBuilder'

describe('materializeExternalImages: shared resources', () => {
  it('makes ../../resources links absolute, so the PDF finds them from any outputs folder', () => {
    const md = [
      '![bg](../../resources/backgrounds/section_slide.png)',
      '![w:1100](../../resources/diagrams_pt/cov_21_couverture_def.svg)',
      '<img src="../../resources/icons/thought.svg">',
      "background: url('../../resources/backgrounds/section_slide.png')",
      '![x](https://example.org/a.png)',
    ].join('\n')
    const out = materializeExternalImages(md).markdown
    expect(out).not.toContain('../../resources/')
    expect(out).toContain('https://example.org/a.png')
    const links = [...out.matchAll(/(?:\]\(|src="|url\(')([^)"']+)/g)].map(m => decodeURI(m[1])).filter(u => u.startsWith('/'))
    expect(links).toHaveLength(4)
    for (const l of links) {
      expect(path.isAbsolute(l)).toBe(true)
      expect(fs.existsSync(l.split(' ')[0])).toBe(true)
    }
  })
})
