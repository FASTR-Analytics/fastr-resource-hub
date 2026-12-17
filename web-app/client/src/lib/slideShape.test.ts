import { describe, expect, it } from 'vitest'
import fs from 'fs'
import path from 'path'
import { fieldsFit, parse, serialize } from './slideShape'

const REPO = path.resolve(__dirname, '../../../..')

/** Same text apart from trailing spaces, line endings and runs of blank lines. */
const norm = (s: string) => s.replace(/\r\n/g, '\n').split('\n').map(l => l.replace(/[ \t]+$/, '')).join('\n')
  .replace(/\n{3,}/g, '\n\n').trim()

function libraryFiles(): string[] {
  const out: string[] = []
  for (const root of ['core_content', 'core_content_fr']) {
    const dir = path.join(REPO, root)
    for (const mod of fs.readdirSync(dir)) {
      const md = path.join(dir, mod)
      if (!fs.statSync(md).isDirectory()) continue
      for (const f of fs.readdirSync(md)) if (f.endsWith('.md')) out.push(path.join(md, f))
    }
  }
  return out
}

describe('slideShape', () => {
  it('reads a simple slide into fields', () => {
    const f = parse('<!-- _class: compact -->\n\n## Why it matters\n\nOne line of **text**.\n\n- First\n- Second\n\n<!--\nSay this.\n-->\n')
    expect(f).toMatchObject({ title: 'Why it matters', level: 2, text: 'One line of **text**.', points: ['First', 'Second'], notes: 'Say this.', directives: ['<!-- _class: compact -->'] })
  })

  it('keeps text below the points apart from text above', () => {
    const f = parse('# T\n\nAbove.\n\n- a\n\nBelow.')!
    expect(f.text).toBe('Above.')
    expect(f.after).toBe('Below.')
  })

  it.each([
    ['a picture', '## T\n\n![x](a.png)'],
    ['a table', '## T\n\n| a | b |\n|---|---|'],
    ['HTML', '## T\n\n<div class="columns">x</div>'],
    ['a subhead', '## T\n\n### Sub\n\ntext'],
    ['a numbered list', '## T\n\n1. one\n2. two'],
    ['nested points', '## T\n\n- a\n  - b'],
    ['two lists', '## T\n\n- a\n\ntext\n\n- b'],
    ['nine points', '## T\n\n' + Array.from({ length: 9 }, (_, i) => `- ${i}`).join('\n')],
    ['five paragraphs', '## T\n\n' + 'p\n\n'.repeat(5)],
    ['no title', 'Just text.'],
    ['two slides', '## A\n\ntext\n\n---\n\n## B'],
    ['a quote', '## T\n\n> said'],
  ])('sends a slide with %s to the Markdown editor', (_, src) => {
    expect(parse(src)).toBeNull()
  })

  it('checks edited fields against the limits', () => {
    const f = parse('## T\n\n- a')!
    expect(fieldsFit(f)).toBe(true)
    expect(fieldsFit({ ...f, title: ' ' })).toBe(false)
    expect(fieldsFit({ ...f, points: Array(9).fill('x') })).toBe(false)
  })

  it('gives back every qualifying library slide unchanged', () => {
    const files = libraryFiles()
    let qualifying = 0
    const changed: string[] = []
    for (const file of files) {
      const src = fs.readFileSync(file, 'utf-8')
      const f = parse(src)
      if (!f) continue
      qualifying++
      if (norm(serialize(f)) !== norm(src)) changed.push(path.relative(REPO, file))
      expect(parse(serialize(f))).toEqual(f)
    }
    expect(changed).toEqual([])
    expect(files.length).toBeGreaterThan(500)
    expect(qualifying).toBeGreaterThan(20)
  })
})
