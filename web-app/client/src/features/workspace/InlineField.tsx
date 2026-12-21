import { useEffect, useRef } from 'react'
import { htmlToInline, inlineToHtml } from '../../lib/inlineMarkdown'

/** A text field that shows **bold** and *italic* as formatting.
 *  Ctrl/Cmd+B and Ctrl/Cmd+I toggle them; pasted text comes in plain. */
export function InlineField({ id, value, onChange, multiline, disabled, className, ariaLabel, labelledBy }: {
  id?: string; value: string; onChange: (md: string) => void; multiline?: boolean; disabled?: boolean
  className?: string; ariaLabel?: string; labelledBy?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const last = useRef<string | null>(null)

  // Only rewrite the field when the value changed from outside (not while typing).
  useEffect(() => {
    if (ref.current && value !== last.current) {
      ref.current.innerHTML = inlineToHtml(value)
      last.current = value
    }
  }, [value])

  const emit = () => {
    if (!ref.current) return
    const md = htmlToInline(ref.current, !!multiline)
    if (md === last.current) return
    last.current = md
    onChange(md)
  }

  return (
    <div
      ref={ref}
      id={id}
      role="textbox"
      aria-multiline={multiline || undefined}
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
      aria-disabled={disabled || undefined}
      contentEditable={!disabled}
      suppressContentEditableWarning
      className={`${className ?? ''} whitespace-pre-wrap break-words [&_strong]:font-semibold [&_b]:font-semibold ${disabled ? 'bg-slate-100 text-slate-500' : ''}`}
      onInput={emit}
      onKeyDown={e => {
        const mod = e.metaKey || e.ctrlKey
        if (mod && (e.key === 'b' || e.key === 'i')) {
          e.preventDefault()
          document.execCommand(e.key === 'b' ? 'bold' : 'italic')
          emit()
        } else if (e.key === 'Enter' && !multiline) {
          e.preventDefault()
        } else if (e.key === 'Enter' && multiline && !e.shiftKey) {
          e.preventDefault()
          document.execCommand('insertLineBreak')
          emit()
        }
      }}
      onPaste={e => {
        e.preventDefault()
        const text = e.clipboardData.getData('text/plain')
        document.execCommand('insertText', false, multiline ? text : text.replace(/\s*\n\s*/g, ' '))
      }}
    />
  )
}
