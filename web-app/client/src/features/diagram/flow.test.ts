import { describe, it, expect } from 'vitest'
import { toFlow, fromFlow } from './flow'
import { FLOW } from '../../../../server/shared/diagramSamples'

describe('flow conversion', () => {
  it('round-trips a diagram through the editor', () => {
    const { nodes, edges } = toFlow(FLOW)
    expect(fromFlow(nodes, edges)).toEqual(FLOW)
  })
  it('gives arrows without set sides a handle facing the other shape', () => {
    const { edges } = toFlow(FLOW)
    expect(edges[0]).toMatchObject({ sourceHandle: 'right', targetHandle: 'left' })
    expect(edges[0].data?.fromSide).toBeUndefined()
  })
})

import { alignTo } from './flow'
describe('alignTo', () => {
  const other = { x: 100, y: 100, w: 160, h: 80 }
  it('lines up middles that are close', () => {
    expect(alignTo({ x: 400, y: 94, w: 176, h: 96 }, [other])).toEqual({ dx: 0, dy: -2, gx: undefined, gy: 140 })
  })
  it('lines up left edges', () => {
    expect(alignTo({ x: 97, y: 300, w: 160, h: 80 }, [other])).toMatchObject({ dx: 3, gx: 100 })
  })
  it('leaves shapes that are not close', () => {
    expect(alignTo({ x: 500, y: 300, w: 160, h: 80 }, [other])).toEqual({ dx: 0, dy: 0, gx: undefined, gy: undefined })
  })
})
