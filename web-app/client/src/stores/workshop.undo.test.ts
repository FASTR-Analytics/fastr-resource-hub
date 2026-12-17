import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('../../lib/api', () => {
  class ApiError extends Error { status: number; constructor(m: string, s: number) { super(m); this.status = s } }
  return {
    ApiError,
    default: {
      updateWorkshop: vi.fn(async () => ({ updatedAt: new Date().toISOString() })),
      getWorkshopWithMeta: vi.fn(async () => ({
        config: { workshop: { name: 'D', country: '', location: '', facilitators: '' }, schedule: { days: 1, day1: [{ _id: 'end', session: 'End of Day 1', type: 'day_end' }] }, content: { modules: [], custom_slides: [] } },
        updatedAt: new Date().toISOString(),
      })),
      listWorkshops: vi.fn(async () => []),
    },
  }
})

import { useWorkshopStore } from './workshop'

const titles = () => (useWorkshopStore.getState().currentConfig!.schedule.day1 as any[]).map(s => s.session)

describe('deck undo', () => {
  beforeEach(async () => {
    await useWorkshopStore.getState().selectWorkshop('d')
  })

  it('undoes the last change and keeps earlier ones', () => {
    const s = useWorkshopStore.getState()
    s.addSession(1, { session: 'A' })
    s.addSession(1, { session: 'B' })
    expect(titles()).toEqual(['A', 'B', 'End of Day 1'])
    useWorkshopStore.getState().undo()
    expect(titles()).toEqual(['A', 'End of Day 1'])
    useWorkshopStore.getState().undo()
    expect(titles()).toEqual(['End of Day 1'])
    expect(useWorkshopStore.getState().canUndo()).toBe(false)
  })

  it('is cleared when a deck is opened', async () => {
    useWorkshopStore.getState().addSession(1, { session: 'A' })
    await useWorkshopStore.getState().selectWorkshop('d')
    expect(useWorkshopStore.getState().canUndo()).toBe(false)
  })

  it('keeps at most 20 steps', () => {
    for (let i = 0; i < 25; i++) useWorkshopStore.getState().addSession(1, { session: `S${i}` })
    expect(useWorkshopStore.getState().undoStack).toHaveLength(20)
  })

  it('is off after a save conflict', () => {
    useWorkshopStore.getState().addSession(1, { session: 'A' })
    useWorkshopStore.setState({ saveStatus: 'conflict' })
    expect(useWorkshopStore.getState().canUndo()).toBe(false)
  })
})
