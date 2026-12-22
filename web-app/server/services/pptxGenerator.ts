import PptxGenJS from 'pptxgenjs'
import { WorkshopConfig } from '../db/database.js'
import path from 'path'
import fs from 'fs'
import zlib from 'zlib'
import { fileURLToPath } from 'url'
import imageSize from 'image-size'
import JSZip from 'jszip'
import { Resvg } from '@resvg/resvg-js'
import { readDiagramBlock, DRAWN_RE, type Diagram } from '../shared/diagram.js'
import { addDiagram } from './pptxDiagram.js'
import { COLORS, getThemeSpec, mapFontForPptx, type ThemeSpec } from './themeTokens.js'
import { ACCENT_BAR, BULLET_INDENT_PT, CELL_PAD, COL_GAP, COLS, ROWS, SLIDE_H, FOOT, HEAD, MODULE, TITLE_LINE, LINE, ROW_GAP, ROW_H, colX, flow, setTitleRows, type FlowItem, type FlowSegment, FOOTER_RULE_Y, M, SLIDE_W, SPACE, TYPE, TYPE_STEP_COUNT, setTypeStep, ZONE, bodySizeFor, cell, lineCount, pictureInColumns, planTextPicture, rowY, rowsFor, spanH, spanW, splitBlocks, textCols, textHeight, type Box, type TextBlock } from './pptxGrid.js'
import { EXTERNAL_DIR } from './storagePaths.js'

// ─────────────────────────────────────────────────────────────────────────────
// Slide geometry unit helpers (from the FASTR platform's PPTX renderer,
// panther/_122_pptx/pptx_units.ts). Slides are designed in a 1280×720 pixel
// space that matches the deck CSS canvas; these convert to the inches/points
// pptxgenjs expects. Prefer authoring NEW geometry in px via these helpers so
// PPTX coordinates stay aligned with the CSS rather than drifting as raw inches.
// ─────────────────────────────────────────────────────────────────────────────
const DPI = 96
const SLIDE_W_PX = 1280
const SLIDE_H_PX = 720
const pxToIn = (px: number): number => px / DPI
const pxToPt = (px: number): number => (px / DPI) * 72

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
// Different path depth in dev vs prod due to TypeScript compilation
const REPO_ROOT = process.env.NODE_ENV === 'production'
  ? path.resolve(__dirname, '../../../..')
  : path.resolve(__dirname, '../../..')

// ═══════════════════════════════════════════════════════════════════════════════
// FASTR BRAND CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════
// COLORS is the canonical palette in ./themeTokens.ts (shared source of truth;
// themeTokens.test.ts guards the CSS copies against drift). FONTS/LAYOUT stay
// here — fonts deliberately differ from the deck CSS (see note below).

const FONTS = {
  // Font FACES are resolved per run from the active theme via mapFontForPptx
  // (see titleFace/bodyFace above) — pptxgenjs can't embed webfonts, so the
  // brand Poppins maps to system-safe Calibri. Only sizes live here.
  h1Size: 36,
  h2Size: 32,
  h3Size: 22,
  bodySize: 18,
  tableSize: 14,
  smallSize: 12,
}

// Older builders (tables, columns, agenda) still read these; they now match
// the grid in ./pptxGrid.ts (margin 0.5 in, 12 columns).
const LAYOUT = {
  width: 13.333,
  height: 7.5,
  marginLeft: M,
  marginRight: M,
  marginTop: M,
  contentWidth: SLIDE_W - 2 * M,
  contentLeft: M,
}

// Clean table borders (mirror the CSS): every cell gets only a hairline bottom
// rule; header cells override with a 2pt green underline. No box, no fills.
const TABLE_BORDER: any = [{ type: 'none' }, { type: 'none' }, { type: 'solid', pt: 0.5, color: COLORS.rule }, { type: 'none' }]
const TABLE_BORDER_HEADER: any = [{ type: 'none' }, { type: 'none' }, { type: 'solid', pt: 1.5, color: COLORS.deepGreen }, { type: 'none' }]

// Warnings collected during a single generatePPTX run (e.g. missing images),
// reset at the start of each run and returned to the caller so the UI can surface them.
let buildWarnings: string[] = []

// Active deck theme for the current generatePPTX run (same module-level
// pattern as buildWarnings). Set from the workshop config at the start of each
// run; the chrome builders branch on it. Defaults to classic.
let currentTheme: ThemeSpec = getThemeSpec()

// PPTX-safe font faces for the current run, resolved from the theme's design
// fonts via mapFontForPptx (all current themes use Poppins → Calibri). Set in
// generatePPTX alongside currentTheme.
let titleFace = mapFontForPptx(currentTheme.titleFont)
let bodyFace = mapFontForPptx(currentTheme.bodyFont)

// Every image must carry alt text (accessibility + SharePoint). This wrapper sets a
// safe default and lets callers override via opts.altText for a meaningful description.
function addSlideImage(slide: PptxGenJS.Slide, opts: PptxGenJS.ImageProps): void {
  slide.addImage({ altText: 'FASTR slide graphic', ...opts })
}

/** Runs a slide builder against a stand-in presentation and returns how many
 *  slides it would add (Infinity if it fails). Nothing is drawn. */
function countSlides(build: (p: PptxGenJS) => void): number {
  let n = 0
  const fakeSlide: any = new Proxy({}, { get: () => () => fakeSlide, set: () => true })
  try { build({ addSlide: () => { n++; return fakeSlide } } as any) } catch { return Infinity }
  return n
}

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

interface ParsedSlide {
  raw: string
  headers: Array<{ level: number; text: string }>
  bullets: string[]
  paragraphs: string[]
  content: Array<{ type: 'header' | 'bullet' | 'paragraph'; text: string; level?: number }>
  table: string[][] | null
  images: Array<{ alt: string; path: string; height?: number }>
  columns: { left: string; right: string } | null
  cssClass: string | null
  presenterNotes?: string
  /** A diagram drawn in the Deck Builder, rebuilt as PowerPoint shapes. */
  diagram?: Diagram | null
  header?: string   // Marp header directive in effect for this slide (kicker · locator)
  footer?: string   // Marp footer directive in effect for this slide
}

type SlideType = 'title' | 'agenda' | 'break' | 'section' | 'two_column' | 'table' | 'image' | 'content' | 'diagram'

// ═══════════════════════════════════════════════════════════════════════════════
// MARKDOWN PARSER (ported from Python)
// ═══════════════════════════════════════════════════════════════════════════════

const stripQuotes = (s: string) => s.trim().replace(/^['"]/, '').replace(/['"]$/, '')

function parseMarkdown(content: string): ParsedSlide[] {
  // Strip YAML frontmatter — but first read global header/footer (chrome) from it.
  let currentHeader = ''
  let currentFooter = ''
  const frontmatterMatch = content.match(/^---\n[\s\S]*?\n---\n?/)
  if (frontmatterMatch) {
    const fm = frontmatterMatch[0]
    const gh = fm.match(/^header:\s*(.+?)\s*$/m)
    const gf = fm.match(/^footer:\s*(.+?)\s*$/m)
    if (gh) currentHeader = stripQuotes(gh[1])
    if (gf) currentFooter = stripQuotes(gf[1])
    content = content.slice(fm.length)
  }

  // Strip style blocks
  content = content.replace(/<style[^>]*>[\s\S]*?<\/style>/g, '')

  // Split into slides
  const rawSlides = content.split(/\n---\s*\n/)

  const slides: ParsedSlide[] = []

  for (let raw of rawSlides) {
    raw = raw.trim()
    if (!raw) continue

    // Extract CSS class directive FIRST
    let cssClass: string | null = null
    const classMatch = raw.match(/<!--\s*_class:\s*([\w-]+)\s*-->/)
    if (classMatch) {
      cssClass = classMatch[1]
      raw = raw.replace(/<!--\s*_class:\s*[\w-]+\s*-->/, '')
    }

    // Header/footer directives — persistent (`<!-- header: -->`) carry forward to
    // later slides; local (`<!-- _header: -->`) apply to this slide only. Parse
    // BEFORE the generic comment-strip below removes them.
    const hPersist = raw.match(/<!--\s*header:\s*(.+?)\s*-->/)
    const hLocal = raw.match(/<!--\s*_header:\s*(.+?)\s*-->/)
    const fPersist = raw.match(/<!--\s*footer:\s*(.+?)\s*-->/)
    const fLocal = raw.match(/<!--\s*_footer:\s*(.+?)\s*-->/)
    if (hPersist) currentHeader = stripQuotes(hPersist[1])
    if (fPersist) currentFooter = stripQuotes(fPersist[1])
    const slideHeader = hLocal ? stripQuotes(hLocal[1]) : currentHeader
    const slideFooter = fLocal ? stripQuotes(fLocal[1]) : currentFooter
    raw = raw.replace(/<!--\s*_?header:[\s\S]*?-->/g, '').replace(/<!--\s*_?footer:[\s\S]*?-->/g, '')

    // Extract and remove presenter notes (HTML comments with PRESENTER NOTES)
    // Must happen BEFORE creating slide object so cleaned raw is stored
    let presenterNotes: string | undefined
    const notesRegex = /<!--\s*PRESENTER NOTES:[\s\S]*?-->/gi
    const notesMatch = raw.match(notesRegex)
    if (notesMatch) {
      presenterNotes = notesMatch.map(note =>
        note.replace(/<!--\s*/, '').replace(/\s*-->/, '').replace(/^PRESENTER NOTES:\s*/i, '').trim()
      ).join('\n\n')
    }
    // Remove all presenter notes comments from content
    raw = raw.replace(notesRegex, '')

    // A Deck Builder diagram: keep its data, drop the SVG drawn for the preview.
    const diagram = readDiagramBlock(raw)
    raw = raw.replace(DRAWN_RE, '')

    // Also remove any other HTML comments that are not directives (multi-line notes without PRESENTER NOTES label)
    raw = raw.replace(/<!--(?!\s*_)[\s\S]*?-->/g, '')

    // Trim again after removing comments
    raw = raw.trim()

    const slide: ParsedSlide = {
      raw,  // Now contains cleaned content without presenter notes
      headers: [],
      bullets: [],
      paragraphs: [],
      content: [],
      table: null,
      images: [],
      columns: null,
      cssClass,
      presenterNotes,
      diagram,
      header: slideHeader,
      footer: slideFooter,
    }

    // Extract headers
    const headerMatches = raw.matchAll(/^(#{1,6})\s+(.+)$/gm)
    for (const match of headerMatches) {
      const level = match[1].length
      let text = match[2].trim()
      // Strip HTML tags
      text = text.replace(/<[^>]+>/g, '').trim()
      slide.headers.push({ level, text })
    }

    // Extract images (markdown and HTML)
    const imgMatches = raw.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)
    for (const match of imgMatches) {
      const altText = match[1]
      const heightMatch = altText.match(/h:(\d+)/)
      const height = heightMatch ? parseInt(heightMatch[1]) : undefined
      slide.images.push({
        alt: altText.replace(/\s*h:\d+/, '').trim(),
        path: match[2].split(/\s/)[0],
        height,
      })
    }

    // Extract HTML images
    const htmlImgMatches = raw.matchAll(/<img\s+[^>]*src=["']([^"']+)["']/g)
    for (const match of htmlImgMatches) {
      slide.images.push({ alt: '', path: match[1] })
    }

    // Extract table
    const tableLines: string[][] = []
    const lines = raw.split('\n')
    let inTable = false

    for (const line of lines) {
      if (line.includes('|') && line.trim().startsWith('|')) {
        inTable = true
        // Skip separator line
        if (/^\|[\s\-:|]+\|$/.test(line.trim())) continue
        const cells = line.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())
        tableLines.push(cells)
      } else if (inTable) {
        break
      }
    }

    if (tableLines.length > 0) {
      slide.table = tableLines
    }

    // Extract columns - match class="columns/split/output-layout/panel-layout" OR style="display: flex"
    let colsMatch = raw.match(/<div\s+class="(?:columns|split|output-layout|panel-layout|columns-text-left|columns-image-right)[^"]*">\s*<div[^>]*>([\s\S]*?)<\/div>\s*<div[^>]*>([\s\S]*?)<\/div>\s*<\/div>/)
    if (!colsMatch) {
      // Also match flex layouts: <div style="display: flex..."><div>...</div><div>...</div></div>
      colsMatch = raw.match(/<div\s+style="[^"]*display:\s*flex[^"]*"[^>]*>\s*<div[^>]*>([\s\S]*?)<\/div>\s*<div[^>]*>([\s\S]*?)<\/div>\s*<\/div>/)
    }
    if (colsMatch) {
      slide.columns = {
        left: colsMatch[1].trim(),
        right: colsMatch[2].trim(),
      }
    }

    // Extract content in order - with multi-line bullet support
    let currentBullet: string | null = null
    let currentIndentLevel = 0

    for (const line of lines) {
      const stripped = line.trim()
      if (!stripped) {
        // Empty line ends current bullet
        if (currentBullet) {
          slide.bullets.push(currentBullet)
          slide.content.push({ type: 'bullet', text: currentBullet })
          currentBullet = null
        }
        continue
      }

      // Skip lines that are only HTML entities like &nbsp; (used for spacing)
      if (/^(&nbsp;|\s)+$/.test(stripped)) continue

      // H3+ headers in content flow
      const h3Match = stripped.match(/^(#{3,6})\s+(.+)$/)
      if (h3Match) {
        if (currentBullet) {
          slide.bullets.push(currentBullet)
          slide.content.push({ type: 'bullet', text: currentBullet })
          currentBullet = null
        }
        slide.content.push({ type: 'header', text: h3Match[2].trim(), level: h3Match[1].length })
        continue
      }

      // Skip H1/H2, tables, images, divs, comments
      if (stripped.startsWith('#')) continue
      if (stripped.startsWith('|')) continue
      if (stripped.startsWith('![')) continue
      if (stripped.startsWith('<img')) continue
      if (stripped.startsWith('<div') || stripped.startsWith('</div')) continue
      if (stripped.startsWith('<!--')) continue

      // Bullets (-, *, or Unicode bullets like •, ▪, ►)
      const bulletMatch = stripped.match(/^[-*•◦▪►▸‣⁃]\s+(.+)$/)
      if (bulletMatch) {
        // Save previous bullet if any
        if (currentBullet) {
          slide.bullets.push(currentBullet)
          slide.content.push({ type: 'bullet', text: currentBullet })
        }
        currentBullet = bulletMatch[1].trim()
        currentIndentLevel = line.search(/\S/)  // Track indentation
        continue
      }

      // Numbered list
      const numMatch = stripped.match(/^\d+\.\s+(.+)$/)
      if (numMatch) {
        if (currentBullet) {
          slide.bullets.push(currentBullet)
          slide.content.push({ type: 'bullet', text: currentBullet })
        }
        currentBullet = numMatch[1].trim()
        currentIndentLevel = line.search(/\S/)
        continue
      }

      // Check if this is a continuation of a multi-line bullet
      // (indented text following a bullet)
      const lineIndent = line.search(/\S/)
      if (currentBullet && lineIndent > currentIndentLevel) {
        // This is continuation text - append to current bullet with space
        currentBullet += ' ' + stripped
        continue
      }

      // Paragraph - save any pending bullet first
      if (currentBullet) {
        slide.bullets.push(currentBullet)
        slide.content.push({ type: 'bullet', text: currentBullet })
        currentBullet = null
      }

      // Check if this is a bold-only paragraph (acts as sub-header)
      // Match **text** or __text__ that spans the entire line
      const boldMatch = stripped.match(/^\*\*(.+)\*\*$/) || stripped.match(/^__(.+)__$/)
      if (boldMatch) {
        // Treat as a sub-header (level 4)
        slide.content.push({ type: 'header', text: boldMatch[1].trim(), level: 4 })
        continue
      }

      const para = stripped.replace(/^>\s*/, '')   // blockquote marker
      if (!para) continue
      slide.paragraphs.push(para)
      slide.content.push({ type: 'paragraph', text: para })
    }

    // Don't forget the last bullet if any
    if (currentBullet) {
      slide.bullets.push(currentBullet)
      slide.content.push({ type: 'bullet', text: currentBullet })
    }

    slides.push(slide)
  }

  return slides
}

// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE TYPE DETECTION (ported from Python)
// ═══════════════════════════════════════════════════════════════════════════════

function detectSlideType(slide: ParsedSlide, index: number): SlideType {
  const h1Text = slide.headers[0]?.level === 1 ? slide.headers[0].text : ''

  // A diagram drawn in the Deck Builder
  if (slide.diagram && slide.diagram.nodes.length) return 'diagram'

  // Title slide
  if (index === 0) {
    if (slide.cssClass === 'title-cover') return 'title'
    for (const img of slide.images) {
      if (/logo|fastr|cover/i.test(img.path)) return 'title'
    }
  }

  // Agenda
  if (slide.cssClass === 'agenda' || (slide.table && /agenda/i.test(h1Text))) {
    return 'agenda'
  }

  // Break
  if (slide.cssClass === 'break') return 'break'
  const breakEmojis = ['☕', '🍽', '🌙', '🎉', '👋', '⏰']
  if (breakEmojis.some(e => h1Text.includes(e))) return 'break'
  if (/\b(break|lunch|tea)\b/i.test(h1Text)) return 'break'

  // Section
  if (slide.cssClass === 'section-cover' || slide.cssClass === 'section') return 'section'
  const nonIconImages = slide.images.filter(img => !isIconImage(img))
  const hasContent = slide.bullets.length > 0 || slide.paragraphs.length > 0 || nonIconImages.length > 0
  if (slide.headers[0]?.level === 1 && !hasContent) {
    // Recognize "Session X", "Day X", or module titles as section slides
    if (/^(Session|Day|Module)\s+\d+/i.test(h1Text)) return 'section'
  }

  // Two column
  if (slide.columns) return 'two_column'

  // Table
  if (slide.table) return 'table'

  // Image slide: has image but minimal text (less than 2 bullets AND less than 2 paragraphs)
  const hasMinimalText = slide.bullets.length < 2 && slide.paragraphs.length < 2 && slide.content.length < 3
  if (nonIconImages.length > 0 && hasMinimalText) return 'image'

  return 'content'
}

// ═══════════════════════════════════════════════════════════════════════════════
// IMAGE PATH RESOLUTION
// ═══════════════════════════════════════════════════════════════════════════════

function resolveImagePath(imgPath: string): string | null {
  if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) {
    return null
  }

  imgPath = imgPath.replace(/%20/g, ' ')

  // If it's already an absolute path (materialized external image), use directly
  if (path.isAbsolute(imgPath) && fs.existsSync(imgPath)) {
    return imgPath
  }

  // Remove all leading ../ patterns
  const cleanPath = imgPath.replace(/^(\.\.\/)+/, '')

  const pathsToTry = [
    path.join(REPO_ROOT, cleanPath),
    path.join(REPO_ROOT, 'resources', 'logos', path.basename(imgPath)),
    path.join(REPO_ROOT, 'resources', 'diagrams', path.basename(imgPath)),
    path.join(REPO_ROOT, 'resources', 'backgrounds', path.basename(imgPath)),
    path.join(REPO_ROOT, 'resources', 'screenshots', path.basename(imgPath)),
    path.join(REPO_ROOT, 'resources', 'icons', path.basename(imgPath)),
    path.join(REPO_ROOT, 'resources', 'default_outputs', path.basename(imgPath)),
    // External slides data directory
    path.join(EXTERNAL_DIR, path.basename(imgPath)),
  ]

  for (const p of pathsToTry) {
    if (fs.existsSync(p)) {
      return p
    }
  }

  console.warn(`[PPTX] Image not found: ${imgPath}`)
  buildWarnings.push(`Image not found: ${imgPath}`)
  return null
}

// ═══════════════════════════════════════════════════════════════════════════════
// TEXT HELPERS
// ═══════════════════════════════════════════════════════════════════════════════

function stripHtmlTags(text: string): string {
  text = text.replace(/<em>([^<]+)<\/em>/gi, '*$1*')
  text = text.replace(/<i>([^<]+)<\/i>/gi, '*$1*')
  text = text.replace(/<strong>([^<]+)<\/strong>/gi, '**$1**')
  text = text.replace(/<b>([^<]+)<\/b>/gi, '**$1**')
  text = text.replace(/<img\s+[^>]*\/?>/g, '')
  text = text.replace(/<\/?(?:div|span|p|br|a|small|em|i|strong|b)[^>]*>/g, '')
  return text.trim()
}

function cleanMarkdownText(text: string): string {
  text = stripHtmlTags(text)
  // Convert HTML entities to their characters
  text = text.replace(/&nbsp;/g, ' ')
  text = text.replace(/&amp;/g, '&')
  text = text.replace(/&lt;/g, '<')
  text = text.replace(/&gt;/g, '>')
  text = text.replace(/&quot;/g, '"')
  text = text.replace(/&#39;/g, "'")
  // Remove inline images (icons)
  text = text.replace(/!\[[^\]]*\]\([^)]+\)/g, '')
  // Remove markdown bold/italic/code formatting
  text = text.replace(/\*\*([^*]+)\*\*/g, '$1')
  text = text.replace(/\*([^*]+)\*/g, '$1')
  text = text.replace(/`([^`]+)`/g, '$1')
  // Remove Unicode bullet characters that might be in the text
  text = text.replace(/^[\u2022\u2023\u2043\u204C\u204D\u2219\u25AA\u25AB\u25B8\u25B9\u25CF\u25E6\u29BE\u29BF\u2013\u2014►◦•▪▸‣⁃]\s*/gm, '')
  // Normalize newlines to spaces (for multi-line text that should flow)
  text = text.replace(/\n/g, ' ')
  // Normalize multiple spaces to single space
  text = text.replace(/\s+/g, ' ')
  return text.trim()
}

// Parse text with inline formatting (**bold**, *italic*) into formatted runs for pptxgenjs
function parseInlineFormatting(text: string, baseOptions: any): PptxGenJS.TextProps[] {
  const runs: PptxGenJS.TextProps[] = []

  // Combined pattern: **bold** or *italic* (but not ** which is bold)
  // Process bold first, then italic on remaining text
  const boldPattern = /\*\*([^*]+)\*\*/g
  const italicPattern = /(?<!\*)\*([^*]+)\*(?!\*)/g

  // First pass: extract bold segments
  interface Segment {
    start: number
    end: number
    text: string
    bold?: boolean
    italic?: boolean
  }
  const segments: Segment[] = []
  let match

  // Find all bold matches
  while ((match = boldPattern.exec(text)) !== null) {
    segments.push({
      start: match.index,
      end: match.index + match[0].length,
      text: match[1],
      bold: true,
    })
  }

  // Find all italic matches (that don't overlap with bold)
  while ((match = italicPattern.exec(text)) !== null) {
    const overlaps = segments.some(s =>
      (match!.index >= s.start && match!.index < s.end) ||
      (match!.index + match![0].length > s.start && match!.index + match![0].length <= s.end)
    )
    if (!overlaps) {
      segments.push({
        start: match.index,
        end: match.index + match[0].length,
        text: match[1],
        italic: true,
      })
    }
  }

  // Sort segments by start position
  segments.sort((a, b) => a.start - b.start)

  // Build runs from segments
  let lastIndex = 0
  for (const seg of segments) {
    // Add plain text before this segment
    if (seg.start > lastIndex) {
      const plainText = text.slice(lastIndex, seg.start)
      if (plainText.trim()) {
        // Preserve leading/trailing spaces for inline runs
        const cleaned = cleanMarkdownText(plainText)
        const hasLeadingSpace = plainText.startsWith(' ')
        const hasTrailingSpace = plainText.endsWith(' ')
        runs.push({
          text: (hasLeadingSpace ? ' ' : '') + cleaned + (hasTrailingSpace ? ' ' : ''),
          options: { ...baseOptions },
        })
      }
    }

    // Add formatted segment
    runs.push({
      text: cleanMarkdownText(seg.text),
      options: {
        ...baseOptions,
        bold: seg.bold || baseOptions.bold,
        italic: seg.italic,
      },
    })

    lastIndex = seg.end
  }

  // Add remaining text after last segment
  if (lastIndex < text.length) {
    const afterText = text.slice(lastIndex)
    if (afterText.trim()) {
      // Preserve leading space for text after formatted segments
      const cleaned = cleanMarkdownText(afterText)
      const hasLeadingSpace = afterText.startsWith(' ')
      runs.push({
        text: (hasLeadingSpace ? ' ' : '') + cleaned,
        options: { ...baseOptions },
      })
    }
  }

  // If no formatting was found, return single run with cleaned text
  if (runs.length === 0) {
    runs.push({
      text: cleanMarkdownText(text),
      options: { ...baseOptions },
    })
  }

  // Add breakLine to the last run
  if (runs.length > 0 && runs[runs.length - 1].options) {
    runs[runs.length - 1].options!.breakLine = true
  }

  return runs
}

// Check if an image is a background image (should be skipped in content)
function isBackgroundImage(img: { alt: string; path: string; height?: number }): boolean {
  return img.alt === 'bg'
}

// Check if an image is a decorative icon (should be rendered centered)
function isDecorativeIcon(img: { alt: string; path: string; height?: number }): boolean {
  // Icons folder, or a small explicit size (h:90 badge). Screenshots, charts
  // and diagrams with a size in their alt text are pictures: the grid sizes them.
  if (/\/icons\//.test(img.path)) return true
  const w = img.alt.match(/w:(\d+)(?!%)/), h = img.alt.match(/h:(\d+)/)
  if (h && +h[1] <= 120) return true
  if (w && !h && +w[1] <= 160) return true
  return false
}

// Legacy function - now only filters backgrounds
function isIconImage(img: { alt: string; path: string; height?: number }): boolean {
  return isBackgroundImage(img)
}

// Get image dimensions and calculate optimal size for slide
interface ImageLayout {
  w: number
  h: number
  x: number
  y: number
  isLandscape: boolean
  aspectRatio: number
}

function getImageLayout(
  imgPath: string,
  maxW: number,
  maxH: number,
  startX: number,
  startY: number
): ImageLayout | null {
  try {
    const dimensions = imageSize(imgPath)
    if (!dimensions.width || !dimensions.height) return null

    const imgW = dimensions.width
    const imgH = dimensions.height
    const aspectRatio = imgW / imgH
    const isLandscape = aspectRatio > 1

    let w: number, h: number

    // Scale to fit within bounds while maintaining aspect ratio
    if (aspectRatio > maxW / maxH) {
      // Image is wider than container - fit to width
      w = maxW
      h = maxW / aspectRatio
    } else {
      // Image is taller than container - fit to height
      h = maxH
      w = maxH * aspectRatio
    }

    // Center within the available space
    const x = startX + (maxW - w) / 2
    const y = startY + (maxH - h) / 2

    return { w, h, x, y, isLandscape, aspectRatio }
  } catch {
    return null
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE BUILDERS
// ═══════════════════════════════════════════════════════════════════════════════

/** Title on the grid: columns 1-12, rows 2-3, same place on every white
 *  slide. Returns the top of the body zone. classic: deep-green bar in the
 *  margin left of the title; fastr2026: green underline under the title;
 *  minimal: plain title (the accent is the kicker tick, see addChrome). */
function addHeaderBar(slide: PptxGenJS.Slide, title: string): number {
  const clean = cleanMarkdownText(title)
  const box = cell(0, COLS, ZONE.titleRow, ZONE.titleRows)
  const lines = lineCount(clean, TYPE.title, box.w, true)
  if (lines > 2) buildWarnings.push(`Title longer than two lines: "${clean.slice(0, 60)}"`)
  // GFF guidelines: Poppins Bold, deep green. No accent bar or underline.
  slide.addText(clean, {
    ...box, margin: 0, fontSize: TYPE.title, fontFace: titleFace, lineSpacing: TYPE.title * TITLE_LINE,
    color: COLORS.green900, bold: true, valign: 'top', objectName: 'title',
  } as any)
  return rowY(ZONE.bodyRow)
}

function addFooterBar(slide: PptxGenJS.Slide): void {
  // No footer bar - clean design
}

// Slide chrome (mirrors fastr-theme.css): kicker (topic) top-left with a lime
// dash, locator (Day x/y · Session n) top-right, and a thin footer rule with
// "FASTR · country · date" left + page number right. Driven by the deck's
// header/footer directives. Covers and breaks are self-contained → no chrome.
const CHROME_BARE = new Set(['title', 'title-cover', 'section', 'section-cover', 'break', 'lead'])
// Slides that carry the slide-number field; every other slide has it removed
// before the file is written (pptxgenjs copies it to each new slide).
const numbered = new WeakSet<PptxGenJS.Slide>()

function addChrome(slide: PptxGenJS.Slide, data: ParsedSlide): void {
  if (data.cssClass && CHROME_BARE.has(data.cssClass)) return

  const header = data.header || ''
  const kickMatch = header.match(/<span class="kick">([\s\S]*?)<\/span>/i)
  const locMatch = header.match(/<span class="loc">([\s\S]*?)<\/span>/i)
  const kick = kickMatch ? cleanMarkdownText(kickMatch[1]) : (header.includes('<span') ? '' : cleanMarkdownText(header))
  const loc = locMatch ? cleanMarkdownText(locMatch[1]) : ''

  // Running heads in the margins: topic and day/session in the top band,
  // a hairline then footer and page number in the bottom band. Sentence case.
  const half = (HEAD.w - COL_GAP) / 2
  if (kick) {
    slide.addText(kick, {
      x: HEAD.x, y: HEAD.y, w: half, h: HEAD.h, margin: 0, fontSize: TYPE.chrome, fontFace: bodyFace,
      color: COLORS.darkGreen, valign: 'middle', objectName: 'kicker',
    } as any)
  }
  if (loc) {
    slide.addText(loc, {
      x: HEAD.x + half + COL_GAP, y: HEAD.y, w: half, h: HEAD.h, margin: 0, fontSize: TYPE.chrome, fontFace: bodyFace,
      color: COLORS.ink2, align: 'right', valign: 'middle', objectName: 'locator',
    } as any)
  }
  slide.addShape('line', {
    x: M, y: FOOTER_RULE_Y, w: SLIDE_W - 2 * M, h: 0,
    line: { color: COLORS.lightBlue, width: 0.75 }, objectName: 'footer-rule',
  } as any)
  const footer = data.footer ? cleanMarkdownText(data.footer) : ''
  if (footer) {
    slide.addText(footer, {
      x: FOOT.x, y: FOOT.y, w: half, h: FOOT.h, margin: 0, fontSize: TYPE.chrome, fontFace: bodyFace,
      color: COLORS.ink2, valign: 'middle', objectName: 'footer',
    } as any)
  }
  // A slide-number field, not typed text, so PowerPoint renumbers the slides
  // when they are moved, added or deleted.
  slide.slideNumber = {
    x: FOOT.x + half + COL_GAP, y: FOOT.y, w: half, h: FOOT.h, margin: 0, fontSize: TYPE.chrome, fontFace: bodyFace,
    color: COLORS.ink2, align: 'right', valign: 'middle',
  } as any
  numbered.add(slide)
}

// Places a picture with a dark or full-slide background, if the slide has one.
function addBackground(slide: PptxGenJS.Slide, data: ParsedSlide, fallback: string): boolean {
  const bgMatch = data.raw.match(/!\[bg\]\(([^)]+)\)/)
  const bgPath = bgMatch ? resolveImagePath(bgMatch[1].split(/\s/)[0]) : null
  if (bgPath) {
    addSlideImage(slide, { path: bgPath, x: 0, y: 0, w: SLIDE_W, h: SLIDE_H })
    return true
  }
  slide.background = { color: fallback }
  return false
}

// Text on the grid, rows sized from its measured height (exact line spacing).
function gridText(slide: PptxGenJS.Slide, text: string, o: {
  c: number; cs: number; r: number; size: number; color: string; bold?: boolean; italic?: boolean
  face?: string; line?: number; align?: 'left' | 'center'; name: string; maxRows?: number
}): number {
  const line = o.line ?? LINE
  const lines = lineCount(text, o.size, spanW(o.cs), !!o.bold)
  const rows = Math.min(o.maxRows ?? ROWS, rowsFor((lines * o.size * line) / 72))
  slide.addText(text, {
    ...cell(o.c, o.cs, o.r, rows), margin: 0, valign: 'top', align: o.align ?? 'left',
    fontSize: o.size, fontFace: o.face ?? bodyFace, color: o.color, bold: !!o.bold, italic: !!o.italic,
    lineSpacing: o.size * line, objectName: o.name,
  } as any)
  return o.r + rows
}

// Cover: the brand background, the white FASTR logo top left, title, subtitle
// and place and date on the grid, left-aligned; the GFF logo on the last row.
function buildTitleSlide(pptx: PptxGenJS, data: ParsedSlide): void {
  const slide = pptx.addSlide()
  addBackground(slide, data, COLORS.green900)

  const title = cleanMarkdownText(data.headers[0]?.text || 'FASTR workshop')
  const subtitleMatch = data.raw.match(/^\*\*([^*|]+)\*\*$/m)
  // Place line (first plain "X, Y" line; bold-only lines are the subtitle).
  const locationLine = data.raw.split('\n').map(l => l.trim()).find(l =>
    l && !l.startsWith('#') && !l.startsWith('!') && !l.startsWith('<') && !l.startsWith('**')
    && /^[^,]+,\s*.+$/.test(l))
  const lines = data.raw.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#') && !l.startsWith('!') && !l.startsWith('<!--') && !l.startsWith('**'))
  const dateLine = lines.find(l => l !== (locationLine || '') && /\d/.test(l) && (/jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec/i.test(l) || /\d{4}/.test(l)))

  // The text block sits on the grid and ends on row 11, above the GFF logo
  // on row 12; it starts no higher than row 3 (below the FASTR logo).
  type Item = { text: string; size: number; color: string; bold?: boolean; face?: string; line?: number; name: string }
  const items: Item[] = [{ text: title, size: 44, color: COLORS.white, bold: true, face: titleFace, line: TITLE_LINE, name: 'cover-title' }]
  if (subtitleMatch) items.push({ text: cleanMarkdownText(subtitleMatch[1]), size: 22, color: COLORS.lightBlue, name: 'subtitle' })
  if (locationLine) items.push({ text: cleanMarkdownText(locationLine), size: 16, color: COLORS.white, name: 'place' })
  if (dateLine) items.push({ text: cleanMarkdownText(dateLine), size: 16, color: COLORS.white, name: 'date' })
  const rowsOf = (it: Item, cs: number) => rowsFor((lineCount(it.text, it.size, spanW(cs), !!it.bold) * it.size * (it.line ?? LINE)) / 72)
  const totalAt = (cs: number) => items.reduce((n, it) => n + rowsOf(it, cs), 0)
  const cs = totalAt(10) <= ROWS - 3 ? 10 : COLS
  const total = totalAt(cs)
  let r = Math.max(2, ROWS - 1 - total)
  if (r + total > ROWS - 1) buildWarnings.push(`Cover: title and details are too long for the cover; shorten the title`)
  for (const it of items) r = gridText(slide, it.text, { c: 0, cs, r, ...it })

  // Logos: FASTR white wordmark top left (row 1), any partner wordmark beside
  // it, the GFF lockup on the last row. Heights are whole rows; widths follow
  // each logo's shape.
  let x = colX(0)
  const logoH = spanH(1)
  for (const img of data.images) {
    if (isBackgroundImage(img)) continue
    const imgPath = resolveImagePath(img.path)
    if (!imgPath) continue
    const aspect = pictureAspect(imgPath)
    if (/GFF_Logo/i.test(img.path)) {
      addSlideImage(slide, { path: imgPath, x: colX(0), y: rowY(ROWS - 1), w: logoH * aspect, h: logoH, objectName: 'logo-gff' } as any)
    } else if (/FASTR.*White|UsefulData/i.test(img.path)) {
      const h = logoH
      addSlideImage(slide, { path: imgPath, x, y: rowY(0), w: h * aspect, h, objectName: 'logo' } as any)
      // The next logo starts on the next column edge.
      let c = 0
      while (c < COLS && colX(c) < x + h * aspect + COL_GAP - 1e-6) c++
      x = colX(Math.min(c, COLS - 1))
    }
  }
}

// Section divider: deep green (or the theme's background), title white and
// left-aligned on the grid, an optional icon above it, the presenter below.
function buildSectionSlide(pptx: PptxGenJS, data: ParsedSlide): void {
  const slide = pptx.addSlide()
  addBackground(slide, data, COLORS.green900)
  const title = cleanMarkdownText(data.headers[0]?.text || 'Section')

  const icon = data.images.find(img => isDecorativeIcon(img) && !isBackgroundImage(img))
  const iconPath = icon ? resolveImagePath(icon.path) : null
  if (iconPath) {
    const h = spanH(3)
    addSlideImage(slide, { path: iconPath, x: colX(0), y: rowY(1), w: h * pictureAspect(iconPath), h, objectName: 'icon' } as any)
  }
  let r = gridText(slide, title, { c: 0, cs: 10, r: 5, size: 40, color: COLORS.white, bold: true,
    face: titleFace, line: TITLE_LINE, name: 'section-title' })

  const presenterPara = data.paragraphs.find(p => /^\*?(Presented by|Présenté par|Apresentado por)\s+/i.test(p))
  if (presenterPara) {
    r = gridText(slide, cleanMarkdownText(presenterPara.replace(/^\*|\*$/g, '').trim()),
      { c: 0, cs: 9, r: r + 1, size: 18, color: COLORS.lightBlue, name: 'presenter' })
  }
}

// Break: what kind of break, the duration large, and when the session resumes,
// centered across all twelve columns. No lime rule, no capitals.
function buildBreakSlide(pptx: PptxGenJS, data: ParsedSlide): void {
  const slide = pptx.addSlide()
  const dark = currentTheme.breakStyle === 'dark'
  if (dark) addBackground(slide, data, COLORS.green900)
  else slide.background = { color: COLORS.paper2 }

  const kindMatch = data.raw.match(/<div class="kind">([\s\S]*?)<\/div>/i)
  const backMatch = data.raw.match(/<div class="back">([\s\S]*?)<\/div>/i)
  const kind = kindMatch ? cleanMarkdownText(kindMatch[1]) : ''
  const big = cleanMarkdownText(data.headers[0]?.text || 'Break')
  let back = backMatch ? cleanMarkdownText(backMatch[1]) : ''
  if (!backMatch) {
    const resumeMatch = data.raw.match(/resume at\s*\**(\d{1,2}:\d{2})/i)
    if (resumeMatch) back = `We resume at ${resumeMatch[1]}`
  }
  const ink = dark ? COLORS.white : COLORS.green900
  const soft = dark ? COLORS.lightBlue : COLORS.darkGreen
  let r = 3
  if (kind) r = gridText(slide, kind.charAt(0).toUpperCase() + kind.slice(1).toLowerCase(),
    { c: 0, cs: 12, r, size: 22, color: soft, bold: true, align: 'center', name: 'kind' })
  r = gridText(slide, big, { c: 0, cs: 12, r, size: 96, color: ink, bold: true, face: titleFace,
    line: 1.05, align: 'center', name: 'duration' })
  if (back) gridText(slide, back, { c: 0, cs: 12, r: r + 1, size: 22, color: dark ? COLORS.white : COLORS.ink, align: 'center', name: 'resume' })
}

// Agenda: a table whose columns are whole grid columns (time 2, session 7,
// facilitator 3; or time 2, session 10). Rows take whole modules; a long day
// continues on the next slide with the header repeated.
function buildAgendaSlide(pptx: PptxGenJS, data: ParsedSlide): void {
  const rawTitle = data.headers[0]?.text || 'Workshop agenda'
  const table = data.table || []
  if (!table.length) { newWhiteSlide(pptx, rawTitle); return }
  // Drop columns with nothing under the header (e.g. no facilitators named).
  const keep = table[0].map((_, k) => table.slice(1).some(row => cleanMarkdownText(row[k] || '').trim()))
  const tbl = table.map(row => row.filter((_, k) => keep[k]))
  const n = tbl[0].length
  const spans = n === 3 ? [2, 7, 3] : n === 2 ? [2, 10] : Array(n).fill(0).map((_, k) => k < n - 1 ? Math.floor(COLS / n) : COLS - Math.floor(COLS / n) * (n - 1))
  const colW = spans.map((c, k) => spanW(c) + (k < spans.length - 1 ? COL_GAP : 0))
  const size = TYPE.small
  // A table keeps its own even step: every line of text is one step, the
  // same for every row (a secondary rhythm inside the grid's body rows).
  const step = (size * LINE) / 72
  const pad = CELL_PAD.t + CELL_PAD.b + 0.06
  const rowH = (row: string[], header: boolean) => {
    const lines = Math.max(1, ...row.map((c, k) => lineCount(cleanMarkdownText(c), size, colW[k] - CELL_PAD.l - CELL_PAD.r, header || /^\*\*.*\*\*$/.test(c.trim()))))
    return lines * step + pad
  }
  const header = tbl[0]
  const body = tbl.slice(1)
  const paginate = (capH: number) => {
    const out: string[][][] = []
    let cur: string[][] = [], used = rowH(header, true)
    for (const row of body) {
      const h = rowH(row, false)
      if (cur.length && used + h > capH + 1e-6) { out.push(cur); cur = []; used = rowH(header, true) }
      cur.push(row); used += h
    }
    if (cur.length || !out.length) out.push(cur)
    return out
  }
  let pages = paginate(spanH(ZONE.bodyRows))
  // A day that needs two slides is shared evenly between them, so the second
  // is not left with two or three rows.
  if (pages.length > 1) {
    let lo = 0, hi = spanH(ZONE.bodyRows)
    for (let k = 0; k < 30; k++) { const mid = (lo + hi) / 2; if (paginate(mid).length === pages.length) hi = mid; else lo = mid }
    pages = paginate(hi)
  }
  if (pages.length > 1) buildWarnings.push(`"${cleanMarkdownText(rawTitle).slice(0, 60)}": agenda continues over ${pages.length} slides`)
  const isBreak = (row: string[]) => /\b(break|lunch|pause|déjeuner|almoço|intervalo|café|coffee)\b/i.test(row.map(cleanMarkdownText).join(' '))
  pages.forEach((rows, k) => {
    const slide = newWhiteSlide(pptx, pages.length > 1 ? `${rawTitle} (${k + 1}/${pages.length})` : rawTitle)
    const all = [header, ...rows]
    const tableRows = all.map((row, rIdx) => row.map((c, cIdx) => ({
      text: cleanMarkdownText(c),
      options: {
        fontSize: size, fontFace: bodyFace, lineSpacing: size * LINE,
        color: rIdx === 0 ? COLORS.green900 : cIdx === 0 ? COLORS.darkGreen : isBreak(row) ? COLORS.ink2 : COLORS.ink,
        bold: rIdx === 0 || /^\*\*.*\*\*$/.test(c.trim()),
        valign: 'top', margin: [CELL_PAD.t, CELL_PAD.r, CELL_PAD.b, CELL_PAD.l],
        border: rIdx === 0 ? TABLE_BORDER_HEADER : TABLE_BORDER,
      },
    }))) as any
    slide.addTable(tableRows, {
      x: colX(0), y: rowY(ZONE.bodyRow), w: spanW(COLS), colW,
      rowH: all.map((row, rIdx) => rowH(row, rIdx === 0)), border: TABLE_BORDER, autoPage: false,
    } as any)
  })
}

// ── Column content: text blocks and table rows, drawn through the grid flow ──

interface ColItem { type: 'bullet' | 'paragraph' | 'header' | 'table_row'; text: string; cells?: string[]; isHeader?: boolean }

// Reads a column (or slide body) written in markdown into items.
function readColumnItems(content: string): ColItem[] {
  const items: ColItem[] = []
  let tableRow = 0
  for (const line of content.split('\n')) {
    const t = line.trim()
    if (!t) { tableRow = 0; continue }
    if (/^<\/?[\w]+[^>]*>$/.test(t) || t.startsWith('![') || t.startsWith('<img')) continue
    if (t.startsWith('|') && t.endsWith('|')) {
      if (/^\|[\s\-:|]+\|$/.test(t)) { tableRow++; continue }
      items.push({ type: 'table_row', text: '', cells: t.replace(/^\||\|$/g, '').split('|').map(c => cleanMarkdownText(c.trim())), isHeader: tableRow === 0 })
      tableRow++
      continue
    }
    tableRow = 0
    const h = t.match(/^#{1,6}\s+(.+)$/) || t.match(/^\*\*([^*]+)\*\*$/)
    if (h) { items.push({ type: 'header', text: cleanMarkdownText(h[1]) }); continue }
    const b = t.match(/^(?:[-*•◦▪►▸‣⁃]|\d+\.)\s+(.+)$/)
    if (b) { items.push({ type: 'bullet', text: b[1] }); continue }
    items.push({ type: 'paragraph', text: t.replace(/^>\s*/, '') })
  }
  return items
}

function toFlowItems(items: ColItem[]): FlowItem<ColItem>[] {
  return items.map(i => i.type === 'table_row'
    ? { kind: 'row' as const, cells: i.cells || [], header: !!i.isHeader }
    : { kind: 'text' as const, block: { kind: i.type as TextBlock['kind'], text: i.text }, src: i })
}

function colRuns(items: ColItem[], colors?: { text: string; header: string }): PptxGenJS.TextProps[] {
  const textColor = colors?.text ?? COLORS.ink
  const headerColor = colors?.header ?? COLORS.darkGreen
  const runs: PptxGenJS.TextProps[] = []
  for (const i of items) {
    if (i.type === 'header') {
      runs.push({ text: cleanMarkdownText(i.text), options: { fontSize: TYPE.subhead, fontFace: bodyFace, color: headerColor, bold: true, breakLine: true, lineSpacing: TYPE.subhead * LINE, paraSpaceAfter: SPACE.header, paraSpaceBefore: runs.length ? SPACE.beforeHeader : 0 } })
    } else if (i.type === 'bullet') {
      const r = parseInlineFormatting(i.text, { fontSize: TYPE.body, fontFace: bodyFace, color: textColor, lineSpacing: TYPE.body * LINE, paraSpaceAfter: SPACE.bullet })
      r[0].options = { ...r[0].options, bullet: { indent: BULLET_INDENT_PT } } as any
      runs.push(...r)
    } else {
      runs.push(...parseInlineFormatting(i.text, { fontSize: TYPE.body, fontFace: bodyFace, color: textColor, lineSpacing: TYPE.body * LINE, paraSpaceAfter: SPACE.paragraph }))
    }
  }
  return runs
}

/** Draws one page of a flow at column c0 from row r0: text in `textColsN`
 *  columns, tables across `cols`. Returns the row after the last segment. */
function drawSegments(slide: PptxGenJS.Slide, segs: FlowSegment<ColItem>[], c0: number, cols: number, r0: number,
  textColsN: number = cols, colors?: { text: string; header: string }): number {
  let r = r0
  for (const seg of segs) {
    if (seg.kind === 'text') {
      slide.addText(colRuns(seg.items.map(x => x.src), colors), {
        ...cell(c0, Math.min(cols, textColsN), r, seg.rows), margin: 0, valign: 'top', objectName: 'body',
      } as any)
      r += seg.rows
    } else {
      const rows = [...(seg.header ? [seg.header] : []), ...seg.rows]
      const tableRows = rows.map((row, k) => row.map(c => ({
        text: c,
        options: {
          fontSize: TYPE.small, fontFace: bodyFace, lineSpacing: TYPE.small * LINE,
          color: k === 0 && seg.header ? COLORS.deepGreen : colors?.text ?? COLORS.ink,
          bold: k === 0 && !!seg.header,
          border: k === 0 && seg.header ? TABLE_BORDER_HEADER : TABLE_BORDER,
          margin: [CELL_PAD.t, CELL_PAD.r, CELL_PAD.b, CELL_PAD.l],
          valign: 'top',
        },
      }))) as any
      const n = rows[0]?.length || 1
      slide.addTable(tableRows, {
        x: colX(c0), y: rowY(r), w: spanW(cols), colW: Array(n).fill(spanW(cols) / n),
        rowH: seg.modules.map(m => m * MODULE), border: TABLE_BORDER, autoPage: false,
      } as any)
      r += seg.modules.reduce((a, b) => a + b, 0)
    }
  }
  return r
}

const hasTable = (items: ColItem[]) => items.some(i => i.type === 'table_row')

function buildTableSlide(pptx: PptxGenJS, data: ParsedSlide): void {
  const rawTitle = data.headers[0]?.text || 'Table'
  const title = cleanMarkdownText(rawTitle)
  // Body text first, then the table, flowed down the full width.
  const items: ColItem[] = data.content.map(c => ({
    type: (c.type === 'header' && c.level ? 'header' : c.type === 'bullet' ? 'bullet' : 'paragraph') as ColItem['type'],
    text: c.text,
  }))
  ;(data.table || []).forEach((row, k) => items.push({ type: 'table_row', text: '', cells: row.map(c => cleanMarkdownText(c)), isHeader: k === 0 }))
  let { pages, overflow } = flow(toFlowItems(items), COLS, ZONE.bodyRows, ZONE.bodyRows, textCols(TYPE.body))
  // Over two or more slides: the smallest row budget that needs no more
  // slides, so the rows are shared out and the last slide is not nearly empty.
  for (let cap = ZONE.bodyRows - 1; pages.length > 1 && cap >= 1; cap--) {
    const f = flow(toFlowItems(items), COLS, cap, cap, textCols(TYPE.body))
    if (f.pages.length > pages.length || f.overflow) break
    pages = f.pages
  }
  if (pages.length > 1) buildWarnings.push(`"${title.slice(0, 60)}": too long for one slide; split over ${pages.length} slides`)
  if (overflow) buildWarnings.push(`"${title.slice(0, 60)}": one item is too long for a slide; shorten it`)
  const pics = data.images.filter(img => !isBackgroundImage(img)).map(img => resolveImagePath(img.path)).filter(Boolean) as string[]
  ;(pages.length ? pages : [[]]).forEach((segs, k) => {
    const slide = newWhiteSlide(pptx, pages.length > 1 ? `${rawTitle} (${k + 1}/${pages.length})` : rawTitle)
    const r = drawSegments(slide, segs, 0, COLS, ZONE.bodyRow, textCols(TYPE.body))
    // Pictures in the rows left on the last slide, in equal whole-column groups.
    const left = ZONE.bodyRow + ZONE.bodyRows - r
    if (k === pages.length - 1 && pics.length && left >= 2) {
      const per = Math.floor(COLS / Math.min(4, pics.length))
      pics.slice(0, 4).forEach((p, i) => {
        const b = pictureInColumns(pictureAspect(p), i * per, per, rowY(r), spanH(left))
        if (b) addPicture(slide, p, b)
      })
    }
  })
}

function buildTwoColumnSlide(pptx: PptxGenJS, data: ParsedSlide): void {
  const rawTitle = data.headers[0]?.text || ''
  const title = cleanMarkdownText(rawTitle)
  if (!data.columns) { newWhiteSlide(pptx, rawTitle); return }

  // Intro text before the columns: on top, text width, whole rows.
  const colDivIndex = data.raw.search(/<div\s+class="(?:columns|split|output-layout|panel-layout|columns-text-left|columns-image-right)/)
  const intro = colDivIndex > 0 ? data.raw.substring(0, colDivIndex).split('\n').map(l => l.trim())
    .filter(l => l && !/^(#|---|<|marp:|theme:|paginate:)/.test(l)).join(' ') : ''
  const introRows = intro ? Math.min(3, rowsFor(textHeight([{ kind: 'paragraph', text: intro }], TYPE.body, spanW(textCols(TYPE.body))))) : 0

  // Quote or note after the columns: small size, bottom rows.
  const afterMatch = data.raw.match(/<\/div>\s*<\/div>\s*(?:<\/div>)?\s*\n+([\s\S]+?)(?:<!--|$)/)
  const after = afterMatch ? afterMatch[1].split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('<'))
    .map(l => l.replace(/^>\s*/, '')).filter(Boolean).join('\n') : ''
  const isQuote = /> "|> \*"|> —/.test(data.raw)
  const noteRows = after ? Math.min(3, rowsFor(textHeight([{ kind: 'paragraph', text: after }], TYPE.small, spanW(COLS)))) : 0

  const r0 = ZONE.bodyRow + introRows
  const rows = ZONE.bodyRows - introRows - noteRows

  const decorate = (slide: PptxGenJS.Slide) => {
    if (intro) slide.addText(parseInlineFormatting(intro, { fontSize: TYPE.body, fontFace: bodyFace, color: COLORS.ink, lineSpacing: TYPE.body * LINE }), {
      ...cell(0, textCols(TYPE.body), ZONE.bodyRow, introRows), margin: 0, valign: 'top', objectName: 'intro',
    } as any)
    if (after) slide.addText(parseInlineFormatting(after, {
      fontSize: TYPE.small, fontFace: bodyFace, color: isQuote ? COLORS.darkGreen : COLORS.ink, italic: isQuote, lineSpacing: TYPE.small * LINE,
    }), { ...cell(0, COLS, r0 + rows, noteRows), margin: 0, valign: 'top', objectName: 'note' } as any)
  }

  const readCol = (content: string) => {
    const m = content.match(/!\[[^\]]*\]\(([^)]+)\)/)
    return { img: m ? resolveImagePath(m[1].split(/\s/)[0]) : null, items: readColumnItems(content) }
  }
  const left = readCol(data.columns.left)
  const right = readCol(data.columns.right)
  const fitsIn = (items: ColItem[], cols: number) => {
    const f = flow(toFlowItems(items), cols, rows, rows)
    return f.pages.length <= 1 && !f.overflow
  }

  // Columns that cannot sit side by side: each gets its own slide(s), one
  // after the other (text is never shrunk).
  const oneAfterOther = () => {
    // Text only: the left column then the right, flowed through 6-column text
    // columns, two to a slide.
    if (!left.img && !right.img && !hasTable(left.items) && !hasTable(right.items)) {
      const half = COLS / 2
      // Every column uses the first slide's height, so the second column there
      // stays clear of the note at the bottom.
      const first = flow(toFlowItems(left.items.concat(right.items)), half, rows, ZONE.bodyRows, half, 2)
      const chunks: FlowSegment<ColItem>[][] = first.pages
      const slides: FlowSegment<ColItem>[][][] = []
      for (let i = 0; i < chunks.length; i += 2) slides.push(chunks.slice(i, i + 2))
      if (slides.length > 1) buildWarnings.push(`"${title.slice(0, 60)}": columns did not fit side by side; split over ${slides.length} slides`)
      if (first.overflow) buildWarnings.push(`"${title.slice(0, 60)}": one item is too long for a slide; shorten it`)
      slides.forEach((pair, k) => {
        const slide = newWhiteSlide(pptx, slides.length > 1 ? `${rawTitle} (${k + 1}/${slides.length})` : rawTitle)
        if (k === 0) decorate(slide)
        pair.forEach((segs, j) => drawSegments(slide, segs, j * half, half, k === 0 ? r0 : ZONE.bodyRow))
      })
      return
    }
    const parts: Array<{ img?: string; segs?: FlowSegment<ColItem>[]; wide?: boolean }> = []
    for (const c of [left, right]) {
      if (c.img) { parts.push({ img: c.img }); continue }
      const wide = hasTable(c.items)
      const f = flow(toFlowItems(c.items), COLS, rows, ZONE.bodyRows, textCols(TYPE.body))
      f.pages.forEach(segs => parts.push({ segs, wide }))
      if (f.overflow) buildWarnings.push(`"${title.slice(0, 60)}": one item is too long for a slide; shorten it`)
    }
    buildWarnings.push(`"${title.slice(0, 60)}": columns did not fit side by side; split over ${parts.length} slides`)
    parts.forEach((part, k) => {
      const slide = newWhiteSlide(pptx, `${rawTitle} (${k + 1}/${parts.length})`)
      if (k === 0) decorate(slide)
      const top = k === 0 ? r0 : ZONE.bodyRow
      const avail = k === 0 ? rows : ZONE.bodyRows
      if (part.img) {
        const p = pictureInColumns(pictureAspect(part.img), 0, COLS, rowY(top), spanH(avail), true)
        if (p) addPicture(slide, part.img, p)
      } else drawSegments(slide, part.segs!, 0, COLS, top, textCols(TYPE.body))
    })
  }

  const drawCol = (slide: PptxGenJS.Slide, c: typeof left, c0: number, cols: number, colors?: { text: string; header: string }) => {
    if (c.img) {
      const p = pictureInColumns(pictureAspect(c.img), c0, cols, rowY(r0), spanH(rows))
      if (p) addPicture(slide, c.img, p)
    } else {
      const f = flow(toFlowItems(c.items), cols, rows, rows)
      if (f.pages[0]) drawSegments(slide, f.pages[0], c0, cols, r0, cols, colors)
    }
  }

  // Split panel: deep-green panel over columns 9-12, running to the right and
  // bottom edges (a colour block may bleed), with its text on the grid inside.
  if (data.raw.includes('class="split-panel"')) {
    if ((!left.img && !fitsIn(left.items, 7)) || (!right.img && !fitsIn(right.items, 4))) { oneAfterOther(); return }
    const slide = newWhiteSlide(pptx, rawTitle)
    decorate(slide)
    const px = colX(8) - COL_GAP / 2
    const py = rowY(r0) - ROW_GAP / 2
    slide.addShape('rect', { x: px, y: py, w: SLIDE_W - px, h: 7.5 - py, fill: { color: COLORS.deepGreen }, line: { type: 'none' }, objectName: 'panel' } as any)
    drawCol(slide, left, 0, 7)
    drawCol(slide, right, 8, 4, { text: COLORS.white, header: COLORS.lime })
    return
  }

  // One picture and one text column: the picture gets the most columns (5 to 8)
  // that still let the text fit.
  if (!!left.img !== !!right.img) {
    const pic = left.img ? left : right
    const txt = left.img ? right : left
    const aspect = pictureAspect(pic.img!)
    let best: { p: number; area: number } | null = null
    for (const p of [5, 6, 7, 8]) {
      if (!fitsIn(txt.items, COLS - p)) continue
      const b = pictureInColumns(aspect, 0, p, rowY(r0), spanH(rows))
      const area = b ? b.w * b.h : 0
      if (!best || area > best.area) best = { p, area }
    }
    if (!best) { oneAfterOther(); return }
    const slide = newWhiteSlide(pptx, rawTitle)
    decorate(slide)
    const p = best.p
    drawCol(slide, pic, left.img ? 0 : COLS - p, p)
    drawCol(slide, txt, left.img ? p : 0, COLS - p)
    return
  }

  // Two text columns (7/5 for the wider-text layout), or two pictures.
  const lc = data.raw.includes('class="columns-text-left"') ? 7 : 6
  const rc = COLS - lc
  if ((!left.img && !fitsIn(left.items, lc)) || (!right.img && !fitsIn(right.items, rc))) { oneAfterOther(); return }
  const slide = newWhiteSlide(pptx, rawTitle)
  decorate(slide)
  drawCol(slide, left, 0, lc)
  drawCol(slide, right, lc, rc)
}

function buildImageSlide(pptx: PptxGenJS, data: ParsedSlide): void {
  const img = data.images.find(i => !isIconImage(i))
  layoutBody(pptx, data, img ? resolveImagePath(img.path) : null)
}

type Block = TextBlock & { src: ParsedSlide['content'][number] }

// Body text as blocks, for measuring.
function textBlocks(data: ParsedSlide): Block[] {
  return data.content.map(c => ({
    kind: (c.type === 'header' && c.level ? 'header' : c.type === 'bullet' ? 'bullet' : 'paragraph') as TextBlock['kind'],
    text: c.text.includes('**') ? c.text : cleanMarkdownText(c.text),
    src: c,
  }))
}

// Text runs at one body size. Subheads use the subhead size.
function textRuns(items: ParsedSlide['content'], body: number): PptxGenJS.TextProps[] {
  const runs: PptxGenJS.TextProps[] = []
  for (const item of items) {
    if (item.type === 'header' && item.level) {
      runs.push({
        text: cleanMarkdownText(item.text),
        options: {
          fontSize: TYPE.subhead, fontFace: bodyFace, color: COLORS.darkGreen, lineSpacing: TYPE.subhead * LINE,
          bold: true, breakLine: true, paraSpaceAfter: SPACE.header, paraSpaceBefore: runs.length ? SPACE.beforeHeader : 0,
        },
      })
    } else if (item.type === 'bullet') {
      runs.push({
        text: cleanMarkdownText(item.text),
        options: {
          fontSize: body, fontFace: bodyFace, color: COLORS.ink, lineSpacing: body * LINE,
          bullet: { indent: BULLET_INDENT_PT }, breakLine: true, paraSpaceAfter: SPACE.bullet,
        },
      })
    } else {
      runs.push(...parseInlineFormatting(item.text, {
        fontSize: body, fontFace: bodyFace, color: COLORS.ink, lineSpacing: body * LINE, paraSpaceAfter: SPACE.paragraph,
      }))
    }
  }
  return runs
}

function pictureAspect(imgPath: string): number {
  try {
    const d = imageSize(imgPath)
    if (d.width && d.height) return d.width / d.height
  } catch { /* fall through */ }
  return 16 / 9
}

function addBodyText(slide: PptxGenJS.Slide, items: ParsedSlide['content'], body: number, box: Box,
  align?: 'center'): void {
  slide.addText(textRuns(items, body), {
    ...box, margin: 0, valign: 'top', align, objectName: 'body',
  } as any)
}

function addPicture(slide: PptxGenJS.Slide, imgPath: string, b: Box): void {
  addSlideImage(slide, { path: imgPath, x: b.x, y: b.y, w: b.w, h: b.h, objectName: 'picture' } as any)
  // A screenshot or a picture with a white edge would melt into the white
  // slide: a very thin black outline shows where it ends.
  if (needsOutline(imgPath)) {
    slide.addShape('rect', {
      x: b.x, y: b.y, w: b.w, h: b.h, fill: { type: 'none' } as any,
      line: { color: '000000', width: 0.5 }, objectName: 'picture-outline',
    } as any)
  }
}

const outlineCache = new Map<string, boolean>()
function needsOutline(imgPath: string): boolean {
  if (outlineCache.has(imgPath)) return outlineCache.get(imgPath)!
  let r = /[\\/]screenshots[\\/]/.test(imgPath)
  if (!r && /\.png$/i.test(imgPath)) {
    try { r = whiteBorderShare(fs.readFileSync(imgPath)) >= 0.85 } catch { r = false }
  }
  outlineCache.set(imgPath, r)
  return r
}

/** Share of a PNG's border pixels that are white or near white (transparent
 *  counts as white: it shows the white slide). 8-bit, non-interlaced PNGs
 *  only; anything else returns 0. */
export function whiteBorderShare(buf: Buffer): number {
  if (buf.readUInt32BE(0) !== 0x89504e47) return 0
  let pos = 8, w = 0, h = 0, depth = 0, type = 0, interlace = 0
  let palette: Buffer | null = null, trns: Buffer | null = null
  const idat: Buffer[] = []
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos), kind = buf.toString('ascii', pos + 4, pos + 8)
    const data = buf.subarray(pos + 8, pos + 8 + len)
    if (kind === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); depth = data[8]; type = data[9]; interlace = data[12] }
    else if (kind === 'PLTE') palette = data
    else if (kind === 'tRNS') trns = data
    else if (kind === 'IDAT') idat.push(data)
    else if (kind === 'IEND') break
    pos += 12 + len
  }
  const channels = ({ 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 } as Record<number, number>)[type]
  if (depth !== 8 || interlace || !channels || !w || !h) return 0
  const raw = zlib.inflateSync(Buffer.concat(idat))
  const stride = w * channels
  const px = Buffer.alloc(stride * h)
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, dst = y * stride
    for (let i = 0; i < stride; i++) {
      const a = i >= channels ? px[dst + i - channels] : 0
      const up = y ? px[dst - stride + i] : 0
      const ul = y && i >= channels ? px[dst - stride + i - channels] : 0
      let v = raw[src + i]
      if (f === 1) v += a
      else if (f === 2) v += up
      else if (f === 3) v += (a + up) >> 1
      else if (f === 4) { const p = a + up - ul, pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - ul); v += pa <= pb && pa <= pc ? a : pb <= pc ? up : ul }
      px[dst + i] = v & 255
    }
  }
  const white = (x: number, y: number) => {
    const o = y * stride + x * channels
    let r: number, g: number, b: number, al = 255
    if (type === 3) { const k = px[o]; r = palette![k * 3]; g = palette![k * 3 + 1]; b = palette![k * 3 + 2]; if (trns && k < trns.length) al = trns[k] }
    else if (type === 0 || type === 4) { r = g = b = px[o]; if (type === 4) al = px[o + 1] }
    else { r = px[o]; g = px[o + 1]; b = px[o + 2]; if (type === 6) al = px[o + 3] }
    return al < 16 || (r >= 235 && g >= 235 && b >= 235)
  }
  let n = 0, k = 0
  for (let x = 0; x < w; x++) { n += 2; k += +white(x, 0) + +white(x, h - 1) }
  for (let y = 1; y < h - 1; y++) { n += 2; k += +white(0, y) + +white(w - 1, y) }
  return k / n
}

/** A Deck Builder diagram: the title, then the diagram as native shapes
 *  across the body (all columns, all body rows). */
function buildDiagramSlide(pptx: PptxGenJS, data: ParsedSlide): void {
  const slide = newWhiteSlide(pptx, data.headers[0]?.text || '')
  addDiagram(pptx, slide, data.diagram!, cell(0, COLS, ZONE.bodyRow, ZONE.bodyRows), bodyFace)
}

function newWhiteSlide(pptx: PptxGenJS, title: string): PptxGenJS.Slide {
  const slide = pptx.addSlide()
  slide.background = { color: COLORS.paper2 }
  if (title) addHeaderBar(slide, title)
  return slide
}

/** Builds one white slide (or more, when the text needs splitting) with the
 *  body on the grid: text at a fixed size and at most one picture, in whole
 *  columns, starting at row `r0` (the body row, or lower under an icon). */
function layoutBody(pptx: PptxGenJS, data: ParsedSlide, imgPath: string | null,
  opts: { first?: PptxGenJS.Slide; r0?: number; centerText?: boolean } = {}): void {
  const rawTitle = data.headers[0]?.text || ''
  const title = cleanMarkdownText(rawTitle)
  const first = opts.first ?? newWhiteSlide(pptx, rawTitle)
  const r0 = opts.r0 ?? ZONE.bodyRow
  const rows = ZONE.bodyRow + ZONE.bodyRows - r0
  const blocks = textBlocks(data)

  if (imgPath && blocks.length) {
    const aspect = pictureAspect(imgPath)
    const plan = planTextPicture(blocks, aspect)
    if (plan.fits && r0 === ZONE.bodyRow) {
      addBodyText(first, data.content, TYPE.body, plan.text)
      addPicture(first, imgPath, plan.picture)
      return
    }
    // Too much text to sit with the picture: the picture gets this slide and
    // the text follows on the next ones.
    const pic = pictureInColumns(aspect, 0, COLS, rowY(r0), spanH(rows), true)
    if (pic) addPicture(first, imgPath, pic)
    buildWarnings.push(`"${title.slice(0, 60)}": text and picture did not fit on one slide; the text continues on the next slide`)
    placeText(pptx, blocks, ZONE.bodyRow, ZONE.bodyRows, null, rawTitle, 2)
    return
  }
  if (imgPath) {
    const pic = pictureInColumns(pictureAspect(imgPath), 0, COLS, rowY(r0), spanH(rows), true)
    if (pic) addPicture(first, imgPath, pic)
    return
  }
  if (blocks.length) placeText(pptx, blocks, r0, rows, first, rawTitle, 1, opts.centerText)
}

// Text alone. One column of at most 75 characters a line when it fits; when it
// does not, two 6-column text columns on the same slide (a bigger module);
// only when two columns are full does it go on to more slides. Text is never
// shrunk. With `slide` given, the first part goes there; later slides repeat
// the title with "(n/total)".
function placeText(pptx: PptxGenJS, blocks: Block[], r0: number, rows: number,
  slide: PptxGenJS.Slide | null, rawTitle: string, startPage: number, centerText?: boolean): void {
  const title = cleanMarkdownText(rawTitle)
  const size = bodySizeFor(blocks)
  const cols = textCols(size)
  const single = splitBlocks(blocks, size, cols, rows) as Block[][]

  // Two subhead groups that do not fit one column: any lead text across the
  // top, then one group per half-width column, on one slide.
  if (single.length > 1) {
    const firstHead = blocks.findIndex(x => x.kind === 'header')
    const heads = blocks.map((x, i) => x.kind === 'header' ? i : -1).filter(i => i >= 0)
    if (firstHead >= 0 && heads.length === 2) {
      const lead = blocks.slice(0, firstHead)
      const groups = [blocks.slice(heads[0], heads[1]), blocks.slice(heads[1])]
      const leadRows = lead.length ? rowsFor(textHeight(lead, size, spanW(cols))) : 0
      const half = COLS / 2
      const groupRows = groups.map(g => rowsFor(textHeight(g, size, spanW(half))))
      const gap = lead.length ? 1 : 0
      if (leadRows + gap + Math.max(...groupRows) <= rows) {
        const target = slide ?? newWhiteSlide(pptx, rawTitle)
        if (lead.length) addBodyText(target, lead.map(x => x.src), size, cell(0, cols, r0, leadRows))
        groups.forEach((g, j) => addBodyText(target, g.map(x => x.src), size,
          cell(j * half, half, r0 + leadRows + gap, groupRows[j])))
        return
      }
      // Too long for one slide: the lead with the first group, then the
      // second group, each in one column on its own slide.
      const parts = [[...lead, ...groups[0]], groups[1]]
      const need = parts.map(g => rowsFor(textHeight(g, size, spanW(cols))))
      if (need[0] <= rows && need[1] <= ZONE.bodyRows) {
        buildWarnings.push(`"${title.slice(0, 60)}": text too long for one slide; split over 2 slides`)
        parts.forEach((g, k) => {
          const target = k === 0 ? (slide ?? newWhiteSlide(pptx, `${rawTitle} (1/2)`)) : newWhiteSlide(pptx, `${rawTitle} (2/2)`)
          addBodyText(target, g.map(x => x.src), size, cell(0, cols, k === 0 ? r0 : ZONE.bodyRow, need[k]))
        })
        return
      }
    }
  }

  // Each slide holds one column, or two half-width columns.
  let slides: Block[][][]
  if (single.length === 1) slides = [[single[0]]]
  else {
    const half = COLS / 2
    const chunks = splitBlocks(blocks, size, half, rows) as Block[][]
    slides = []
    for (let i = 0; i < chunks.length; i += 2) slides.push(chunks.slice(i, i + 2))
  }
  const total = slides.length + startPage - 1
  if (slides.length > 1 && startPage === 1) {
    buildWarnings.push(`"${title.slice(0, 60)}": text too long for one slide; split over ${slides.length} slides`)
  }
  slides.forEach((parts, k) => {
    const onFirst = k === 0 && slide !== null
    const target = onFirst ? slide! : newWhiteSlide(pptx, total > 1 ? `${rawTitle} (${startPage + k}/${total})` : rawTitle)
    const top = onFirst ? r0 : ZONE.bodyRow
    const avail = onFirst ? rows : ZONE.bodyRows
    const w = parts.length === 1 && single.length === 1 ? cols : COLS / 2
    parts.forEach((part, j) => {
      const h = textHeight(part, size, spanW(w))
      if (h > spanH(avail) + 1e-6) buildWarnings.push(`"${title.slice(0, 60)}": one paragraph is too long for a slide; shorten it`)
      addBodyText(target, part.map(b => b.src), size, cell(j * (COLS / 2), w, top, Math.min(avail, rowsFor(h))),
        centerText ? 'center' : undefined)
    })
  })
}

function buildContentSlide(pptx: PptxGenJS, data: ParsedSlide): void {
  const first = newWhiteSlide(pptx, data.headers[0]?.text || '')
  const decorativeIcon = data.images.find(img => !isBackgroundImage(img) && isDecorativeIcon(img))
  const contentImages = data.images.filter(img => !isBackgroundImage(img) && !isDecorativeIcon(img))
  let r0: number = ZONE.bodyRow
  let iconRendered = false

  // A small icon or badge: whole rows high, on the first column under the title
  // (centred when it is alone on the slide).
  if (decorativeIcon) {
    const iconPath = resolveImagePath(decorativeIcon.path)
    if (iconPath) {
      const aspect = pictureAspect(iconPath)
      const hm = decorativeIcon.alt.match(/h:(\d+)/)
      const wm = decorativeIcon.alt.match(/w:(\d+)/)
      const wanted = hm ? +hm[1] / 96 : wm ? (+wm[1] / 96) / aspect : 1.0
      const alone = data.content.length === 0 && contentImages.length === 0
      const rows = alone ? 4 : Math.min(3, rowsFor(wanted))
      const h = spanH(rows)
      const w = h * aspect
      const x = alone ? (SLIDE_W - w) / 2 : M
      addSlideImage(first, { path: iconPath, x, y: rowY(r0), w, h, objectName: 'icon' } as any)
      r0 += rows
      iconRendered = true
    }
  }

  let imgPath: string | null = null
  for (const img of contentImages) {
    imgPath = resolveImagePath(img.path)
    if (imgPath) break
  }
  const onlyShortParagraphs = data.content.every(c => c.type === 'paragraph') && data.paragraphs.length <= 2
  layoutBody(pptx, data, imgPath, { first, r0, centerText: iconRendered && !imgPath && onlyShortParagraphs })
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN GENERATOR
// ═══════════════════════════════════════════════════════════════════════════════

export async function generatePPTX(
  markdown: string,
  config: WorkshopConfig,
  outputPath: string
): Promise<{ warnings: string[] }> {
  buildWarnings = []
  currentTheme = getThemeSpec((config.workshop as any).theme)
  titleFace = mapFontForPptx(currentTheme.titleFont)
  bodyFace = mapFontForPptx(currentTheme.bodyFont)
  const pptx = new PptxGenJS()

  // Set presentation properties
  pptx.author = config.workshop.facilitators || 'FASTR Team'
  pptx.title = config.workshop.name || 'FASTR Workshop'
  pptx.subject = 'FASTR Workshop Presentation'
  pptx.company = 'Global Financing Facility'

  // Set slide size (16:9)
  pptx.defineLayout({ name: 'FASTR', width: LAYOUT.width, height: LAYOUT.height })
  pptx.layout = 'FASTR'

  // Parse markdown
  const slides = parseMarkdown(markdown)

  // Build slides
  const builders: Record<SlideType, (pptx: PptxGenJS, data: ParsedSlide) => void> = {
    title: buildTitleSlide,
    agenda: buildAgendaSlide,
    break: buildBreakSlide,
    section: buildSectionSlide,
    two_column: buildTwoColumnSlide,
    table: buildTableSlide,
    image: buildImageSlide,
    content: buildContentSlide,
    diagram: buildDiagramSlide,
  }

  const typeCounts: Record<string, number> = {}
  const FITTED = new Set<SlideType>(['content', 'image', 'table', 'two_column', 'agenda'])

  for (let i = 0; i < slides.length; i++) {
    const slideType = detectSlideType(slides[i], i)
    typeCounts[slideType] = (typeCounts[slideType] || 0) + 1

    try {
      const before = ((pptx as any).slides as PptxGenJS.Slide[]).length
      // A title that runs to two lines (allowing for a "(n/total)" suffix)
      // takes three rows; the body starts below it.
      const t = cleanMarkdownText(slides[i].headers[0]?.text || '')
      const tl = t ? lineCount(t + ' (9/9)', TYPE.title, spanW(COLS), true) : 1
      setTitleRows(Math.max(2, rowsFor((tl * TYPE.title * TITLE_LINE) / 72)))
      // Content slides: a trial layout at each text step; keep the largest
      // step that needs the fewest slides.
      let step = 0
      if (FITTED.has(slideType)) {
        let bestN = Infinity
        for (let k = 0; k < TYPE_STEP_COUNT; k++) {
          setTypeStep(k)
          const w = buildWarnings.length
          const n = countSlides(p => builders[slideType](p, slides[i]))
          buildWarnings.length = w
          if (n < bestN) { bestN = n; step = k }
          if (n <= 1) break
        }
        setTypeStep(step)
        if (step > 0) buildWarnings.push(`"${t.slice(0, 60)}": text set at ${TYPE.body} pt to keep it on ${bestN === 1 ? 'one slide' : `${bestN} slides`}`)
      }
      try { builders[slideType](pptx, slides[i]) } finally { setTypeStep(0) }
      const made = ((pptx as any).slides as PptxGenJS.Slide[]).slice(before)

      // Slide chrome (kicker · locator · footer · page number) on every slide
      // the builder made (a long slide may be split); content slides only.
      made.forEach((slide, k) => {
        addChrome(slide, slides[i])
        if (k === 0 && slides[i].presenterNotes) slide.addNotes(slides[i].presenterNotes!)
      })
    } catch (e) {
      console.warn(`Error building slide ${i + 1} (${slideType}):`, e)
      try {
        buildContentSlide(pptx, slides[i])
      } catch {
        // Skip slide
      }
    }
  }

  // Covers, sections and breaks carry no slide number.
  for (const slide of (pptx as any).slides as PptxGenJS.Slide[]) {
    if (!numbered.has(slide)) (slide as any)._slideNumberProps = null
  }

  // Save
  await pptx.writeFile({ fileName: outputPath })

  // pptxgenjs 3.12 leaves the produced .pptx in a state PowerPoint flags as
  // corruption for two reasons we've seen in production:
  //   1. duplicate <p:cNvPr id="N"> on the same slide (a table can collide
  //      with an earlier text/shape — Office insists they be unique per slide)
  //   2. stub parts it never populates: `ppt/embeddings/` and
  //      `ppt/charts/_rels/`. The directories show up as zip entries with
  //      no payload, which PowerPoint flags during strict open. JSZip stores
  //      these as zero-length directory entries — we drop them.
  await sanitizePptx(outputPath)

  // Give every SVG picture a real PNG twin (see fillSvgFallbacks). Must run
  // before the LibreOffice round trip, which keeps only the PNG.
  await fillSvgFallbacks(outputPath)

  // Final pass: LibreOffice round-trip. pptxgenjs occasionally produces XML
  // that PowerPoint flags with "found a problem with content … attempt to
  // repair" — we have not isolated the exact element after deep bisection, but
  // a `soffice --convert-to pptx` re-saves the file in a form PowerPoint
  // accepts without complaint. Best-effort: if soffice isn't installed or the
  // conversion fails, we leave the file as-is (the warning is annoying but
  // doesn't break the deck).
  await libreofficeRoundTrip(outputPath)

  return { warnings: buildWarnings }
}

/**
 * Re-save the .pptx through LibreOffice headless to normalise the XML. This
 * removes the "needs repair" prompt PowerPoint sometimes shows on pptxgenjs
 * output. Side effects: file size grows (LibreOffice's zip is less aggressive
 * about compression) and we spend ~5-10s per export. Worth it for clean opens.
 */
async function libreofficeRoundTrip(pptxPath: string): Promise<void> {
  const { execFile } = await import('child_process')
  const { promisify } = await import('util')
  const execFileP = promisify(execFile)
  try {
    const outDir = path.dirname(pptxPath)
    const tmpStamp = `_rt_${Date.now()}`
    const stagedDir = path.join(outDir, tmpStamp)
    await fs.promises.mkdir(stagedDir, { recursive: true })
    // soffice writes to <outDir>/<basename>.pptx — to avoid overwriting the
    // input mid-read we stage to a sibling dir, then atomically swap in.
    await execFileP(
      'soffice',
      ['--headless', '--convert-to', 'pptx', '--outdir', stagedDir, pptxPath],
      { timeout: 120_000 }
    )
    const staged = path.join(stagedDir, path.basename(pptxPath))
    if (fs.existsSync(staged)) {
      await fs.promises.rename(staged, pptxPath)
      console.log('pptx post-process: LibreOffice round-trip applied')
    }
    await fs.promises.rm(stagedDir, { recursive: true, force: true })
  } catch (e: any) {
    // Don't fail the export over this — the deck still works, user just
    // sees the repair prompt and clicks through.
    console.warn('pptx post-process (libreofficeRoundTrip) skipped:', e?.message || e)
  }
}

/**
 * pptxgenjs stores an SVG picture twice: the SVG (svgBlip, shown by PowerPoint)
 * and a PNG fallback that is only a small placeholder. Keynote, Google Slides
 * and LibreOffice show the fallback, and the LibreOffice round trip keeps only
 * the fallback, so drawings came out as broken-picture boxes. Render each SVG
 * to a real PNG (system fonts, so Poppins where installed) and put it in the
 * fallback's place. Best-effort: on any error the file is left as it was.
 */
export async function fillSvgFallbacks(pptxPath: string): Promise<number> {
  try {
    const zip = await JSZip.loadAsync(await fs.promises.readFile(pptxPath))
    const slideXml = Object.keys(zip.files).filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    const pairs = new Map<string, string>() // png media path -> svg media path
    for (const name of slideXml) {
      const relsName = name.replace('slides/', 'slides/_rels/') + '.rels'
      const rels = await zip.file(relsName)?.async('string')
      const xml = await zip.file(name)?.async('string')
      if (!rels || !xml) continue
      const target = (id: string) => {
        const m = rels.match(new RegExp(`Id="${id}"[^>]*Target="([^"]+)"`)) || rels.match(new RegExp(`Target="([^"]+)"[^>]*Id="${id}"`))
        return m ? path.posix.normalize(path.posix.join('ppt/slides', m[1])) : null
      }
      for (const m of xml.matchAll(/<a:blip r:embed="([^"]+)"[^>]*>(?:(?!<\/a:blip>)[\s\S])*?<asvg:svgBlip[^>]*r:embed="([^"]+)"/g)) {
        const png = target(m[1]); const svg = target(m[2])
        if (png && svg && /\.png$/i.test(png) && /\.svg$/i.test(svg)) pairs.set(png, svg)
      }
    }
    let done = 0
    for (const [png, svg] of pairs) {
      const svgText = await zip.file(svg)?.async('string')
      if (!svgText) continue
      const resvg = new Resvg(svgText, { fitTo: { mode: 'width', value: 2400 }, font: { loadSystemFonts: true, defaultFontFamily: 'Poppins' } })
      zip.file(png, resvg.render().asPng())
      done++
    }
    if (done) {
      await fs.promises.writeFile(pptxPath, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }))
      console.log(`pptx post-process: ${done} svg fallback png(s) rendered`)
    }
    return done
  } catch (e: any) {
    console.warn('pptx post-process (fillSvgFallbacks) skipped:', e?.message || e)
    return 0
  }
}

/**
 * Post-process the produced .pptx to remove issues that make PowerPoint show
 * a "needs repair" prompt:
 *   - duplicate `<p:cNvPr id="N">` values within a single slide (renumbered)
 *   - empty/stub parts pptxgenjs leaves behind in `ppt/embeddings/` and
 *     `ppt/charts/` when those features aren't actually used (dropped)
 *
 * Mutates the file in place. Best-effort: any error is logged and swallowed
 * so a failed post-process can't break export.
 */
async function sanitizePptx(pptxPath: string): Promise<void> {
  try {
    const buf = await fs.promises.readFile(pptxPath)
    const zip = await JSZip.loadAsync(buf)

    // ── 1. Renumber duplicate cNvPr ids ────────────────────────────────
    const slideFiles = Object.keys(zip.files).filter(
      (n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)
    )
    let changedSlides = 0
    for (const name of slideFiles) {
      const file = zip.file(name)
      if (!file) continue
      const raw = await file.async('string')
      // Diagram arrowheads at the size the slide drawing uses (pptxgenjs
      // writes PowerPoint's small default and has no setting for it).
      const xml = raw.replace(/<a:tailEnd type="triangle"\/>/g, '<a:tailEnd type="triangle" w="lg" len="lg"/>')
      const seen = new Set<number>()
      let next = 1
      let mutated = xml !== raw
      const fixed = xml.replace(/<p:cNvPr id="(\d+)"/g, (_m, raw: string) => {
        let id = parseInt(raw, 10)
        if (Number.isNaN(id)) id = next
        if (seen.has(id)) {
          while (seen.has(next)) next++
          id = next
          mutated = true
        }
        seen.add(id)
        if (id >= next) next = id + 1
        return `<p:cNvPr id="${id}"`
      })
      if (mutated) {
        zip.file(name, fixed)
        changedSlides++
      }
    }

    // ── 2. Drop stub parts that pptxgenjs creates but never populates.
    // PowerPoint reads these strictly; an unused chart/embedding dir with no
    // referenced content triggers the repair prompt.
    const stubPatterns = [
      /^ppt\/embeddings(?:\/.*)?$/,
      /^ppt\/charts(?:\/.*)?$/,
    ]
    let droppedParts = 0
    for (const name of Object.keys(zip.files)) {
      if (!stubPatterns.some((re) => re.test(name))) continue
      const entry = zip.files[name]
      // Drop the whole subtree unless it has real referenced content.
      // pptxgenjs only emits these dirs (and an empty `_rels/`) when no chart
      // is actually used. Keep the file only if it's > 0 bytes AND not a dir.
      if (entry.dir) {
        delete zip.files[name]
        droppedParts++
      } else {
        const body = await entry.async('uint8array')
        if (body.byteLength === 0) {
          delete zip.files[name]
          droppedParts++
        }
      }
    }

    // ── 3. Clean SVG media payloads. Lucide-static and similar SVG sources
    // ship with a leading `<!-- @license ... -->` comment BEFORE the root
    // `<svg>` element and with no `<?xml ?>` declaration. PowerPoint's strict
    // SVG part reader flags that as content corruption. Re-write any SVG to
    // start with an XML declaration immediately followed by the `<svg>` root.
    const svgFiles = Object.keys(zip.files).filter((n) =>
      /^ppt\/media\/.*\.svg$/i.test(n)
    )
    let fixedSvgs = 0
    for (const name of svgFiles) {
      const file = zip.file(name)
      if (!file) continue
      const text = await file.async('string')
      const svgStart = text.indexOf('<svg')
      if (svgStart < 0) continue // not a real SVG; leave it
      // Strip everything before <svg>, prepend a clean XML declaration.
      const cleaned = '<?xml version="1.0" encoding="UTF-8"?>\n' + text.slice(svgStart)
      if (cleaned !== text) {
        zip.file(name, cleaned)
        fixedSvgs++
      }
    }

    if (changedSlides > 0 || droppedParts > 0 || fixedSvgs > 0) {
      const out = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
      await fs.promises.writeFile(pptxPath, out)
      const msgs: string[] = []
      if (changedSlides > 0) msgs.push(`renumbered duplicate cNvPr ids on ${changedSlides} slide(s)`)
      if (droppedParts > 0) msgs.push(`dropped ${droppedParts} empty stub part(s)`)
      if (fixedSvgs > 0) msgs.push(`normalised ${fixedSvgs} svg media payload(s)`)
      console.log(`pptx post-process: ${msgs.join(' · ')}`)
    }
  } catch (e) {
    console.warn('pptx post-process (sanitizePptx) failed:', e)
  }
}
