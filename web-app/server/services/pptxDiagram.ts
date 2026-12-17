/**
 * A Deck Builder diagram as native PowerPoint shapes: boxes, diamonds and
 * circles with their text inside (editable in PowerPoint), arrows as line
 * segments with an arrowhead on the last one, and arrow labels as small text
 * boxes. pptxgenjs cannot attach connectors to shapes, so arrows are drawn
 * where the diagram routes them.
 *
 * Text uses the line breaks the slide drawing uses (shared fitText), so a
 * word is never split, and diamonds and circles do not re-wrap at all.
 */
import type PptxGenJS from 'pptxgenjs'
import {
  CANVAS, FILLS, INK, LINE, edgeRoute, fitText, routeMiddle, textColor, textWidth, type Diagram, type DNode,
} from '../shared/diagram.js'

export interface DiagramBox { x: number; y: number; w: number; h: number }

const hex = (c: string) => c.replace('#', '').toUpperCase()

/** Draws `d` scaled into `box` (inches), keeping its proportions, top-left aligned. */
export function addDiagram(pptx: PptxGenJS, slide: PptxGenJS.Slide, d: Diagram, box: DiagramBox, fontFace: string): void {
  const k = Math.min(box.w / CANVAS.w, box.h / CANVAS.h) // inches per diagram px
  const X = (v: number) => box.x + v * k
  const Y = (v: number) => box.y + v * k
  const PT = (px: number) => Math.round(px * k * 72 * 10) / 10 // diagram px to points

  // Arrows first, so shapes sit on top of their ends (as in the slide drawing).
  for (const e of d.edges) {
    const pts = edgeRoute(d, e)
    if (!pts || pts.length < 2) continue
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i]
      const last = i === pts.length - 1
      slide.addShape(pptx.ShapeType.line, {
        x: X(Math.min(a.x, b.x)), y: Y(Math.min(a.y, b.y)),
        w: Math.abs(b.x - a.x) * k, h: Math.abs(b.y - a.y) * k,
        flipH: b.x < a.x, flipV: b.y < a.y,
        line: {
          color: hex(LINE), width: PT(2),
          ...(e.dashed ? { dashType: 'dash' as const } : {}),
          ...(last ? { endArrowType: 'triangle' as const } : {}),
        },
        objectName: `diagram arrow ${e.id}`,
      } as any)
    }
    if (e.label) {
      const m = routeMiddle(pts)
      const w = textWidth(e.label, 14) + 12
      slide.addText(e.label, {
        x: X(m.x - w / 2), y: Y(m.y - 11), w: w * k, h: 22 * k,
        margin: 0, fontFace, fontSize: PT(14), color: hex(INK), align: 'center', valign: 'middle',
        fill: { color: 'FFFFFF' }, objectName: `diagram label ${e.id}`,
      } as any)
    }
  }

  for (const n of d.nodes) addNode(pptx, slide, n, { X, Y, PT, k, fontFace })
}

function addNode(pptx: PptxGenJS, slide: PptxGenJS.Slide, n: DNode,
  s: { X: (v: number) => number; Y: (v: number) => number; PT: (px: number) => number; k: number; fontFace: string }): void {
  const { px, lines } = n.text.trim() ? fitText(n) : { px: 18, lines: [] as string[] }
  const isText = n.shape === 'text'
  const shape = {
    rect: pptx.ShapeType.rect, rounded: pptx.ShapeType.roundRect, diamond: pptx.ShapeType.diamond,
    ellipse: pptx.ShapeType.ellipse, text: pptx.ShapeType.rect,
  }[n.shape]
  const borderPx = isText || n.border === 'none' ? 0 : n.border === 'thick' ? 3 : 1.25
  // Diamonds and circles keep the slide's line breaks exactly; boxes may
  // re-wrap if someone edits the text in PowerPoint.
  const noWrap = n.shape === 'diamond' || n.shape === 'ellipse'
  const runs = lines.map((l, i) => ({ text: l, options: { breakLine: i < lines.length - 1 } }))
  slide.addText(runs.length ? runs : '', {
    shape,
    x: s.X(n.x), y: s.Y(n.y), w: n.w * s.k, h: n.h * s.k,
    ...(n.shape === 'rounded' ? { rectRadius: 10 * s.k } : {}),
    fill: isText ? { type: 'none' } : { color: hex(FILLS[n.fill]) },
    line: borderPx ? { color: '00413C', width: s.PT(borderPx) } : { type: 'none' },
    fontFace: s.fontFace, fontSize: s.PT(px), color: hex(isText ? INK : textColor(n.fill)),
    align: 'center', valign: 'middle', lineSpacingMultiple: 1.0,
    margin: noWrap ? 0 : s.PT(10), wrap: !noWrap,
    objectName: `diagram ${n.shape} ${n.id}`,
  } as any)
}
