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
