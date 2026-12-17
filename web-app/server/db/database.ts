import { createClient, Client } from '@libsql/client'
import path from 'path'
import { fileURLToPath } from 'url'
import yaml from 'js-yaml'
import fs from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// ─────────────────────────────────────────────────────────────────────────────
// Database Client Setup
// ─────────────────────────────────────────────────────────────────────────────

let db: Client

// Check if Turso is configured (production) or use local SQLite (dev)
if (process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN) {
  // Use Turso cloud database
  db = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN,
  })
  console.log('Database: Connected to Turso cloud')
} else {
  // Use local SQLite file for development
  const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, '../../data/workshops.db')
  const dataDir = path.dirname(DB_PATH)
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true })
  }
  db = createClient({
    url: `file:${DB_PATH}`,
  })
  console.log('Database: Using local SQLite at', DB_PATH)
}

// ─────────────────────────────────────────────────────────────────────────────
// Initialize Database Schema
// ─────────────────────────────────────────────────────────────────────────────

export async function initializeDatabase() {
  // Create tables
  await db.execute(`
    CREATE TABLE IF NOT EXISTS workshops (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      country TEXT NOT NULL,
      location TEXT,
      date TEXT,
      facilitators TEXT,
      venue TEXT,
      contact_email TEXT,
      website TEXT,
      objectives TEXT,
      config TEXT NOT NULL,
      locked INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  await db.execute(`
    CREATE TABLE IF NOT EXISTS custom_slides (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      workshop_id TEXT NOT NULL,
      filename TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (workshop_id) REFERENCES workshops(id) ON DELETE CASCADE,
      UNIQUE(workshop_id, filename)
    )
  `)

  await db.execute(`
    CREATE TABLE IF NOT EXISTS imported_modules (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      source_filename TEXT,
      slide_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  await db.execute(`
    CREATE TABLE IF NOT EXISTS imported_slides (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      module_id TEXT NOT NULL,
      slide_order INTEGER NOT NULL,
      original_text TEXT,
      markdown TEXT NOT NULL,
      title TEXT,
      FOREIGN KEY (module_id) REFERENCES imported_modules(id) ON DELETE CASCADE
    )
  `)

  await db.execute(`
    CREATE TABLE IF NOT EXISTS external_decks (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      source_filename TEXT,
      page_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  await db.execute(`
    CREATE TABLE IF NOT EXISTS external_pages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      deck_id TEXT NOT NULL,
      page_number INTEGER NOT NULL,
      image_filename TEXT NOT NULL,
      width INTEGER,
      height INTEGER,
      FOREIGN KEY (deck_id) REFERENCES external_decks(id) ON DELETE CASCADE
    )
  `)

  // Create indexes (ignore if exist)
  try {
    await db.execute('CREATE INDEX idx_workshops_country ON workshops(country)')
  } catch (e) {
    // Index already exists
  }
  try {
    await db.execute('CREATE INDEX idx_custom_slides_workshop ON custom_slides(workshop_id)')
  } catch (e) {
    // Index already exists
  }
  try {
    await db.execute('CREATE INDEX idx_imported_slides_module ON imported_slides(module_id)')
  } catch (e) {
    // Index already exists
  }
  try {
    await db.execute('CREATE INDEX idx_external_pages_deck ON external_pages(deck_id)')
  } catch (e) {
    // Index already exists
  }

  // Column additions for existing DBs (SQLite has no ADD COLUMN IF NOT EXISTS;
  // the ALTER throws on an already-migrated DB, which we ignore — same idempotent
  // pattern as the indexes above). Tracks the library source a fork came from so
  // stale forks (library changed since the edit) can be detected.
  try {
    await db.execute('ALTER TABLE custom_slides ADD COLUMN source_ref TEXT')
  } catch (e) {
    // Column already exists
  }
  try {
    await db.execute('ALTER TABLE custom_slides ADD COLUMN source_hash TEXT')
  } catch (e) {
    // Column already exists
  }

  console.log('Database schema initialized')

  // Auto-import workshops from file system
  await autoImportWorkshops()
}

export default db

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface WorkshopRow {
  id: string
  name: string
  country: string
  location: string | null
  date: string | null
  facilitators: string | null
  venue: string | null
  contact_email: string | null
  website: string | null
  objectives: string | null
  config: string // JSON string
  locked: number // 0 or 1
  created_at: string
  updated_at: string
}

export interface WorkshopConfig {
  workshop: {
    name: string
    country: string
    location: string
    date: string
    facilitators: string
    venue?: string
    contact_email?: string
    website?: string
    objectives?: string
    theme?: 'classic' | 'clean' | 'bold'
    deckType?: 'workshop' | 'webinar'
    event_name?: string
    time?: string
    duration?: number
  }
  schedule: {
    days: number
    day_titles?: Record<number, string>
    day_start_times?: Record<number, string>
    [key: string]: any
  }
  content: {
    modules: number[]
    custom_slides: string[]
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Workshop Operations (Async)
// ─────────────────────────────────────────────────────────────────────────────

// Get all workshops (summary)
export async function getAllWorkshops() {
  const result = await db.execute(`
    SELECT id, name, country, location, date,
           json_extract(config, '$.schedule.days') as days,
           json_extract(config, '$.workshop.deckType') as deckType,
           json_extract(config, '$.workshop.language') as language,
           json_extract(config, '$.workshop.countryCode') as countryCode,
           updated_at,
           locked
    FROM workshops
    ORDER BY updated_at DESC
  `)
  return result.rows.map((row: any) => ({
    id: row.id,
    name: row.name,
    country: row.country,
    location: row.location,
    date: row.date,
    days: row.days,
    deckType: row.deckType || 'workshop',
    language: row.language || null,
    countryCode: row.countryCode || null,
    updatedAt: row.updated_at == null ? null : String(row.updated_at),
    locked: row.locked === 1
  }))
}

// Get single workshop
export async function getWorkshop(id: string): Promise<WorkshopConfig | null> {
  const result = await db.execute({
    sql: 'SELECT config FROM workshops WHERE id = ?',
    args: [id]
  })
  if (result.rows.length === 0) return null
  return JSON.parse(result.rows[0].config as string)
}

export interface WorkshopMeta {
  /** Raw stored value (SQLite UTC text timestamp) — pass back to updateWorkshop for compare-and-set. */
  updatedAtRaw: string | null
  locked: boolean
}

// Version metadata for a workshop (used for optimistic concurrency on PUT)
export async function getWorkshopMeta(id: string): Promise<WorkshopMeta | null> {
  const result = await db.execute({
    sql: 'SELECT updated_at, locked FROM workshops WHERE id = ?',
    args: [id]
  })
  if (result.rows.length === 0) return null
  const row = result.rows[0] as any
  return {
    updatedAtRaw: row.updated_at == null ? null : String(row.updated_at),
    locked: row.locked === 1,
  }
}

// Create workshop
export async function createWorkshop(id: string, config: WorkshopConfig) {
  await db.execute({
    sql: `
      INSERT INTO workshops (id, name, country, location, date, facilitators, venue, contact_email, website, objectives, config)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    args: [
      id,
      config.workshop.name,
      config.workshop.country,
      config.workshop.location,
      config.workshop.date,
      config.workshop.facilitators,
      config.workshop.venue || null,
      config.workshop.contact_email || null,
      config.workshop.website || null,
      config.workshop.objectives || null,
      JSON.stringify(config)
    ]
  })
}

// Update workshop.
//
// updated_at is written with millisecond precision (strftime %f) so two saves
// inside the same second still get distinct versions. When `ifUpdatedAtRaw` is
// given, the write is a compare-and-set: it only lands if the row's updated_at
// still equals that raw value (as returned by getWorkshopMeta). Returns whether
// the row was written plus the row's current raw updated_at either way.
export async function updateWorkshop(
  id: string,
  config: WorkshopConfig,
  ifUpdatedAtRaw?: string | null
): Promise<{ updated: boolean; updatedAtRaw: string | null }> {
  const guard = ifUpdatedAtRaw != null ? ' AND updated_at = ?' : ''
  const result = await db.execute({
    sql: `
      UPDATE workshops
      SET name = ?, country = ?, location = ?, date = ?, facilitators = ?,
          venue = ?, contact_email = ?, website = ?, objectives = ?,
          config = ?, updated_at = strftime('%Y-%m-%d %H:%M:%f', 'now')
      WHERE id = ?${guard}
    `,
    args: [
      config.workshop.name,
      config.workshop.country,
      config.workshop.location,
      config.workshop.date,
      config.workshop.facilitators,
      config.workshop.venue || null,
      config.workshop.contact_email || null,
      config.workshop.website || null,
      config.workshop.objectives || null,
      JSON.stringify(config),
      id,
      ...(ifUpdatedAtRaw != null ? [ifUpdatedAtRaw] : [])
    ]
  })
  const meta = await getWorkshopMeta(id)
  return { updated: result.rowsAffected > 0, updatedAtRaw: meta?.updatedAtRaw ?? null }
}

export async function isWorkshopLocked(id: string): Promise<boolean> {
  const result = await db.execute({ sql: 'SELECT locked FROM workshops WHERE id = ?', args: [id] })
  return result.rows.length > 0 && result.rows[0].locked === 1
}

// Delete workshop (only if not locked)
export async function deleteWorkshop(id: string): Promise<boolean> {
  // Check if locked
  const result = await db.execute({
    sql: 'SELECT locked FROM workshops WHERE id = ?',
    args: [id]
  })
  if (result.rows.length > 0 && result.rows[0].locked === 1) {
    return false // Cannot delete locked workshop
  }
  await db.execute({
    sql: 'DELETE FROM workshops WHERE id = ?',
    args: [id]
  })
  return true
}

// Lock/unlock workshop
export async function setWorkshopLocked(id: string, locked: boolean) {
  await db.execute({
    sql: 'UPDATE workshops SET locked = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    args: [locked ? 1 : 0, id]
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// Custom Slides Operations
// ─────────────────────────────────────────────────────────────────────────────

export async function getCustomSlides(workshopId: string) {
  const result = await db.execute({
    sql: 'SELECT filename, content, source_ref, source_hash FROM custom_slides WHERE workshop_id = ?',
    args: [workshopId]
  })
  return result.rows.map((row: any) => ({
    filename: row.filename,
    content: row.content,
    source_ref: row.source_ref ?? null,
    source_hash: row.source_hash ?? null,
  }))
}

// source_ref/source_hash capture which library slide a fork came from and a
// hash of that source at fork time. Passing undefined leaves them untouched on
// update (so a plain content re-save doesn't wipe the provenance).
export async function saveCustomSlide(
  workshopId: string,
  filename: string,
  content: string,
  sourceRef?: string | null,
  sourceHash?: string | null,
) {
  await db.execute({
    sql: `
      INSERT INTO custom_slides (workshop_id, filename, content, source_ref, source_hash)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(workshop_id, filename) DO UPDATE SET
        content = excluded.content,
        source_ref = COALESCE(excluded.source_ref, custom_slides.source_ref),
        source_hash = COALESCE(excluded.source_hash, custom_slides.source_hash),
        updated_at = CURRENT_TIMESTAMP
    `,
    args: [workshopId, filename, content, sourceRef ?? null, sourceHash ?? null]
  })
}

export async function deleteCustomSlide(workshopId: string, filename: string) {
  await db.execute({
    sql: 'DELETE FROM custom_slides WHERE workshop_id = ? AND filename = ?',
    args: [workshopId, filename]
  })
}

// Clone a workshop: duplicate the source row (with its custom_slides) under a
// new id. Top-level workshop fields (name, country, location, date) can be
// overridden — useful when forking a blueprint for a new country. New clones
// are unlocked, even if the source was locked.
export async function cloneWorkshop(
  srcId: string,
  newId: string,
  overrides?: { name?: string; country?: string; location?: string; date?: string }
): Promise<WorkshopConfig | null> {
  const src = await getWorkshop(srcId)
  if (!src) return null

  const cloned: WorkshopConfig = JSON.parse(JSON.stringify(src))
  if (overrides?.name) cloned.workshop.name = overrides.name
  if (overrides?.country) cloned.workshop.country = overrides.country
  if (overrides?.location) cloned.workshop.location = overrides.location
  if (overrides?.date) cloned.workshop.date = overrides.date

  await createWorkshop(newId, cloned)

  // Copy any per-workshop custom slides so the clone is self-contained.
  const customSlides = await getCustomSlides(srcId)
  for (const slide of customSlides) {
    await saveCustomSlide(newId, slide.filename, slide.content)
  }

  return cloned
}

// ─────────────────────────────────────────────────────────────────────────────
// Imported Modules Operations
// ─────────────────────────────────────────────────────────────────────────────

export interface ImportedModuleRow {
  id: string
  name: string
  source_filename: string | null
  slide_count: number
  created_at: string
  updated_at: string
}

export interface ImportedSlideRow {
  id: number
  module_id: string
  slide_order: number
  original_text: string | null
  markdown: string
  title: string | null
}

export async function getAllImportedModules(): Promise<ImportedModuleRow[]> {
  const result = await db.execute('SELECT * FROM imported_modules ORDER BY created_at DESC')
  return result.rows as unknown as ImportedModuleRow[]
}

export async function getImportedModule(id: string): Promise<ImportedModuleRow | null> {
  const result = await db.execute({
    sql: 'SELECT * FROM imported_modules WHERE id = ?',
    args: [id]
  })
  if (result.rows.length === 0) return null
  return result.rows[0] as unknown as ImportedModuleRow
}

export async function createImportedModule(id: string, name: string, sourceFilename: string | null, slideCount: number) {
  await db.execute({
    sql: 'INSERT INTO imported_modules (id, name, source_filename, slide_count) VALUES (?, ?, ?, ?)',
    args: [id, name, sourceFilename, slideCount]
  })
}

export async function deleteImportedModule(id: string) {
  // Delete slides first (cascade may not work in all SQLite modes)
  await db.execute({ sql: 'DELETE FROM imported_slides WHERE module_id = ?', args: [id] })
  await db.execute({ sql: 'DELETE FROM imported_modules WHERE id = ?', args: [id] })
}

export async function getImportedSlides(moduleId: string): Promise<ImportedSlideRow[]> {
  const result = await db.execute({
    sql: 'SELECT * FROM imported_slides WHERE module_id = ? ORDER BY slide_order',
    args: [moduleId]
  })
  return result.rows as unknown as ImportedSlideRow[]
}

export async function saveImportedSlides(moduleId: string, slides: Array<{ order: number; originalText: string | null; markdown: string; title: string | null }>) {
  // Clear existing slides for this module
  await db.execute({ sql: 'DELETE FROM imported_slides WHERE module_id = ?', args: [moduleId] })
  // Insert new slides
  for (const slide of slides) {
    await db.execute({
      sql: 'INSERT INTO imported_slides (module_id, slide_order, original_text, markdown, title) VALUES (?, ?, ?, ?, ?)',
      args: [moduleId, slide.order, slide.originalText, slide.markdown, slide.title]
    })
  }
}

export async function updateImportedSlide(id: number, markdown: string) {
  await db.execute({
    sql: 'UPDATE imported_slides SET markdown = ? WHERE id = ?',
    args: [markdown, id]
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// External Decks Operations
// ─────────────────────────────────────────────────────────────────────────────

export interface ExternalDeckRow {
  id: string
  name: string
  source_filename: string | null
  page_count: number
  created_at: string
}

export interface ExternalPageRow {
  id: number
  deck_id: string
  page_number: number
  image_filename: string
  width: number | null
  height: number | null
}

export async function createExternalDeck(
  id: string,
  name: string,
  sourceFilename: string | null,
  pages: Array<{ pageNumber: number; width: number; height: number; imageFilename: string }>
) {
  await db.execute({
    sql: 'INSERT INTO external_decks (id, name, source_filename, page_count) VALUES (?, ?, ?, ?)',
    args: [id, name, sourceFilename, pages.length]
  })
  for (const page of pages) {
    await db.execute({
      sql: 'INSERT INTO external_pages (deck_id, page_number, image_filename, width, height) VALUES (?, ?, ?, ?, ?)',
      args: [id, page.pageNumber, page.imageFilename, page.width || null, page.height || null]
    })
  }
}

export async function getAllExternalDecks(): Promise<ExternalDeckRow[]> {
  const result = await db.execute('SELECT * FROM external_decks ORDER BY created_at DESC')
  return result.rows as unknown as ExternalDeckRow[]
}

export async function getExternalDeck(id: string): Promise<ExternalDeckRow | null> {
  const result = await db.execute({
    sql: 'SELECT * FROM external_decks WHERE id = ?',
    args: [id]
  })
  if (result.rows.length === 0) return null
  return result.rows[0] as unknown as ExternalDeckRow
}

export async function getExternalPages(deckId: string): Promise<ExternalPageRow[]> {
  const result = await db.execute({
    sql: 'SELECT * FROM external_pages WHERE deck_id = ? ORDER BY page_number',
    args: [deckId]
  })
  return result.rows as unknown as ExternalPageRow[]
}

export async function deleteExternalDeck(id: string) {
  await db.execute({ sql: 'DELETE FROM external_pages WHERE deck_id = ?', args: [id] })
  await db.execute({ sql: 'DELETE FROM external_decks WHERE id = ?', args: [id] })
}

// ─────────────────────────────────────────────────────────────────────────────
// Auto-import workshops from file system on startup
// ─────────────────────────────────────────────────────────────────────────────

async function autoImportWorkshops() {
  const REPO_ROOT = process.env.NODE_ENV === 'production'
    ? path.resolve(__dirname, '../../../..')
    : path.resolve(__dirname, '../../..')
  const WORKSHOPS_PATH = path.join(REPO_ROOT, 'workshops')

  if (!fs.existsSync(WORKSHOPS_PATH)) {
    return
  }

  const folders = fs.readdirSync(WORKSHOPS_PATH)
  let imported = 0
  let skipped = 0

  for (const folder of folders) {
    const workshopPath = path.join(WORKSHOPS_PATH, folder)
    const yamlPath = path.join(workshopPath, 'workshop.yaml')

    // Skip non-directories and folders without workshop.yaml
    try {
      if (!fs.statSync(workshopPath).isDirectory()) continue
    } catch {
      continue
    }
    if (!fs.existsSync(yamlPath)) continue

    // Check if already exists
    const existing = await getWorkshop(folder)
    if (existing) {
      skipped++
      continue
    }

    // Read and parse YAML
    try {
      const yamlContent = fs.readFileSync(yamlPath, 'utf-8')
      const config = yaml.load(yamlContent) as WorkshopConfig
      await createWorkshop(folder, config)
      imported++
    } catch (err: any) {
      console.error(`  Error importing ${folder}:`, err.message)
    }
  }

}
