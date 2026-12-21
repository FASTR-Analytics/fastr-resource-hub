import { describe, expect, it } from 'vitest'
import fs from 'fs'
import path from 'path'
import { fieldsFit, parse, serialize, titleOf } from './slideShape'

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
  it('reads a simple slide into blocks', () => {
    const f = parse('<!-- _class: compact -->\n\n## Why it matters\n\nOne line of **text**.\n\n- First\n- Second\n\n<!--\nSay this.\n-->\n')!
    expect(f.directives).toEqual(['<!-- _class: compact -->'])
    expect(f.blocks).toEqual([
      { kind: 'title', level: 2, text: 'Why it matters' },
      { kind: 'text', text: 'One line of **text**.' },
      { kind: 'points', marker: '-', start: 1, items: ['First', 'Second'], glued: false },
    ])
    expect(f.notes).toBe('Say this.')
    expect(titleOf(f)).toBe('Why it matters')
  })

  it('splits a list written straight under its paragraph', () => {
    const f = parse('## T\n\n**Challenge:** limits:\n- a\n- b')!
    expect(f.blocks.slice(1)).toEqual([
      { kind: 'text', text: '**Challenge:** limits:' },
      { kind: 'points', marker: '-', start: 1, items: ['a', 'b'], glued: true },
    ])
    expect(serialize(f)).toBe('## T\n\n**Challenge:** limits:\n- a\n- b\n')
  })

  it('reads numbered lists and subheads', () => {
    const f = parse('## T\n\n### Steps\n\n1. one\n2. two')!
    expect(f.blocks.slice(1)).toEqual([
      { kind: 'heading', level: 3, text: 'Steps' },
      { kind: 'points', marker: '.', start: 1, items: ['one', 'two'], glued: false },
    ])
  })

  it.each([
    ['a picture', '![x](a.png)', 'picture'],
    ['a table', '| a | b |\n|---|---|', 'table'],
    ['HTML', '<div class="columns">x</div>', 'layout'],
    ['a placeholder', '{{OBJECTIVES}}', 'auto'],
    ['a quote', '> said', 'other'],
    ['nested points', '- a\n  - b', 'other'],
  ])('keeps %s as a fixed block', (_, body, what) => {
    const f = parse(`## T\n\n${body}\n\nAfter.`)!
    expect(f.blocks[1]).toEqual({ kind: 'fixed', what, md: body, glued: false })
    expect(f.blocks[2]).toEqual({ kind: 'text', text: 'After.' })
    expect(serialize(f)).toBe(`## T\n\n${body}\n\nAfter.\n`)
  })

  it.each([
    ['no title', 'Just text.'],
    ['two slides', '## A\n\ntext\n\n---\n\n## B'],
  ])('sends a slide with %s to the Markdown editor', (_, src) => {
    expect(parse(src)).toBeNull()
  })

  it('keeps front matter and a directive written above the title', () => {
    const src = '---\nmarp: true\n---\n<!-- _class: output -->\n## T\n\nText.\n'
    expect(serialize(parse(src)!)).toBe(src)
  })

  it('needs a title to save', () => {
    const f = parse('## T\n\n- a')!
    expect(fieldsFit(f)).toBe(true)
    expect(fieldsFit({ ...f, blocks: f.blocks.map(b => (b.kind === 'title' ? { ...b, text: ' ' } : b)) })).toBe(false)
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
    expect(qualifying).toBeGreaterThan(450)
  })
})
