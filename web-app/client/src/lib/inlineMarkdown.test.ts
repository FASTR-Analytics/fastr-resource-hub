import { describe, expect, it } from 'vitest'
import { inlineToHtml } from './inlineMarkdown'

describe('inlineToHtml', () => {
  it('shows bold and italic as formatting', () => {
    expect(inlineToHtml('**Challenge:** data may be *incomplete*')).toBe('<strong>Challenge:</strong> data may be <em>incomplete</em>')
  })
  it('nests italic inside bold', () => {
    expect(inlineToHtml('**a *b* c**')).toBe('<strong>a <em>b</em> c</strong>')
  })
  it('keeps HTML, lone stars and new lines as text', () => {
    expect(inlineToHtml('a <br> b * c\nd')).toBe('a &lt;br&gt; b * c<br>d')
    expect(inlineToHtml('2*3*4')).toBe('2*3*4')
  })
})
