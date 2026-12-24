/**
 * Reader round trip on the whole library: every word of every slide and
 * template (EN/FR/PT) is drawn somewhere on the laid-out slide, in a title,
 * text, table, running head or picture alt text. Comments (presenter notes),
 * picture paths, link targets and HTML tags are not slide text.
 */
import fs from 'fs'
import path from 'path'
import { describe, expect, it } from 'vitest'
import { layoutMarkdown, DECK_BASE } from './export.js'
import { repoRoot } from './theme.js'
import type { SlideLayout } from './layout.js'

const root = repoRoot()
const LIBS = ['core_content', 'core_content_fr', 'core_content_pt', 'templates', 'templates_fr', 'templates_pt']

const words = (s: string) => s.toLowerCase().normalize('NFC').match(/[\p{L}\p{N}]{3,}/gu) ?? []

function sourceText(md: string): string {
  return md.replace(/^﻿?---\n[\s\S]*?\n---\n/, '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;|&#\d+;/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
}

function drawnText(ls: SlideLayout[]): string {
  const out: string[] = []
  for (const l of ls) {
    out.push(...l.slide.title.map(r => r.text), l.chrome.kicker ?? '', l.chrome.locator ?? '', l.chrome.footer ?? '')
    for (const e of l.els) {
      if (e.type === 'text') for (const ln of e.lines) for (const f of ln.frags) out.push(f.text)
      if (e.type === 'table') for (const row of e.cells) for (const c of row) for (const ln of c.lines) for (const f of ln.frags) out.push(f.text)
      if (e.type === 'image') out.push(e.alt)
    }
  }
  return out.join(' ')
}

function files(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(d =>
    d.isDirectory() ? files(path.join(dir, d.name)) : d.name.endsWith('.md') && d.name !== 'README.md' ? [path.join(dir, d.name)] : [])
}

describe('no text lost on any library slide', () => {
  for (const lib of LIBS) {
    it(lib, () => {
      const lost: string[] = []
      for (const f of files(path.join(root, lib))) {
        const md = fs.readFileSync(f, 'utf8')
        const base = lib.startsWith('templates') ? DECK_BASE() : path.dirname(f)
        const have = new Set(words(drawnText(layoutMarkdown(md, base, 'rt'))))
        const miss = [...new Set(words(sourceText(md)))].filter(w => !have.has(w))
        if (miss.length) lost.push(`${path.relative(root, f)}: ${miss.join(' ')}`)
      }
      expect(lost).toEqual([])
    })
  }
})
