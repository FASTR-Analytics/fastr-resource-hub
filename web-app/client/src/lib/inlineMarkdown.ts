/**
 * Bold and italic for the slide text fields: Markdown `**bold**` and `*italic*`
 * are shown as formatting, and the field's content is written back as Markdown.
 * Anything else (links, code, `<br>`) is shown and kept as plain text.
 */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Markdown text → HTML for a contentEditable field. */
export function inlineToHtml(md: string): string {
  let h = esc(md)
  h = h.replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<strong>$1</strong>')
  h = h.replace(/(^|[^*\w])\*(?=[^\s*])([^*\n]*?[^\s*])\*(?![*\w])/g, '$1<em>$2</em>')
  return h.replace(/\n/g, '<br>')
}

/** Wrap inner text in a marker, keeping spaces at its edges outside it. */
function wrap(inner: string, mark: string): string {
  const m = inner.match(/^(\s*)([\s\S]*?)(\s*)$/)!
  return m[2] ? `${m[1]}${mark}${m[2]}${mark}${m[3]}` : inner
}

/** A contentEditable field's DOM → Markdown text. */
export function htmlToInline(root: Node, multiline: boolean): string {
  const walk = (n: Node, bold: boolean, italic: boolean): string => {
    if (n.nodeType === 3) return (n.textContent || '').replace(/ /g, ' ')
    if (n.nodeType !== 1) return ''
    const el = n as HTMLElement
    const tag = el.tagName
    if (tag === 'BR') return multiline ? '\n' : ' '
    const style = el.getAttribute('style') || ''
    const isBold = tag === 'B' || tag === 'STRONG' || /font-weight:\s*(bold|[6-9]00)/.test(style)
    const isItalic = tag === 'I' || tag === 'EM' || /font-style:\s*italic/.test(style)
    const b = isBold && !bold
    const it = isItalic && !italic
    let inner = Array.from(el.childNodes).map(c => walk(c, bold || isBold, italic || isItalic)).join('')
    if (it) inner = wrap(inner, '*')
    if (b) inner = wrap(inner, '**')
    // The browser puts each new line in its own <div> after Enter.
    if ((tag === 'DIV' || tag === 'P') && el !== root) return (multiline ? '\n' : ' ') + inner
    return inner
  }
  let md = walk(root, false, false)
  if (multiline) md = md.replace(/^\n/, '')
  else md = md.replace(/\n/g, ' ')
  // Two bold pieces side by side become one.
  return md.replace(/\n$/, '').replace(/(\S)\*\*\*\*(\S)/g, '$1$2')
}
