import { describe, expect, it } from 'vitest'
import { diagramFromAi, layoutOf } from './aiDiagram'

describe('diagramFromAi', () => {
  it('fills a layout with the texts given', () => {
    const d = diagramFromAi({ layout: 'steps', items: ['Import', { text: 'Check' }, { title: 'Publish' }] }, 'en')
    expect(d.nodes.map(n => n.text)).toEqual(['Import', 'Check', 'Publish'])
    expect(d.edges).toHaveLength(2)
  })
  it('reads the old template names', () => {
    expect(layoutOf({ template: 'stepper' })).toBe('steps')
    expect(layoutOf({ template: 'hub' })).toBe('hub')
    expect(layoutOf({ layout: 'pie' })).toBeNull()
    expect(() => diagramFromAi({ layout: 'pie' }, 'en')).toThrow(/Unknown layout/)
  })
  it('puts the centre of a hub in the middle', () => {
    const d = diagramFromAi({ layout: 'hub', center: 'Data use', items: ['A', 'B', 'C'] }, 'fr')
    expect(d.nodes.find(n => n.id === 'c')?.text).toBe('Data use')
    expect(d.nodes).toHaveLength(4)
  })
  it('keeps only the point boxes each side of a comparison needs', () => {
    const d = diagramFromAi({ layout: 'comparison', left: { title: 'Before', points: ['a', 'b', 'c'] }, right: { title: 'After', points: ['x'] } }, 'en')
    expect(d.nodes.map(n => n.text)).toEqual(['Before', 'a', 'b', 'c', 'After', 'x'])
  })
  it('takes timeline dates from the items', () => {
    const d = diagramFromAi({ layout: 'timeline', items: [{ text: 'Training', date: 'May' }, { text: 'Review', date: 'June' }] }, 'en')
    expect(d.nodes.filter(n => n.id.startsWith('d')).map(n => n.text)).toEqual(['May', 'June'])
  })
})
