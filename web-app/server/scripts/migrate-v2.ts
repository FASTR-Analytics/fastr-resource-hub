/**
 * Migrate saved decks for the redesigned app.
 *
 *   npx tsx server/scripts/migrate-v2.ts --dry-run   # report only
 *   npx tsx server/scripts/migrate-v2.ts             # back up, then write
 *
 * Uses the same database as the server (Turso when TURSO_* is set, else
 * data/workshops.db or DATABASE_PATH). The report and the backup go to
 * data/migrations/.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { getAllWorkshops, getWorkshop, getWorkshopMeta, updateWorkshop } from '../db/database.js'
import { migrateConfig, type DeckDecision } from '../services/migrateV2.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

async function main() {
  const dryRun = process.argv.includes('--dry-run')
  const outDir = path.join(__dirname, '../../data/migrations')
  fs.mkdirSync(outDir, { recursive: true })
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')

  // Per-deck decisions (deck id → DeckDecision), kept next to this script
  const decisionsFile = path.join(__dirname, 'migrate-v2.decisions.json')
  const decisions: Record<string, DeckDecision> = fs.existsSync(decisionsFile)
    ? JSON.parse(fs.readFileSync(decisionsFile, 'utf-8'))
    : {}

  const decks = await getAllWorkshops()
  const report: string[] = [`# Deck migration ${dryRun ? 'dry run' : 'run'}, ${new Date().toISOString()}`, '', `${decks.length} decks.`, '']
  const backup: Record<string, unknown> = {}
  const pending: { id: string; config: any; meta: string | null }[] = []

  for (const deck of decks) {
    const config = await getWorkshop(deck.id)
    if (!config) continue
    const meta = await getWorkshopMeta(deck.id)
    const result = migrateConfig(config, decisions[deck.id])
    report.push(`## ${deck.name || deck.id} (${deck.id})${deck.locked ? ', locked' : ''}`, '')
    if (!result.changes.length && !result.questions.length) report.push('No change.')
    for (const c of result.changes) report.push(`- Change: ${c}`)
    for (const q of result.questions) report.push(`- To decide: ${q}`)
    report.push('')
    if (result.changes.length) {
      backup[deck.id] = config
      pending.push({ id: deck.id, config: result.config, meta: meta?.updatedAtRaw ?? null })
    }
  }

  const reportPath = path.join(outDir, `report-${stamp}.md`)
  fs.writeFileSync(reportPath, report.join('\n'))
  console.log(`Report: ${reportPath}`)

  if (dryRun) {
    console.log(`Dry run: ${pending.length} deck(s) would change. Nothing written.`)
    return
  }
  const backupPath = path.join(outDir, `backup-${stamp}.json`)
  fs.writeFileSync(backupPath, JSON.stringify(backup, null, 2))
  console.log(`Backup of ${pending.length} deck(s): ${backupPath}`)
  for (const p of pending) {
    const r = await updateWorkshop(p.id, p.config, p.meta)
    console.log(`${p.id}: ${r.updated ? 'written' : 'SKIPPED, changed since it was read'}`)
  }
}

main().catch(err => { console.error(err); process.exit(1) })
