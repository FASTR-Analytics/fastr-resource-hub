import { ArrowDown, ArrowUp, Image, LayoutTemplate, Plus, Table, X } from 'lucide-react'
import { MAX_POINTS, type Block, type FixedKind, type SlideFields } from '../../lib/slideShape'
import { InlineField } from './InlineField'

const LABEL = 'block text-caption font-semibold text-slate-800 mb-1.5'
const INPUT = 'w-full bg-white border border-[#C9BFB4] rounded-md px-3 text-body-sm text-slate-900 focus:outline-none focus:border-fastr-secondary focus:ring-2 focus:ring-fastr-secondary/30 disabled:bg-slate-100 disabled:text-slate-500'
const ICON_BTN = 'inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-700 hover:bg-slate-100 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary'

export interface FieldLabels {
  title: string; text: string; subhead: string; points: string; addPoint: string; notes: string
  moveUp: string; moveDown: string; removePoint: string; point: string
  picture: string; table: string; layout: string; other: string; deckDetails: string
}

/** What a {{PLACEHOLDER}} shows, when Deck details fills it in. */
export type PlaceholderLabel = (key: string) => string | null

const rows = (s: string) => Math.min(8, Math.max(2, s.split('\n').length + 1))

/** A part of the slide the fields do not edit: shown in place, kept as written. */
function FixedBlock({ block, labels, placeholderLabel, onOpenDetails }: {
  block: Extract<Block, { kind: 'fixed' }>; labels: FieldLabels; placeholderLabel: PlaceholderLabel; onOpenDetails?: () => void
}) {
  const icon: Record<FixedKind, typeof Image | null> = { picture: Image, table: Table, layout: LayoutTemplate, auto: null, other: null }
  const Icon = icon[block.what]
  // Bare layout tags (a <div> opening or closing around text) show nothing.
  if (block.what === 'layout' && !block.md.replace(/<\/?[a-zA-Z][^>]*>/g, '').trim()) return null
  let text: string
  let details = false
  if (block.what === 'auto') {
    const keys = [...block.md.matchAll(/\{\{([A-Z_]+)\}\}/g)].map(m => m[1])
    const named = keys.map(placeholderLabel).filter((x): x is string => !!x)
    details = named.length > 0 && !!onOpenDetails
    text = named.length ? named.join(', ') : block.md.replace(/\{\{[A-Z_]+\}\}/g, '…').replace(/^#+\s*/gm, '')
  } else if (block.what === 'picture') {
    const m = block.md.match(/!\[([^\]]*)\]\(([^)\s]+)/)
    const alt = m?.[1]?.trim() || ''
    const name = alt && !/^(bg\b|w:|h:)/.test(alt) ? alt : ''
    text = name ? `${labels.picture}: ${name}` : labels.picture
  } else {
    text = labels[block.what]
  }
  return (
    <div className="flex items-center gap-3 min-h-[40px] px-3 py-1.5 bg-fastr-light-warm border border-fastr-rule text-body-sm text-slate-700">
      {Icon && <Icon className="w-4 h-4 flex-shrink-0 text-slate-500" aria-hidden />}
      <span className="flex-1 min-w-0 truncate">{text}</span>
      {details && (
        <button type="button" className="btn-secondary !min-h-[32px] !py-1" onClick={onOpenDetails}>{labels.deckDetails}</button>
      )}
    </div>
  )
}

/** The slide as fields, in its own order: title, text, subheads and lists
 *  can be edited; pictures, tables and layouts are shown and kept. */
export function SlideFieldsEditor({ fields, onChange, labels, disabled, placeholderLabel, onOpenDetails, maxPoints }: {
  fields: SlideFields; onChange: (f: SlideFields) => void; labels: FieldLabels; disabled?: boolean
  placeholderLabel: PlaceholderLabel; onOpenDetails?: () => void
  /** Most points each list may hold: its length when opened, at least MAX_POINTS. */
  maxPoints: number[]
}) {
  const setBlock = (i: number, b: Block) => onChange({ ...fields, blocks: fields.blocks.map((x, k) => (k === i ? b : x)) })
  const firstTitle = fields.blocks.findIndex(b => b.kind === 'title')
  let listNo = -1

  return (
    <div className="grid gap-4">
      {fields.blocks.map((b, i) => {
        const id = `sf-${i}`
        if (b.kind === 'fixed') return <FixedBlock key={i} block={b} labels={labels} placeholderLabel={placeholderLabel} onOpenDetails={onOpenDetails} />
        if (b.kind === 'title' || b.kind === 'heading') {
          const label = b.kind === 'title' && i === firstTitle ? labels.title : labels.subhead
          return (
            <div key={i}>
              <label htmlFor={id} className={LABEL}>{label}</label>
              <input id={id} className={`${INPUT} min-h-[40px] ${b.kind === 'title' ? 'font-semibold' : ''}`} value={b.text} disabled={disabled}
                onChange={e => setBlock(i, { ...b, text: e.target.value })} />
            </div>
          )
        }
        if (b.kind === 'text') {
          return (
            <div key={i}>
              <span id={`${id}-l`} className={LABEL}>{labels.text}</span>
              <InlineField id={id} labelledBy={`${id}-l`} multiline className={`${INPUT} py-2 leading-relaxed min-h-[64px]`} value={b.text} disabled={disabled}
                onChange={text => setBlock(i, { ...b, text })} />
            </div>
          )
        }
        listNo++
        const max = Math.max(MAX_POINTS, maxPoints[listNo] ?? 0)
        const numbered = b.marker === '.' || b.marker === ')'
        const setItem = (k: number, v: string) => setBlock(i, { ...b, items: b.items.map((p, j) => (j === k ? v : p)) })
        const move = (k: number, d: number) => {
          const items = [...b.items]
          ;[items[k], items[k + d]] = [items[k + d], items[k]]
          setBlock(i, { ...b, items })
        }
        return (
          <fieldset key={i} className="m-0 p-0 border-0 min-w-0">
            <legend className={LABEL}>{labels.points}</legend>
            <ol className="m-0 p-0 list-none grid gap-2">
              {b.items.map((p, k) => (
                <li key={k} className="flex items-center gap-1">
                  <span aria-hidden className="w-5 text-fastr-primary tabular-nums text-body-sm">{numbered ? `${b.start + k}.` : '•'}</span>
                  <InlineField ariaLabel={`${labels.point} ${k + 1}`} className={`${INPUT} min-h-[36px] py-1.5 flex-1 min-w-0`} value={p} disabled={disabled}
                    onChange={v => setItem(k, v)} />
                  <button type="button" className={ICON_BTN} aria-label={`${labels.moveUp}: ${k + 1}`} disabled={disabled || k === 0}
                    onClick={() => move(k, -1)}><ArrowUp className="w-4 h-4" aria-hidden /></button>
                  <button type="button" className={ICON_BTN} aria-label={`${labels.moveDown}: ${k + 1}`} disabled={disabled || k === b.items.length - 1}
                    onClick={() => move(k, 1)}><ArrowDown className="w-4 h-4" aria-hidden /></button>
                  <button type="button" className={ICON_BTN} aria-label={`${labels.removePoint}: ${k + 1}`} disabled={disabled || b.items.length === 1}
                    onClick={() => setBlock(i, { ...b, items: b.items.filter((_, j) => j !== k) })}><X className="w-4 h-4" aria-hidden /></button>
                </li>
              ))}
            </ol>
            <button type="button" className="btn-secondary mt-2" disabled={disabled || b.items.length >= max}
              onClick={() => setBlock(i, { ...b, items: [...b.items, ''] })}>
              <Plus className="w-4 h-4" aria-hidden />{labels.addPoint}
            </button>
          </fieldset>
        )
      })}
      <div>
        <label htmlFor="sf-notes" className={LABEL}>{labels.notes}</label>
        <textarea id="sf-notes" className={`${INPUT} py-2 leading-relaxed`} rows={rows(fields.notes)} value={fields.notes}
          disabled={disabled} onChange={e => onChange({ ...fields, notes: e.target.value })} />
      </div>
    </div>
  )
}
