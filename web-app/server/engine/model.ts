/**
 * The slide model: what is on a slide, never where. The layout engine
 * decides where. Nothing in this folder knows about FASTR; the brand comes
 * from a theme file and the content from a reader.
 */
import { z } from 'zod'

export const Run = z.object({
  text: z.string(),
  bold: z.boolean().optional(),
  italic: z.boolean().optional(),
  code: z.boolean().optional(),
  link: z.string().optional(),
  color: z.string().optional(),
})
export type Run = z.infer<typeof Run>

export const ImageKind = z.enum(['screenshot', 'diagram', 'photo', 'icon'])
export type ImageKind = z.infer<typeof ImageKind>

export const Block = z.discriminatedUnion('type', [
  z.object({ type: z.literal('subhead'), runs: z.array(Run) }),
  // `role`: the class of the author's <div> around it (break slides: kind, back).
  z.object({ type: z.literal('paragraph'), runs: z.array(Run), role: z.string().optional() }),
  z.object({ type: z.literal('quote'), paragraphs: z.array(z.array(Run)) }),
  z.object({
    type: z.literal('list'),
    ordered: z.boolean(),
    start: z.number().int().optional(), // first number of a numbered list (default 1)
    // Each item is one paragraph at a nesting depth (0 = top level).
    // `n`: the item's number when it sits in a numbered list nested inside another list.
    items: z.array(z.object({ runs: z.array(Run), depth: z.number().int().min(0), n: z.number().int().optional() })),
  }),
  z.object({
    type: z.literal('table'),
    header: z.array(z.array(Run)),
    rows: z.array(z.array(z.array(Run))),
  }),
  z.object({
    type: z.literal('image'),
    src: z.string(),          // absolute file path
    alt: z.string(),
    kind: ImageKind,
    width: z.number(),        // natural size in px
    height: z.number(),
    wantW: z.number().optional(),  // width the author asked for (![w:200])
  }),
])
export type Block = z.infer<typeof Block>

// Layout the author's markup asked for. A hint, not an order: the engine
// prefers it when it scores about as well as the best layout.
export const LayoutHint = z.enum(['picture-left', 'picture-right', 'columns', 'columns-3', 'stack'])
export type LayoutHint = z.infer<typeof LayoutHint>

// page: an imported page shown whole (a PDF page as a picture), nothing added.
export const SlideKind = z.enum(['content', 'centered', 'cover', 'section', 'break', 'agenda', 'activity', 'page', 'placeholder'])
export type SlideKind = z.infer<typeof SlideKind>

export const Chrome = z.object({
  kicker: z.string().optional(),   // running head, left
  locator: z.string().optional(),  // running head, right
  footer: z.string().optional(),
  page: z.number().optional(),
})
export type Chrome = z.infer<typeof Chrome>

export const Slide = z.object({
  id: z.string(),
  kind: SlideKind,
  title: z.array(Run),
  // Top-level blocks in order; `groups` set when the author split the body
  // into columns (each group stays together).
  blocks: z.array(Block),
  groups: z.array(z.array(Block)).optional(),
  hint: LayoutHint.optional(),
  background: z.string().optional(),
  backgroundFit: z.enum(['cover', 'contain']).optional(), // cover (default) fills and crops; contain shows it whole
  // Pictures the author pinned to a spot on the slide (cover logos), in px.
  pinned: z.array(z.object({ src: z.string(), x: z.number(), y: z.number(), w: z.number(), h: z.number() })).optional(),
  notes: z.string().optional(),
  chrome: Chrome.default({}),
  // Whatever the reader could not turn into blocks, kept for the report.
  dropped: z.array(z.string()).default([]),
})
export type Slide = z.infer<typeof Slide>

export function plainText(runs: Run[]): string {
  return runs.map(r => r.text).join('')
}
