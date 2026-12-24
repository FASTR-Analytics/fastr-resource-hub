/**
 * Every library slide and template (EN/FR/PT) through the slide engine.
 * Lists each rule the engine could not keep; exits 1 when a slide is cut off
 * (the engine's only error). Run from web-app: npx tsx scripts/engine_check.ts
 *   --all     also list warnings (smaller text, small screenshots, …)
 *   --json=f  write every finding to a file
 */
import fs from 'fs'
import path from 'path'
import { DECK_BASE, layoutMarkdown } from '../server/engine/export.js'
import { engineReport, type ReportEntry } from '../server/engine/report.js'
import { repoRoot } from '../server/engine/theme.js'

const root = repoRoot()
const LIBS = ['core_content', 'core_content_fr', 'core_content_pt', 'templates', 'templates_fr', 'templates_pt']
const all = process.argv.includes('--all')
const json = process.argv.find(a => a.startsWith('--json='))?.slice(7)

const files = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? files(path.join(d, e.name)) : e.name.endsWith('.md') && e.name !== 'README.md' ? [path.join(d, e.name)] : [])

const found: (ReportEntry & { file: string })[] = []
let slides = 0, n = 0
for (const lib of LIBS) {
  for (const f of files(path.join(root, lib))) {
    n++
    const layouts = layoutMarkdown(fs.readFileSync(f, 'utf8'), lib.startsWith('templates') ? DECK_BASE() : path.dirname(f), 'c')
    slides += layouts.length
    for (const e of engineReport(layouts)) found.push({ ...e, file: path.relative(root, f) })
  }
}
const errors = found.filter(e => e.severity === 'error')
const counts = found.reduce<Record<string, number>>((a, e) => ((a[e.rule] = (a[e.rule] ?? 0) + 1), a), {})
console.log(`${n} files, ${slides} slides: ${errors.length} cut off; warnings ${JSON.stringify(Object.fromEntries(Object.entries(counts).filter(([k]) => k !== 'cut-off')))}`)
for (const e of all ? found : errors) console.log(`  ${e.severity === 'error' ? 'ERROR' : 'warn '} ${e.file} — ${e.title || '(no title)'}: ${e.rule} (${e.detail})`)
if (json) fs.writeFileSync(json, JSON.stringify(found, null, 1))
process.exit(errors.length ? 1 : 0)
