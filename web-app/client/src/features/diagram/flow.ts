import type { Edge, Node } from '@xyflow/react'
import {
  normalizeDiagram, autoSides,
  type Diagram, type DNode, type Fill, type Shape, type Side, type TextSize, type Border,
} from '../../../../server/shared/diagram'

export interface ShapeData extends Record<string, unknown> {
  shape: Shape
  text: string
  fill: Fill
  size: TextSize
  border: Border
}
export interface ArrowData extends Record<string, unknown> {
  label?: string
  dashed?: boolean
  /** Sides chosen by the person; unset means "facing each other". */
  fromSide?: Side
  toSide?: Side
}
export type ShapeNode = Node<ShapeData, 'shape'>
export type ArrowEdge = Edge<ArrowData, 'arrow'>

/** Starting sizes: multiples of 16, so a shape centred on the 8px grid
 *  lines up with the others and arrows between them run straight. */
export const DEFAULT_SIZE: Record<Shape, { w: number; h: number }> = {
  rect: { w: 160, h: 80 },
  rounded: { w: 160, h: 80 },
  diamond: { w: 176, h: 112 },
  ellipse: { w: 160, h: 96 },
  text: { w: 208, h: 48 },
}

export function toFlow(d: Diagram): { nodes: ShapeNode[]; edges: ArrowEdge[] } {
  const nodes: ShapeNode[] = d.nodes.map(n => ({
    id: n.id, type: 'shape', position: { x: n.x, y: n.y }, width: n.w, height: n.h,
    data: { shape: n.shape, text: n.text, fill: n.fill, size: n.size, border: n.border },
  }))
  const byId = new Map(d.nodes.map(n => [n.id, n]))
  const edges: ArrowEdge[] = d.edges.map(e => {
    const [sa, sb] = autoSides(byId.get(e.from)!, byId.get(e.to)!)
    return {
      id: e.id, type: 'arrow', source: e.from, target: e.to,
      sourceHandle: e.fromSide ?? sa, targetHandle: e.toSide ?? sb,
      data: { label: e.label, dashed: e.dashed, fromSide: e.fromSide, toSide: e.toSide },
    }
  })
  return { nodes, edges }
}

export function nodeOf(n: ShapeNode): DNode {
  return {
    id: n.id, shape: n.data.shape, x: Math.round(n.position.x), y: Math.round(n.position.y),
    w: Math.round(n.width ?? n.measured?.width ?? DEFAULT_SIZE[n.data.shape].w),
    h: Math.round(n.height ?? n.measured?.height ?? DEFAULT_SIZE[n.data.shape].h),
    text: n.data.text, fill: n.data.fill, size: n.data.size, border: n.data.border,
  }
}

export function fromFlow(nodes: ShapeNode[], edges: ArrowEdge[]): Diagram {
  return normalizeDiagram({
    version: 1,
    nodes: nodes.map(nodeOf),
    edges: edges.map(e => ({
      id: e.id, from: e.source, to: e.target,
      fromSide: e.data?.fromSide, toSide: e.data?.toSide,
      label: e.data?.label?.trim() || undefined, dashed: e.data?.dashed || undefined,
    })),
  })!
}

let counter = 0
export const newId = (prefix: string) => `${prefix}${Date.now().toString(36)}${(counter++).toString(36)}`

/** Lines a dragged shape lines up with: its left, middle or right against
 *  another shape's left, middle or right (and the same for top, middle,
 *  bottom), when within `near` px. Returns the shift to apply and where to
 *  draw the guide. */
export function alignTo(me: Pick<DNode, 'x' | 'y' | 'w' | 'h'>, others: Pick<DNode, 'x' | 'y' | 'w' | 'h'>[], near = 6):
  { dx: number; dy: number; gx?: number; gy?: number } {
  const best = (mine: number[], theirs: number[]) => {
    let hit: { d: number; at: number } | undefined
    for (const t of theirs) for (const m of mine) {
      const d = t - m
      if (Math.abs(d) <= near && (!hit || Math.abs(d) < Math.abs(hit.d))) hit = { d, at: t }
    }
    return hit
  }
  const x = best([me.x, me.x + me.w / 2, me.x + me.w], others.flatMap(o => [o.x, o.x + o.w / 2, o.x + o.w]))
  const y = best([me.y, me.y + me.h / 2, me.y + me.h], others.flatMap(o => [o.y, o.y + o.h / 2, o.y + o.h]))
  return { dx: x?.d ?? 0, dy: y?.d ?? 0, gx: x?.at, gy: y?.at }
}
