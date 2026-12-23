import { spawn } from 'child_process'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import puppeteer from 'puppeteer'
import { THEMES } from './themeTokens.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Different path depth in dev vs prod due to TypeScript compilation
const REPO_ROOT = process.env.NODE_ENV === 'production'
  ? path.resolve(__dirname, '../../../..')
  : path.resolve(__dirname, '../../..')

// All deck theme CSS files — Marp CLI gets the full set via --theme-set and
// the deck's frontmatter picks which registered theme applies.
const ALL_THEME_FILES = [...new Set(Object.values(THEMES).map(t => t.cssFile))]

/**
 * Marp only looks for an installed Chrome/Edge/Firefox unless CHROME_PATH is
 * set. Hosts without a system browser (Render's Node runtime) have only the
 * Chrome that Puppeteer downloads, so point Marp at that one.
 */
export function browserEnv(): Record<string, string> {
  if (process.env.CHROME_PATH) return {}
  try {
    const chrome = puppeteer.executablePath()
    if (chrome && fs.existsSync(chrome)) return { CHROME_PATH: chrome }
  } catch {
    // No Puppeteer browser: let Marp search the system as before
  }
  return {}
}

/**
 * Generate PDF from markdown using Marp CLI
 */
export async function generatePDF(mdPath: string, pdfPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    // Find marp executable - check web-app's node_modules first
    const WEB_APP_ROOT = process.env.NODE_ENV === 'production'
      ? path.resolve(__dirname, '../../..')  // dist/server/services -> web-app
      : path.resolve(__dirname, '../..')      // server/services -> web-app

    const marpPaths = [
      path.join(WEB_APP_ROOT, 'node_modules/.bin/marp'),
      path.join(REPO_ROOT, 'node_modules/.bin/marp'),
      '/opt/homebrew/bin/marp',
      '/usr/local/bin/marp',
      'marp',
    ]

    let marpPath = ''
    for (const p of marpPaths) {
      if (fs.existsSync(p)) {
        marpPath = p
        break
      }
    }

    if (!marpPath) {
      throw new Error('Marp CLI not found. Install with: npm install @marp-team/marp-cli')
    }

    // All deck themes — frontmatter in the markdown selects the active one
    const themePaths = ALL_THEME_FILES
      .map(tf => path.join(REPO_ROOT, tf))
      .filter(tp => fs.existsSync(tp))

    const args = [
      '--no-config',
      '--html',
      '--pdf',
      '--allow-local-files',
      ...(themePaths.length > 0 ? ['--theme-set', ...themePaths] : []),
      // -o goes before '--': anything after '--' is read as an input file,
      // so an earlier PDF of the same deck would be read as Markdown.
      '-o', pdfPath,
      '--', mdPath,
    ]

    const marpProcess = spawn(marpPath, args, {
      cwd: REPO_ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, ...browserEnv() },
    })

    let stdout = ''
    let stderr = ''

    marpProcess.stdout.on('data', (data) => {
      stdout += data.toString()
    })

    marpProcess.stderr.on('data', (data) => {
      stderr += data.toString()
    })

    // Timeout after 120 seconds
    const timeout = setTimeout(() => {
      marpProcess.kill('SIGTERM')
      reject(new Error('PDF generation timed out after 120 seconds'))
    }, 120000)

    marpProcess.on('close', (code) => {
      clearTimeout(timeout)
      if (code === 0) {
        resolve()
      } else {
        console.error('PDF generation failed:', stderr || stdout)
        reject(new Error(`Marp exited with code ${code}: ${stderr || stdout}`))
      }
    })

    marpProcess.on('error', (error) => {
      clearTimeout(timeout)
      reject(error)
    })
  })
}
