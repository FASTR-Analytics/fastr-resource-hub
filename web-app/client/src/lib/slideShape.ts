/**
 * Which slides open in the field editor, and how a slide becomes fields and
 * back (REDESIGN_PLAN.md, "Which slides open in fields").
 *
 * A slide qualifies when, after its front matter and Marp directive comments,
 * it holds only:
 *   - one `#` or `##` title, first;
 *   - up to four paragraphs of plain text (inline bold, italic and links are fine);
 *   - at most one bullet list, one level deep, up to 8 items;
 *   - presenter notes as one HTML comment, last.
 * Anything else (pictures, tables, HTML, subheads, numbered lists, nested or
 * multi-line bullets, quotes, code, several slides) returns null from parse()
 * and opens in the Markdown editor instead.
 *
 * serialize(parse(x)) gives back x, apart from trailing spaces and runs of
 * blank lines; slideShape.test.ts checks this on every library slide.
 */

export interface SlideFields {
  /** Front matter block, kept as written (empty when there is none). */
  frontmatter: string
  /** Marp directive comments (`<!-- _class: … -->`), kept as written. */
  directives: string[]
  title: string
  level: 1 | 2
  /** Paragraphs above the points, separated by a blank line. */
  text: string
  points: string[]
  /** `-` or `*`, as the slide wrote it. */
  marker: '-' | '*'
  /** Paragraphs below the points, separated by a blank line. */
  after: string
  /** Presenter notes, without the comment markers. */
  notes: string
}

export const MAX_PARAGRAPHS = 4
export const MAX_POINTS = 8

const FRONTMATTER_RE = /^---\r?\n[\s\S]*?\r?\n---[ \t]*(\r?\n|$)/
const DIRECTIVE_RE = /^<!--\s*_?(class|paginate|header|footer|backgroundColor|backgroundImage|backgroundPosition|backgroundRepeat|backgroundSize|color|theme|size|style|headingDivider|marp|transition)\s*:[\s\S]*?-->$/
const TITLE_RE = /^(#{1,2})[ \t]+(\S.*?)[ \t]*#*[ \t]*$/
const POINT_RE = /^([-*])[ \t]+(\S.*)$/
/** Lines a paragraph may not start with: other markdown blocks or HTML. */
const NOT_TEXT_START = /^(#|>|\||!\[|<|```|~~~|\d+[.)][ \t]|[-*+][ \t]|[-*_]{3,}[ \t]*$|\$\$|[ \t])/
/** Inline content the fields cannot show: pictures and HTML tags. */
const NOT_TEXT_INLINE = /!\[|<\/?[a-zA-Z][^>]*>/

/** Splits on blank lines; keeps each block's lines as written. */
function blocks(body: string): string[] {
  return body.split(/\n[ \t]*\n/).map(b => b.replace(/^\n+|\s+$/g, '')).filter(b => b.length)
}

export function parse(source: string): SlideFields | null {
  let rest = source.replace(/\r\n/g, '\n')
  let frontmatter = ''
  const fm = rest.match(FRONTMATTER_RE)
  if (fm) { frontmatter = fm[0].replace(/\s+$/, ''); rest = rest.slice(fm[0].length) }

  const parts = blocks(rest)
  const directives: string[] = []
  // Directive comments come first, one per line (several may share a block).
  while (parts.length) {
    const lines = parts[0].split('\n')
    if (!lines.every(l => DIRECTIVE_RE.test(l.trim()))) break
    directives.push(...lines.map(l => l.trim()))
    parts.shift()
  }

  const titleBlock = parts.shift()
  const t = titleBlock?.match(TITLE_RE)
  if (!titleBlock || titleBlock.includes('\n') || !t) return null

  let notes = ''
  const last = parts[parts.length - 1]
  if (last && last.startsWith('<!--')) {
    const m = last.match(/^<!--([\s\S]*?)-->$/)
    if (!m || DIRECTIVE_RE.test(last) || m[1].includes('-->')) return null
    notes = m[1].replace(/^[ \t]*\n?|\n?[ \t]*$/g, '')
    if (!notes.trim()) return null
    parts.pop()
  }

  const before: string[] = []
  const after: string[] = []
  let points: string[] | null = null
  let marker: '-' | '*' = '-'
  for (const b of parts) {
    const lines = b.split('\n')
    if (POINT_RE.test(lines[0])) {
      if (points) return null                       // a second list
      const m0 = lines[0].match(POINT_RE)!
      marker = m0[1] as '-' | '*'
      points = []
      for (const l of lines) {
        const m = l.match(POINT_RE)
        if (!m || m[1] !== marker || NOT_TEXT_INLINE.test(m[2])) return null
        points.push(m[2].replace(/[ \t]+$/, ''))
      }
      if (points.length > MAX_POINTS) return null
      continue
    }
    if (lines.some(l => NOT_TEXT_START.test(l) || NOT_TEXT_INLINE.test(l))) return null
    ;(points ? after : before).push(lines.map(l => l.replace(/[ \t]+$/, '')).join('\n'))
  }
  if (before.length + after.length > MAX_PARAGRAPHS) return null

  return {
    frontmatter, directives,
    title: t[2], level: t[1].length as 1 | 2,
    text: before.join('\n\n'), points: points ?? [], marker, after: after.join('\n\n'),
    notes,
  }
}

/** The fields as Markdown. Empty fields are left out. */
export function serialize(f: SlideFields): string {
  const out: string[] = []
  if (f.frontmatter) out.push(f.frontmatter)
  if (f.directives.length) out.push(f.directives.join('\n'))
  out.push(`${'#'.repeat(f.level)} ${f.title.trim()}`)
  const paras = (s: string) => s.split(/\n[ \t]*\n/).map(p => p.trim()).filter(Boolean)
  out.push(...paras(f.text))
  const points = f.points.map(p => p.trim()).filter(Boolean)
  if (points.length) out.push(points.map(p => `${f.marker} ${p}`).join('\n'))
  out.push(...paras(f.after))
  if (f.notes.trim()) out.push(`<!--\n${f.notes.trim()}\n-->`)
  return out.join('\n\n') + '\n'
}

/** Whether edited fields still fit the shape (limits on paragraphs and points). */
export function fieldsFit(f: SlideFields): boolean {
  const n = (s: string) => s.split(/\n[ \t]*\n/).filter(p => p.trim()).length
  return !!f.title.trim() && n(f.text) + n(f.after) <= MAX_PARAGRAPHS
    && f.points.filter(p => p.trim()).length <= MAX_POINTS
}
