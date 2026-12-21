import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

/**
 * Where the server keeps files it writes: uploaded pictures, imported slides
 * and pages, and built exports.
 *
 * Set STORAGE_DIR to keep them all in one folder (a disk the host keeps
 * between restarts, such as a Docker volume). Without it, files go where they
 * always have: web-app/data, web-app/outputs and <repo>/workshops.
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PROD = process.env.NODE_ENV === 'production'

// web-app in dev (server/services → ../..), web-app/dist in production.
const APP_BASE = path.resolve(__dirname, '../..')
const REPO_ROOT = path.resolve(__dirname, PROD ? '../../../..' : '../../..')

const STORAGE = process.env.STORAGE_DIR ? path.resolve(process.env.STORAGE_DIR) : null

/** Imported pages and slides live under this folder. */
export const DATA_DIR = STORAGE ?? path.join(APP_BASE, 'data')
export const EXTERNAL_DIR = path.join(DATA_DIR, 'external')
export const IMPORTS_DIR = path.join(DATA_DIR, 'imports')
export const PENDING_DIR = path.join(IMPORTS_DIR, '_pending')
/** Built PowerPoint, PDF and Markdown files. */
export const OUTPUT_DIR = STORAGE ? path.join(STORAGE, 'outputs') : path.join(APP_BASE, 'outputs')
/** One folder per deck, each with an assets/ folder of uploaded pictures. */
export const WORKSHOPS_DIR = STORAGE ? path.join(STORAGE, 'workshops') : path.join(REPO_ROOT, 'workshops')

/** A deck's uploaded pictures. The id is reduced to its last path part. */
export function workshopAssetsDir(workshopId: string): string {
  return path.join(WORKSHOPS_DIR, path.basename(workshopId), 'assets')
}

/** Create the folder if needed and return it. */
export function ensureDir(dir: string): string {
  fs.mkdirSync(dir, { recursive: true })
  return dir
}
