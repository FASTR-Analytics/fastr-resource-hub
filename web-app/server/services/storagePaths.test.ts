import path from 'path'
import { afterEach, describe, expect, it, vi } from 'vitest'

const load = async (dir?: string) => {
  vi.resetModules()
  if (dir === undefined) delete process.env.STORAGE_DIR
  else process.env.STORAGE_DIR = dir
  return import('./storagePaths.js')
}

afterEach(() => { delete process.env.STORAGE_DIR })

describe('storagePaths', () => {
  it('keeps today\'s folders when STORAGE_DIR is not set', async () => {
    const s = await load()
    const webApp = path.resolve(__dirname, '../..')
    expect(s.EXTERNAL_DIR).toBe(path.join(webApp, 'data', 'external'))
    expect(s.PENDING_DIR).toBe(path.join(webApp, 'data', 'imports', '_pending'))
    expect(s.OUTPUT_DIR).toBe(path.join(webApp, 'outputs'))
    expect(s.workshopAssetsDir('2026-senegal')).toBe(path.join(webApp, '..', 'workshops', '2026-senegal', 'assets'))
  })

  it('puts everything under STORAGE_DIR when set', async () => {
    const s = await load('/data')
    expect(s.EXTERNAL_DIR).toBe('/data/external')
    expect(s.IMPORTS_DIR).toBe('/data/imports')
    expect(s.OUTPUT_DIR).toBe('/data/outputs')
    expect(s.workshopAssetsDir('2026-senegal')).toBe('/data/workshops/2026-senegal/assets')
  })

  it('finds a deck picture kept in the repository when it is not in STORAGE_DIR', async () => {
    const s = await load('/nonexistent-storage')
    expect(s.workshopAssetDirs('2026-mauritanie')).toHaveLength(2)
    const found = s.findWorkshopAsset('2026-mauritanie', 'what_is_fastr.png')
    expect(found).toBe(path.resolve(__dirname, '../../../workshops/2026-mauritanie/assets/what_is_fastr.png'))
    expect(s.findWorkshopAsset('2026-mauritanie', 'missing.png')).toBeNull()
  })

  it('never leaves the folder for an odd deck id', async () => {
    const s = await load('/data')
    expect(s.workshopAssetsDir('../../etc')).toBe('/data/workshops/etc/assets')
  })
})
