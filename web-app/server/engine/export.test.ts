import path from 'path'
import { afterEach, describe, expect, it } from 'vitest'
import { engineOn, previewSlides, previewUrl, servable } from './export.js'
import { repoRoot } from './theme.js'

describe('engine switch', () => {
  const env = process.env.SLIDE_ENGINE
  afterEach(() => { process.env.SLIDE_ENGINE = env })
  it('is off by default, on with the env, and the query wins', () => {
    delete process.env.SLIDE_ENGINE
    expect(engineOn(undefined)).toBe(false)
    expect(engineOn('v2')).toBe(true)
    process.env.SLIDE_ENGINE = 'v2'
    expect(engineOn(undefined)).toBe(true)
    expect(engineOn('v1')).toBe(false)
    expect(engineOn(['v2'])).toBe(true) // not a string: falls back to the env
  })
})

describe('preview', () => {
  const res = path.join(repoRoot(), 'resources')
  it('serves library pictures from /resources and others through the file route', () => {
    expect(previewUrl(path.join(res, 'backgrounds', 'a b.png'), '/f')).toBe('/resources/backgrounds/a%20b.png')
    expect(previewUrl('/data/x.png', '/f')).toBe('/f?p=%2Fdata%2Fx.png')
  })
  it('only serves pictures inside the given folders', () => {
    const bg = path.join(res, 'backgrounds', 'section_slide_2026.png')
    expect(servable(bg, [res])).toBe(true)
    expect(servable(path.join(res, '..', 'web-app', 'package.json'), [res])).toBe(false)
    expect(servable(path.join(res, 'backgrounds', '..', '..', 'web-app', 'data', 'workshops.db'), [path.join(repoRoot(), 'web-app', 'data')])).toBe(false)
  })
  it('wraps each slide for the app frame and keeps the title and source', () => {
    const { slides, sources } = previewSlides('# One\n\nText\n\n---\n\n# Two\n\nMore', '/f')
    expect(sources).toBe(2)
    expect(slides.map(s => [s.title, s.source])).toEqual([['One', 0], ['Two', 1]])
    expect(slides[0].body).toMatch(/^<svg data-marpit-svg viewBox="0 0 1280 720">/)
    expect(slides[0].body).toContain('<h1 hidden>One</h1>')
  })
})
