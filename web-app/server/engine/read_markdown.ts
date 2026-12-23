/**
 * Reads Marp-style slide Markdown (the format of our library and of the deck
 * builder's output) into the slide model. Layout markup in the content
 * (`<div class="columns…">`, `_class`, picture sizes) becomes a hint or is
 * dropped; the engine decides the layout.
 */
import fs from 'fs'
import path from 'path'
import MarkdownIt from 'markdown-it'
import { imageSize } from 'image-size'
import type { Block, ImageKind, LayoutHint, Run, Slide, SlideKind } from './model.js'

type Token = ReturnType<MarkdownIt['parse']>[number]

const md = new MarkdownIt({ html: true, breaks: false, linkify: false })

export interface ReadOptions {
  /** Folder that relative picture paths are resolved against. */
  baseDir: string
  idPrefix?: string
}

export function readSlides(markdown: string, opt: ReadOptions): Slide[] {
  const body = markdown.replace(/^﻿?---\n[\s\S]*?\n---\n/, '')
  return splitSlides(body)
    .map((src, i) => readSlide(src, `${opt.idPrefix ?? 'slide'}#${i}`, opt))
    .filter((s): s is Slide => s !== null)
}

function splitSlides(body: string): string[] {
  const out: string[] = []
  let cur: string[] = []
  let fence = false
  for (const line of body.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence
    if (!fence && /^---\s*$/.test(line)) { out.push(cur.join('\n')); cur = []; continue }
    cur.push(line)
  }
  out.push(cur.join('\n'))
  return out.filter(s => s.trim())
}

const KIND_BY_CLASS: Record<string, SlideKind> = {
  'title-cover': 'cover', 'section-cover': 'section', section: 'section', break: 'break',
  agenda: 'agenda', 'activity-pointer': 'activity',
}
const HINT_BY_CLASS: Record<string, LayoutHint> = {
  'columns-text-left': 'picture-left', 'output-layout': 'picture-left', 'columns-image-right': 'picture-right',
  columns: 'columns', 'columns-3': 'columns-3', 'panel-layout': 'columns', 'two-panel': 'columns',
}
const CONTAINER = new Set(Object.keys(HINT_BY_CLASS))

function readSlide(src: string, id: string, opt: ReadOptions): Slide | null {
  const dropped: string[] = []
  const classes = [...src.matchAll(/<!--\s*_?class:\s*([^>]*?)\s*-->/g)].flatMap(m => m[1].split(/\s+/))
  const kind = classes.map(c => KIND_BY_CLASS[c]).find(Boolean) ?? 'content'
  const notes = [...src.matchAll(/<!--([\s\S]*?)-->/g)]
    .map(m => m[1].trim())
    .filter(t => !/^_?(class|paginate|header|footer|backgroundColor|color)\s*:/.test(t))
    .join('\n\n') || undefined
  let text = src.replace(/<!--[\s\S]*?-->/g, '')
  let background: string | undefined
  text = text.replace(/!\[bg[^\]]*\]\(([^)]+)\)/g, (_, p) => { background = resolveSrc(p, opt.baseDir); return '' })
  if (!text.trim() && !background) return null

  const tokens = md.parse(text, {})
  const st: State = { title: [], blocks: [], groups: null, hint: undefined, dropped, opt, divStack: [], containerDepth: -1 }
  walk(tokens, st)
  for (const c of classes) if (!st.hint && HINT_BY_CLASS[c]) st.hint = HINT_BY_CLASS[c]
  return {
    id, kind, title: st.title, blocks: st.blocks,
    groups: st.groups && st.groups.filter(g => g.length).length > 1 ? st.groups.filter(g => g.length) : undefined,
    hint: st.hint, background, notes, chrome: {}, dropped,
  }
}

interface State {
  title: Run[]
  blocks: Block[]
  groups: Block[][] | null
  hint: LayoutHint | undefined
  dropped: string[]
  opt: ReadOptions
  divStack: string[]        // class of each open <div>
  containerDepth: number    // index in divStack of the open layout container, or -1
}

function emit(st: State, b: Block) {
  st.blocks.push(b)
  if (st.groups && st.containerDepth >= 0 && st.divStack.length > st.containerDepth + 1) st.groups[st.groups.length - 1].push(b)
}

function walk(tokens: Token[], st: State) {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]
    switch (t.type) {
      case 'heading_open': {
        const runs = inlineRuns(tokens[i + 1], st)
        if ((t.tag === 'h1' || t.tag === 'h2') && !st.title.length) st.title = runs
        else emit(st, { type: 'subhead', runs })
        i += 2
        break
      }
      case 'paragraph_open': {
        const inline = tokens[i + 1]
        const imgs = (inline.children ?? []).filter(c => c.type === 'image')
        const rest = (inline.children ?? []).filter(c => c.type !== 'image' && !(c.type === 'text' && !c.content.trim()) && c.type !== 'softbreak')
        if (imgs.length && !rest.length) for (const im of imgs) addImage(st, im.attrGet('src') ?? '', im.content)
        else {
          const runs = inlineRuns(inline, st)
          if (runs.some(r => r.text.trim())) emit(st, { type: 'paragraph', runs })
        }
        i += 2
        break
      }
      case 'bullet_list_open':
      case 'ordered_list_open': {
        const end = closeIndex(tokens, i)
        emit(st, { type: 'list', ordered: t.type === 'ordered_list_open', items: listItems(tokens.slice(i + 1, end), st) })
        i = end
        break
      }
      case 'blockquote_open': {
        const end = closeIndex(tokens, i)
        const paragraphs = tokens.slice(i + 1, end).filter(x => x.type === 'inline').map(x => inlineRuns(x, st))
        emit(st, { type: 'quote', paragraphs })
        i = end
        break
      }
      case 'table_open': {
        const end = closeIndex(tokens, i)
        emit(st, readTable(tokens.slice(i + 1, end), st))
        i = end
        break
      }
      case 'html_block':
        htmlBlock(t.content, st)
        break
      case 'fence':
      case 'code_block':
        emit(st, { type: 'paragraph', runs: [{ text: t.content.replace(/\n$/, ''), code: true }] })
        break
      case 'hr':
        break
      default:
        if (t.type.endsWith('_open') || t.type.endsWith('_close') || t.type === 'inline') break
        st.dropped.push(t.type)
    }
  }
}

function closeIndex(tokens: Token[], open: number): number {
  const closeType = tokens[open].type.replace('_open', '_close')
  let depth = 0
  for (let j = open; j < tokens.length; j++) {
    if (tokens[j].type === tokens[open].type) depth++
    else if (tokens[j].type === closeType && --depth === 0) return j
  }
  return tokens.length - 1
}

function listItems(tokens: Token[], st: State): { runs: Run[]; depth: number }[] {
  const items: { runs: Run[]; depth: number }[] = []
  let depth = -1
  let pendingItem = false
  for (const t of tokens) {
    if (t.type === 'bullet_list_open' || t.type === 'ordered_list_open') depth++
    else if (t.type === 'bullet_list_close' || t.type === 'ordered_list_close') depth--
    else if (t.type === 'list_item_open') pendingItem = true
    else if (t.type === 'inline') {
      const runs = inlineRuns(t, st)
      if (pendingItem) { items.push({ runs, depth: depth + 1 }); pendingItem = false }
      else if (items.length) items[items.length - 1].runs.push({ text: '\n' }, ...runs)
    }
  }
  return items
}

function readTable(tokens: Token[], st: State): Block {
  const header: Run[][] = []
  const rows: Run[][][] = []
  let inHead = false
  let row: Run[][] | null = null
  for (const t of tokens) {
    if (t.type === 'thead_open') inHead = true
    else if (t.type === 'thead_close') inHead = false
    else if (t.type === 'tr_open') row = []
    else if (t.type === 'tr_close') { if (row && !inHead) rows.push(row); row = null }
    else if (t.type === 'inline' && row) {
      const cell = inlineRuns(t, st)
      if (inHead) header.push(cell); else row.push(cell)
    }
  }
  return { type: 'table', header, rows }
}

function inlineRuns(inline: Token, st: State): Run[] {
  const runs: Run[] = []
  let bold = 0, italic = 0
  let link: string | undefined
  const push = (text: string, extra: Partial<Run> = {}) => {
    if (!text) return
    runs.push({ text, ...(bold ? { bold: true } : {}), ...(italic ? { italic: true } : {}), ...(link ? { link } : {}), ...extra })
  }
  for (const c of inline.children ?? []) {
    switch (c.type) {
      case 'text': push(c.content); break
      case 'code_inline': push(c.content, { code: true }); break
      case 'softbreak': push(' '); break
      case 'hardbreak': push('\n'); break
      case 'strong_open': bold++; break
      case 'strong_close': bold--; break
      case 'em_open': italic++; break
      case 'em_close': italic--; break
      case 'link_open': link = c.attrGet('href') ?? undefined; break
      case 'link_close': link = undefined; break
      case 'html_inline':
        if (/^<br\s*\/?>$/i.test(c.content)) push('\n')
        else if (/^<\/?(b|strong)>$/i.test(c.content)) bold += c.content.startsWith('</') ? -1 : 1
        else if (/^<\/?(i|em)>$/i.test(c.content)) italic += c.content.startsWith('</') ? -1 : 1
        else st.dropped.push(`inline html ${c.content.slice(0, 30)}`)
        break
      case 'image': st.dropped.push(`inline picture ${c.attrGet('src')}`); break
      default: if (c.content) push(c.content)
    }
  }
  // Trim the ends of the paragraph.
  if (runs.length) {
    runs[0] = { ...runs[0], text: runs[0].text.replace(/^\s+/, '') }
    const l = runs.length - 1
    runs[l] = { ...runs[l], text: runs[l].text.replace(/\s+$/, '') }
  }
  return runs.filter(r => r.text)
}

function htmlBlock(html: string, st: State) {
  // Walk tags in order: layout containers and their child divs set groups;
  // <img> becomes a picture; loose text becomes a paragraph.
  const re = /<(\/?)(div|img|p|span|br)\b([^>]*)>|([^<]+)/gi
  let m: RegExpExecArray | null
  let loose = ''
  const flushLoose = () => {
    const txt = loose.replace(/\s+/g, ' ').trim()
    if (txt) emit(st, { type: 'paragraph', runs: [{ text: decode(txt) }] })
    loose = ''
  }
  while ((m = re.exec(html))) {
    const [, close, tag, attrs, text] = m
    if (text !== undefined) { loose += text; continue }
    const t = tag.toLowerCase()
    if (t === 'img') {
      flushLoose()
      const src = /src="([^"]+)"/.exec(attrs)?.[1]
      if (src) addImage(st, src, /alt="([^"]*)"/.exec(attrs)?.[1] ?? '')
      continue
    }
    if (t === 'br') { loose += ' '; continue }
    if (t !== 'div') continue
    flushLoose()
    if (!close) {
      const cls = /class="([^"]+)"/.exec(attrs)?.[1] ?? ''
      if (/style=/.test(attrs)) st.dropped.push('inline style')
      st.divStack.push(cls)
      const container = cls.split(/\s+/).find(c => CONTAINER.has(c))
      if (container && st.containerDepth < 0) {
        st.containerDepth = st.divStack.length - 1
        st.groups = []
        st.hint = HINT_BY_CLASS[container]
      } else if (st.containerDepth >= 0 && st.divStack.length === st.containerDepth + 2) {
        st.groups!.push([])
      }
    } else {
      if (st.divStack.length - 1 === st.containerDepth) st.containerDepth = -1
      st.divStack.pop()
    }
  }
  flushLoose()
}

function decode(s: string): string {
  return s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
}

function resolveSrc(src: string, baseDir: string): string {
  if (src.startsWith('file://')) return decodeURIComponent(new URL(src).pathname)
  if (/^(https?:|data:)/.test(src)) return src
  return path.resolve(baseDir, decodeURIComponent(src))
}

export function imageKind(p: string): ImageKind {
  if (/\/icons?\//.test(p) || /\/logos?\//.test(p)) return 'icon'
  if (/\/screenshots\//.test(p)) return 'screenshot'
  if (/\/diagrams(_[a-z]+)?\//.test(p) || p.endsWith('.svg')) return 'diagram'
  return 'photo'
}

export function naturalSize(file: string): { width: number; height: number } | null {
  try {
    if (file.endsWith('.svg')) {
      const head = fs.readFileSync(file, 'utf8').slice(0, 2000)
      const vb = /viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(head)
      const w = /\swidth="([\d.]+)(px)?"/.exec(head), h = /\sheight="([\d.]+)(px)?"/.exec(head)
      if (vb) return { width: +vb[1], height: +vb[2] }
      if (w && h) return { width: +w[1], height: +h[1] }
      return null
    }
    const d = imageSize(fs.readFileSync(file))
    return d.width && d.height ? { width: d.width, height: d.height } : null
  } catch {
    return null
  }
}

function addImage(st: State, src: string, alt: string) {
  const file = resolveSrc(src, st.opt.baseDir)
  const kind = imageKind(file)
  const size = naturalSize(file)
  if (!size) { st.dropped.push(`picture not found ${src}`); return }
  // Marp size tokens in the alt text (w:600, h:90, bg) are layout, not words.
  const cleanAlt = alt.replace(/\b(w|h|width|height):\s*\d+(px|%)?/g, '').replace(/\bbg\b/, '').trim()
  emit(st, { type: 'image', src: file, alt: cleanAlt, kind, ...size })
}
