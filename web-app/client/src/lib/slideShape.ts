/**
 * How a slide becomes fields and back (REDESIGN_PLAN.md, "Which slides open
 * in fields").
 *
 * A slide is read as a list of blocks, in the order they appear:
 *   - the title (`#` or `##`, one line), which every slide needs;
 *   - paragraphs of plain text (inline bold, italic and links are fine);
 *   - subheads (`###`, `####`);
 *   - bullet or numbered lists, one level deep, one line per item;
 *   - everything else (pictures, tables, HTML layouts, quotes, nested lists,
 *     code, mid-slide comments, text with {{PLACEHOLDERS}}) as a fixed block,
 *     kept exactly as written and shown but not edited.
 * Presenter notes, as one HTML comment at the end, have their own field.
 * A file holding several slides returns null and opens in the Markdown editor.
 *
 * serialize(parse(x)) gives back x, apart from trailing spaces and runs of
 * blank lines; slideShape.test.ts checks this on every library slide.
 */

export type FixedKind = 'picture' | 'table' | 'layout' | 'auto' | 'other'

export type Block =
  | { kind: 'title'; level: 1 | 2; text: string }
  | { kind: 'text'; text: string }
  | { kind: 'heading'; level: 3 | 4; text: string }
  /** `glued`: written straight under the paragraph before it, no blank line. */
  | { kind: 'points'; marker: '-' | '*' | '.' | ')'; start: number; items: string[]; glued: boolean }
  | { kind: 'fixed'; what: FixedKind; md: string; glued: boolean }

export interface SlideFields {
  /** Front matter block, kept as written (empty when there is none). */
  frontmatter: string
  /** The front matter runs straight into the next line, no blank line. */
  frontmatterGlued?: boolean
  /** Marp directive comments (`<!-- _class: … -->`) at the top, kept as written. */
  directives: string[]
  /** The directives run straight into the next line, no blank line. */
  directivesGlued?: boolean
  /** The file ends with a `---` line after the slide. */
  endRule?: boolean
  blocks: Block[]
  /** Presenter notes, without the comment markers. */
  notes: string
}

export const MAX_POINTS = 8

const FRONTMATTER_RE = /^---\r?\n[\s\S]*?\r?\n---[ \t]*(\r?\n|$)/
const DIRECTIVE_RE = /^<!--\s*_?(class|paginate|header|footer|backgroundColor|backgroundImage|backgroundPosition|backgroundRepeat|backgroundSize|color|theme|size|style|headingDivider|marp|transition)\s*:[\s\S]*?-->$/
const TITLE_RE = /^(#{1,2})[ \t]+(\S.*?)[ \t]*#*[ \t]*$/
const HEADING_RE = /^(#{3,4})[ \t]+(\S.*?)[ \t]*#*[ \t]*$/
const BULLET_RE = /^([-*])[ \t]+(\S.*)$/
const NUMBER_RE = /^(\d{1,2})([.)])[ \t]+(\S.*)$/
/** Lines a paragraph may not start with: other markdown blocks or HTML. */
const NOT_TEXT_START = /^(#|>|\||!\[|<|```|~~~|\d+[.)][ \t]|[-*+][ \t]|[-*_]{3,}[ \t]*$|\$\$|[ \t])/
/** Inline content the fields cannot show: pictures and HTML tags. */
const NOT_TEXT_INLINE = /!\[|<\/?[a-zA-Z][^>]*>/
const PLACEHOLDER_RE = /\{\{[A-Z_]+\}\}/
const SLIDE_BREAK_RE = /^---[ \t]*$/m

const trimEnd = (l: string) => l.replace(/[ \t]+$/, '')

/** Splits on blank lines; keeps each block's lines as written. */
function rawBlocks(body: string): string[] {
  return body.split(/\n[ \t]*\n/).map(b => b.replace(/^\n+|\s+$/g, '')).filter(b => b.length)
}

const isTextLine = (l: string) => !NOT_TEXT_START.test(l) && !NOT_TEXT_INLINE.test(l)

/** The lines as one list, or null when they are not a plain one-level list. */
function readList(lines: string[], glued: boolean): Block | null {
  const b = lines[0].match(BULLET_RE)
  if (b) {
    const items: string[] = []
    for (const l of lines) {
      const m = l.match(BULLET_RE)
      if (!m || m[1] !== b[1] || NOT_TEXT_INLINE.test(m[2])) return null
      items.push(trimEnd(m[2]))
    }
    return { kind: 'points', marker: b[1] as '-' | '*', start: 1, items, glued }
  }
  const n = lines[0].match(NUMBER_RE)
  if (n) {
    const start = Number(n[1])
    const items: string[] = []
    for (const [i, l] of lines.entries()) {
      const m = l.match(NUMBER_RE)
      if (!m || m[2] !== n[2] || Number(m[1]) !== start + i || NOT_TEXT_INLINE.test(m[3])) return null
      items.push(trimEnd(m[3]))
    }
    return { kind: 'points', marker: n[2] as '.' | ')', start, items, glued }
  }
  return null
}

function fixedKind(md: string): FixedKind {
  if (PLACEHOLDER_RE.test(md)) return 'auto'
  if (/!\[/.test(md)) return 'picture'
  if (/^\|/m.test(md)) return 'table'
  if (/<\/?[a-zA-Z]/.test(md)) return 'layout'
  return 'other'
}

const fixed = (md: string, glued = false): Block => ({ kind: 'fixed', what: fixedKind(md), md, glued })

/** One block of the slide body as one or two editable blocks, or fixed. */
function readBlock(raw: string): Block[] {
  const lines = raw.split('\n').map(trimEnd)
  if (PLACEHOLDER_RE.test(raw)) return [fixed(raw)]
  if (lines.length === 1) {
    const t = lines[0].match(TITLE_RE)
    if (t) return [{ kind: 'title', level: t[1].length as 1 | 2, text: t[2] }]
    const h = lines[0].match(HEADING_RE)
    if (h) return [{ kind: 'heading', level: h[1].length as 3 | 4, text: h[2] }]
  }
  if (lines.every(isTextLine)) return [{ kind: 'text', text: lines.join('\n') }]
  const list = readList(lines, false)
  if (list) return [list]
  // A paragraph with its list written straight under it.
  const cut = lines.findIndex(l => !isTextLine(l))
  if (cut > 0) {
    const tail = readList(lines.slice(cut), true)
    if (tail) return [{ kind: 'text', text: lines.slice(0, cut).join('\n') }, tail]
  }
  return [fixed(raw)]
}

export function parse(source: string): SlideFields | null {
  let rest = source.replace(/\r\n/g, '\n')
  let frontmatter = ''
  const fm = rest.match(FRONTMATTER_RE)
  let frontmatterGlued = false
  if (fm) {
    frontmatter = fm[0].replace(/\s+$/, ''); rest = rest.slice(fm[0].length)
    frontmatterGlued = /^[ \t]*\S/.test(rest)
  }
  const end = rest.match(/\n[ \t]*---[ \t]*\s*$/)
  if (end) rest = rest.slice(0, end.index)
  if (SLIDE_BREAK_RE.test(rest)) return null

  const parts = rawBlocks(rest)
  const directives: string[] = []
  // Directive comments come first, one per line (several may share a block).
  let directivesGlued = false
  while (parts.length) {
    const lines = parts[0].split('\n')
    const n = lines.findIndex(l => !DIRECTIVE_RE.test(l.trim()))
    if (n === -1) { directives.push(...lines.map(l => l.trim())); parts.shift(); continue }
    // Directives written straight above the title, in the same block.
    if (n > 0) { directives.push(...lines.slice(0, n).map(l => l.trim())); parts[0] = lines.slice(n).join('\n'); directivesGlued = true }
    break
  }

  let notes = ''
  const last = parts[parts.length - 1]
  if (last && last.startsWith('<!--')) {
    const m = last.match(/^<!--([\s\S]*?)-->$/)
    if (m && !DIRECTIVE_RE.test(last) && !m[1].includes('-->') && m[1].trim()) {
      notes = m[1].replace(/^[ \t]*\n?|\n?[ \t]*$/g, '')
      parts.pop()
    }
  }

  const blocks = parts.flatMap(readBlock)
  // The first `#`/`##` line is the title; a later one stays an editable subhead-like title.
  if (!blocks.some(b => b.kind === 'title')) return null
  return { frontmatter, ...(frontmatterGlued ? { frontmatterGlued } : {}), directives, ...(directivesGlued ? { directivesGlued } : {}), ...(end ? { endRule: true } : {}), blocks, notes }
}

function blockMarkdown(b: Block): string {
  switch (b.kind) {
    case 'title': return `${'#'.repeat(b.level)} ${b.text.trim()}`
    case 'heading': return `${'#'.repeat(b.level)} ${b.text.trim()}`
    case 'text': return b.text.split('\n').map(l => l.trim()).filter(Boolean).join('\n')
    case 'fixed': return b.md
    case 'points': {
      const items = b.items.map(p => p.trim()).filter(Boolean)
      return items.map((p, i) => (b.marker === '-' || b.marker === '*' ? `${b.marker} ${p}` : `${b.start + i}${b.marker} ${p}`)).join('\n')
    }
  }
}

/** The fields as Markdown. Empty text, points and lists are left out. */
export function serialize(f: SlideFields): string {
  const out: string[] = []
  let body = ''
  for (const b of f.blocks) {
    const md = blockMarkdown(b)
    if (!md) continue
    const glued = (b.kind === 'points' || b.kind === 'fixed') && b.glued && body
    body = body ? body + (glued ? '\n' : '\n\n') + md : md
  }
  if (f.directives.length) {
    const d = f.directives.join('\n')
    if (f.directivesGlued && body) body = d + '\n' + body
    else out.push(d)
  }
  if (body) out.push(body)
  if (f.notes.trim()) out.push(`<!--\n${f.notes.trim()}\n-->`)
  if (f.endRule) out.push('---')
  const main = out.join('\n\n')
  if (!f.frontmatter) return main + '\n'
  return f.frontmatter + (f.frontmatterGlued ? '\n' : '\n\n') + main + '\n'
}

/** The slide's title, for naming a one-slide session after it. */
export function titleOf(f: SlideFields): string {
  const t = f.blocks.find(b => b.kind === 'title')
  return t && t.kind === 'title' ? t.text.trim() : ''
}

/** Whether edited fields can be saved: the title must not be empty. */
export function fieldsFit(f: SlideFields): boolean {
  return !!titleOf(f)
}
