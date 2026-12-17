import { describe, it, expect } from 'vitest'
import { buildOutline, slideTitle, formatMinutes, type WorkspaceSlide } from './outline'

const slide = (day: number, idx: number, n: number, body = '<h1>T</h1>'): WorkspaceSlide => ({
  id: `d${day}s${idx}-${n}`, sessionId: `s${idx}`, dayNumber: day, sessionIndex: idx, slideIndex: n,
  sessionName: '', sessionType: 'module', moduleId: null, editable: true, body,
})

describe('buildOutline', () => {
  const config = {
    schedule: {
      days: 2,
      day_start_times: { 1: '08:30' },
      day1: [
        { _id: 'a', session: 'Opening', type: 'day_title', duration: 0 },
        { _id: 'b', session: 'Data quality', module: 'm4', duration: 90 },
        { _id: 'c', session: 'Tea', type: 'break', duration: 15 },
      ],
      day2: [{ session: 'Recap', type: 'day_recap', duration: 10 }],
    },
  }
  const out = buildOutline(config, [slide(1, 0, 0), slide(1, 1, 0), slide(1, 1, 1), slide(2, 0, 0)])

  it('gives each session its clock time from the day start', () => {
    expect(out[0].sessions.map(s => s.start)).toEqual(['08:30', '08:30', '10:00'])
    expect(out[1].start).toBe('09:00')
  })

  it('attaches slides to their session, sessions without slides stay listed', () => {
    expect(out[0].sessions.map(s => s.slides.length)).toEqual([1, 2, 0])
    expect(out[1].sessions[0].id).toBe('day2-session0')
    expect(out[1].sessions[0].slides).toHaveLength(1)
  })
})

describe('slideTitle', () => {
  it('reads the first heading as text', () => {
    expect(slideTitle('<svg><section><h2>Taux d&#39;<strong>exhaustivité</strong> &amp; plus</h2><h1>x</h1></section></svg>')).toBe("Taux d'exhaustivité & plus")
    expect(slideTitle('<p>none</p>')).toBe('')
  })
})

describe('formatMinutes', () => {
  it('formats minutes and hours', () => {
    expect([0, 45, 60, 90, 125].map(formatMinutes)).toEqual(['', '45 min', '1 h', '1 h 30', '2 h 05'])
  })
})
