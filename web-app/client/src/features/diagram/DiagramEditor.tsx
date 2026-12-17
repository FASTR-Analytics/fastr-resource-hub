import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  ReactFlow, ReactFlowProvider, Background, BackgroundVariant, BaseEdge, ConnectionMode, EdgeLabelRenderer, Handle,
  NodeResizer, Position, SelectionMode, useEdgesState, useInternalNode, useNodesState, useReactFlow,
  type Connection, type EdgeProps, type NodeChangeset, type NodeProps,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import './DiagramEditor.css'
import {
  AlignCenterHorizontal, AlignCenterVertical, AlignEndHorizontal, AlignEndVertical, AlignHorizontalSpaceAround,
  AlignStartHorizontal, AlignStartVertical, AlignVerticalSpaceAround, ArrowLeftRight, BringToFront, Circle, Copy,
  Diamond, Loader2, MousePointer2, MoveRight, Redo2, RectangleHorizontal, SendToBack, Square, Trash2, Type, Undo2,
} from 'lucide-react'
import {
  CANVAS, FILLS, FONT, GRID, INK, LINE, TEXT_PX, autoSides, routeEdge, routeMiddle, shapeSvg, sidePoint, textBox,
  diagramToSvg, textColor, textSvg, type Diagram, type DNode, type Fill, type Shape, type Side,
} from '../../../../server/shared/diagram'
import { LAYOUTS, layoutDiagram, type LayoutKind } from '../../../../server/shared/diagramLayouts'
import { t, type TranslationKey, type Language } from '../../i18n/translations'
import { DEFAULT_SIZE, alignTo, fromFlow, newId, nodeOf, toFlow, type ArrowEdge, type ShapeData, type ShapeNode } from './flow'

/** Where the diagram sits on a 960 x 540 slide (measured on the rendered slide). */
const SLIDE = { w: 960, h: 540, padX: 48, titleY: 47, titlePx: 36, titleLh: 41, areaY: 124 }
const SIDES: Side[] = ['top', 'right', 'bottom', 'left']
const POS: Record<Side, Position> = { top: Position.Top, right: Position.Right, bottom: Position.Bottom, left: Position.Left }
const SELECT = '#1FA29C'
const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary focus-visible:ring-offset-1'

type Tool = 'select' | Shape | 'arrow'

interface Ctx {
  editingId: string | null
  arrowFrom: string | null
  setText: (id: string, text: string) => void
  stopEditing: () => void
}
const EditCtx = createContext<Ctx>({ editingId: null, arrowFrom: null, setText: () => {}, stopEditing: () => {} })

// ─── Shapes and arrows on the canvas ───────────────────────────────────────

function ShapeView({ id, data, selected, width, height }: NodeProps<ShapeNode>) {
  const ctx = useContext(EditCtx)
  const w = width ?? DEFAULT_SIZE[data.shape].w
  const h = height ?? DEFAULT_SIZE[data.shape].h
  const n: DNode = { id, x: 0, y: 0, w, h, ...data }
  const editing = ctx.editingId === id
  const box = textBox(n)
  const outline = data.shape === 'text' || (data.border === 'none' && data.fill === 'white')
  return (
    <>
      <NodeResizer isVisible={selected && !editing} minWidth={40} minHeight={32} color={SELECT} handleClassName="dg-resize" />
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="block overflow-visible"
        dangerouslySetInnerHTML={{ __html: shapeSvg(n) + (editing ? '' : textSvg(n)) }} />
      {/* A shape with nothing to see still shows where it is while editing. */}
      {outline && <div className="absolute inset-0 border border-dashed border-[#B8ACA0] pointer-events-none" />}
      {ctx.arrowFrom === id && <div className="absolute -inset-1 border-2 pointer-events-none" style={{ borderColor: SELECT }} />}
      {SIDES.map(s => <Handle key={s} id={s} type="source" position={POS[s]} className="dg-handle" />)}
      {editing && (
        <textarea
          autoFocus
          defaultValue={data.text}
          onFocus={e => e.currentTarget.select()}
          onBlur={e => { ctx.setText(id, e.currentTarget.value); ctx.stopEditing() }}
          onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); e.currentTarget.blur() } e.stopPropagation() }}
          className="nodrag nowheel nopan absolute resize-none bg-transparent border-0 outline-none text-center p-0 overflow-hidden"
          style={{
            left: (w - box.w) / 2, top: (h - box.h) / 2, width: box.w, height: box.h,
            fontFamily: FONT, fontSize: TEXT_PX[data.size], lineHeight: 1.25,
            color: data.shape === 'text' ? INK : textColor(data.fill),
          }}
        />
      )}
    </>
  )
}

function ArrowView({ id, source, target, data, selected }: EdgeProps<ArrowEdge>) {
  const a = useInternalNode<ShapeNode>(source)
  const b = useInternalNode<ShapeNode>(target)
  if (!a || !b) return null
  const box = (n: NonNullable<typeof a>) => ({
    x: n.internals.positionAbsolute.x, y: n.internals.positionAbsolute.y,
    w: n.width ?? n.measured?.width ?? 0, h: n.height ?? n.measured?.height ?? 0,
  })
  const A = box(a), B = box(b)
  const [sa, sb] = autoSides(A as DNode, B as DNode)
  const fs = data?.fromSide ?? sa, ts = data?.toSide ?? sb
  const pts = routeEdge(sidePoint(A, fs), fs, sidePoint(B, ts), ts)
  const path = 'M' + pts.map(p => `${p.x},${p.y}`).join(' L')
  const mid = routeMiddle(pts)
  return (
    <>
      <BaseEdge id={id} path={path} markerEnd={selected ? 'url(#dg-arrow-on)' : 'url(#dg-arrow)'} interactionWidth={16}
        style={{ stroke: selected ? SELECT : LINE, strokeWidth: 2, strokeDasharray: data?.dashed ? '7 5' : undefined }} />
      {data?.label && (
        <EdgeLabelRenderer>
          <div className="nodrag nopan absolute whitespace-nowrap bg-white px-1.5"
            style={{ transform: `translate(-50%,-50%) translate(${mid.x}px,${mid.y}px)`, fontFamily: FONT, fontSize: 14, lineHeight: '22px', color: INK }}>
            {data.label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  )
}

const nodeTypes = { shape: ShapeView }
const edgeTypes = { arrow: ArrowView }

// ─── Small pieces of the side panels ───────────────────────────────────────

function ToolButton({ label, on, onClick, children }: { label: string; on?: boolean; onClick: (e: React.MouseEvent) => void; children: ReactNode }) {
  return (
    <button type="button" title={label} aria-label={label} aria-pressed={on} onClick={onClick}
      className={`w-11 h-11 flex items-center justify-center rounded-sm ${FOCUS} ${on ? 'bg-fastr-primary text-white' : 'text-fastr-ink hover:bg-fastr-light'}`}>
      {children}
    </button>
  )
}

function IconAction({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button type="button" title={label} aria-label={label} onClick={onClick} disabled={disabled}
      className={`w-9 h-9 flex items-center justify-center rounded-sm border border-[#C9BFB4] bg-white text-fastr-ink hover:bg-fastr-light disabled:opacity-40 ${FOCUS}`}>
      {children}
    </button>
  )
}

function Choice<V extends string>({ label, value, options, onChange }: { label: string; value: V | null; options: { v: V; label: string }[]; onChange: (v: V) => void }) {
  return (
    <fieldset className="m-0 p-0 border-0">
      <legend className="mb-1.5 text-body-sm font-semibold text-fastr-ink">{label}</legend>
      <div className="inline-flex border border-[#C9BFB4]">
        {options.map(o => (
          <button key={o.v} type="button" aria-pressed={value === o.v} onClick={() => onChange(o.v)}
            className={`min-h-[32px] px-3 text-body-sm font-semibold ${FOCUS} ${value === o.v ? 'bg-fastr-primary text-white' : 'bg-white text-fastr-ink hover:bg-fastr-light'}`}>
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

/** The one value all selected shapes share, or null. */
function shared<K extends keyof ShapeData>(nodes: ShapeNode[], k: K): ShapeData[K] | null {
  const v = nodes[0]?.data[k]
  return nodes.every(n => n.data[k] === v) ? v : null
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const snap8 = (v: number) => Math.round(v / GRID) * GRID

// ─── The editor ────────────────────────────────────────────────────────────

export interface DiagramEditorProps {
  title: string
  diagram: Diagram
  language: Language
  onSave: (title: string, diagram: Diagram) => Promise<void>
  onClose: () => void
}

export function DiagramEditor(props: DiagramEditorProps) {
  return <ReactFlowProvider><Editor {...props} /></ReactFlowProvider>
}

function Editor({ title: startTitle, diagram, language, onSave, onClose }: DiagramEditorProps) {
  const L = (k: TranslationKey) => t(k, language)
  const start = useMemo(() => toFlow(diagram), [diagram])
  const [nodes, setNodes, onNodesChange] = useNodesState<ShapeNode>(start.nodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState<ArrowEdge>(start.edges)
  const [title, setTitle] = useState(startTitle)
  const [tool, setTool] = useState<Tool>('select')
  const [arrowFrom, setArrowFrom] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { screenToFlowPosition } = useReactFlow()
  const [guides, setGuides] = useState<{ gx?: number; gy?: number }>({})

  // Dragging one shape: it lines up with the edges and middles of the others.
  const onNodesChangeAligned = useCallback((changes: NodeChangeset<ShapeNode>) => {
    const moves = changes.getByType('position').filter(c => c.position)
    if (moves.length === 1) {
      // A drag step, or the drop (which must land where the last step showed).
      const c = moves[0]
      const me = nodes.find(n => n.id === c.id)
      if (me && c.position && (c.dragging || me.dragging)) {
        const box = nodeOf({ ...me, position: c.position })
        // One grid step: the drag moves in grid steps, so anything closer is caught.
        const a = alignTo(box, nodes.filter(n => n.id !== c.id && !n.selected).map(nodeOf), GRID)
        c.position = {
          x: clamp(c.position.x + a.dx, 0, CANVAS.w - box.w),
          y: clamp(c.position.y + a.dy, 0, CANVAS.h - box.h),
        }
        setGuides(c.dragging ? { gx: a.gx, gy: a.gy } : {})
      }
    }
    if (moves.some(c => !c.dragging)) setGuides({})
    onNodesChange(changes)
  }, [nodes, onNodesChange])
  const labelRef = useRef<HTMLInputElement>(null)

  // The slide is drawn as large as the space allows.
  const areaRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  useLayoutEffect(() => {
    const el = areaRef.current
    if (!el) return
    const fit = () => setScale(Math.max(0.4, Math.min((el.clientWidth - 48) / SLIDE.w, (el.clientHeight - 48) / SLIDE.h)))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // ── Undo and redo: a snapshot after each change settles ──
  const snapshot = useCallback((ns: ShapeNode[], es: ArrowEdge[], tt: string) => JSON.stringify({ t: tt, d: fromFlow(ns, es) }), [])
  const initial = useMemo(() => snapshot(start.nodes, start.edges, startTitle), [snapshot, start, startTitle])
  const hist = useRef({ stack: [initial], i: 0 })
  const [, setTick] = useState(0)
  const moving = nodes.some(n => n.dragging || n.resizing)
  const current = useMemo(() => snapshot(nodes, edges, title), [snapshot, nodes, edges, title])
  useEffect(() => {
    if (moving) return
    const id = setTimeout(() => {
      const h = hist.current
      if (current === h.stack[h.i]) return
      h.stack = h.stack.slice(0, h.i + 1).concat(current).slice(-100)
      h.i = h.stack.length - 1
      setTick(x => x + 1)
    }, 200)
    return () => clearTimeout(id)
  }, [current, moving])

  const apply = (s: string) => {
    const { t: tt, d } = JSON.parse(s) as { t: string; d: Diagram }
    const f = toFlow(d)
    setNodes(f.nodes)
    setEdges(f.edges)
    setTitle(tt)
    setEditingId(null)
  }
  const undo = () => { const h = hist.current; if (h.i > 0) { h.i--; apply(h.stack[h.i]); setTick(x => x + 1) } }
  const redo = () => { const h = hist.current; if (h.i < h.stack.length - 1) { h.i++; apply(h.stack[h.i]); setTick(x => x + 1) } }
  const dirty = current !== initial

  // ── Adding and changing ──
  const placed = useRef(0)
  const addShape = (shape: Shape, at?: { x: number; y: number }) => {
    const size = DEFAULT_SIZE[shape]
    const offset = at ? 0 : (placed.current++ % 6) * 16
    const c = at ?? { x: CANVAS.w / 2 + offset, y: CANVAS.h / 2 + offset }
    const id = newId('n')
    const node: ShapeNode = {
      id, type: 'shape', selected: true, width: size.w, height: size.h,
      position: { x: clamp(snap8(c.x) - size.w / 2, 0, CANVAS.w - size.w), y: clamp(snap8(c.y) - size.h / 2, 0, CANVAS.h - size.h) },
      data: { shape, text: '', fill: shape === 'text' ? 'white' : 'paleTeal', size: 'm', border: shape === 'text' ? 'none' : 'thin' },
    }
    setNodes(ns => ns.map((n): ShapeNode => ({ ...n, selected: false })).concat(node))
    setEdges(es => es.map(e => ({ ...e, selected: false })))
    setTool('select')
    setEditingId(id)
  }

  const addArrow = (from: string, to: string, fromSide?: Side, toSide?: Side) => {
    if (from === to) return
    const a = nodes.find(n => n.id === from), b = nodes.find(n => n.id === to)
    if (!a || !b) return
    const [sa, sb] = autoSides(nodeOf(a), nodeOf(b))
    setEdges(es => es.map((e): ArrowEdge => ({ ...e, selected: false })).concat({
      id: newId('e'), type: 'arrow', source: from, target: to, selected: true,
      sourceHandle: fromSide ?? sa, targetHandle: toSide ?? sb, data: { fromSide, toSide },
    }))
    setNodes(ns => ns.map(n => ({ ...n, selected: false })))
  }

  const setText = useCallback((id: string, text: string) => {
    setNodes(ns => ns.map(n => (n.id === id && n.data.text !== text ? { ...n, data: { ...n.data, text } } : n)))
  }, [setNodes])
  const ctx = useMemo<Ctx>(() => ({ editingId, arrowFrom, setText, stopEditing: () => setEditingId(null) }), [editingId, arrowFrom, setText])

  const selNodes = nodes.filter(n => n.selected)
  const selEdges = edges.filter(e => e.selected)
  const patchNodes = (patch: Partial<ShapeData>) =>
    setNodes(ns => ns.map(n => (n.selected ? { ...n, data: { ...n.data, ...patch } } : n)))
  const patchEdge = (id: string, patch: Partial<NonNullable<ArrowEdge['data']>>) =>
    setEdges(es => es.map(e => (e.id === id ? { ...e, data: { ...e.data, ...patch } } : e)))

  const moveSelected = (place: (n: DNode) => { x: number; y: number } | null) =>
    setNodes(ns => ns.map(n => {
      if (!n.selected) return n
      const p = place(nodeOf(n))
      if (!p) return n
      const d = nodeOf(n)
      return { ...n, position: { x: clamp(Math.round(p.x), 0, CANVAS.w - d.w), y: clamp(Math.round(p.y), 0, CANVAS.h - d.h) } }
    }))

  const align = (how: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => {
    const s = selNodes.map(nodeOf)
    const L0 = Math.min(...s.map(n => n.x)), R = Math.max(...s.map(n => n.x + n.w))
    const T = Math.min(...s.map(n => n.y)), B = Math.max(...s.map(n => n.y + n.h))
    moveSelected(n => ({
      left: { x: L0, y: n.y }, right: { x: R - n.w, y: n.y }, center: { x: (L0 + R) / 2 - n.w / 2, y: n.y },
      top: { x: n.x, y: T }, bottom: { x: n.x, y: B - n.h }, middle: { x: n.x, y: (T + B) / 2 - n.h / 2 },
    })[how])
  }

  const spread = (axis: 'x' | 'y') => {
    const size = axis === 'x' ? 'w' : 'h'
    const s = selNodes.map(nodeOf).sort((a, b) => a[axis] - b[axis])
    const first = s[0], last = s[s.length - 1]
    const gap = (last[axis] + last[size] - first[axis] - s.reduce((sum, n) => sum + n[size], 0)) / (s.length - 1)
    const at = new Map<string, number>()
    let p = first[axis]
    for (const n of s) { at.set(n.id, p); p += n[size] + gap }
    moveSelected(n => (axis === 'x' ? { x: at.get(n.id)!, y: n.y } : { x: n.x, y: at.get(n.id)! }))
  }

  const duplicate = () => {
    if (!selNodes.length) return
    const ids = new Map(selNodes.map(n => [n.id, newId('n')]))
    const copies: ShapeNode[] = selNodes.map(n => {
      const d = nodeOf(n)
      return { ...n, id: ids.get(n.id)!, selected: true, dragging: false,
        position: { x: clamp(d.x + 16, 0, CANVAS.w - d.w), y: clamp(d.y + 16, 0, CANVAS.h - d.h) } }
    })
    const edgeCopies: ArrowEdge[] = edges.filter(e => ids.has(e.source) && ids.has(e.target))
      .map(e => ({ ...e, id: newId('e'), source: ids.get(e.source)!, target: ids.get(e.target)!, selected: false }))
    setNodes(ns => ns.map((n): ShapeNode => ({ ...n, selected: false })).concat(copies))
    setEdges(es => es.map((e): ArrowEdge => ({ ...e, selected: false })).concat(edgeCopies))
  }

  const reorder = (front: boolean) => setNodes(ns => {
    const sel = ns.filter(n => n.selected), rest = ns.filter(n => !n.selected)
    return front ? rest.concat(sel) : sel.concat(rest)
  })

  const removeSelected = () => {
    const gone = new Set(selNodes.map(n => n.id))
    setNodes(ns => ns.filter(n => !n.selected))
    setEdges(es => es.filter(e => !e.selected && !gone.has(e.source) && !gone.has(e.target)))
  }

  const reverse = (e: ArrowEdge) => setEdges(es => es.map(x => (x.id !== e.id ? x : {
    ...x, source: x.target, target: x.source, sourceHandle: x.targetHandle, targetHandle: x.sourceHandle,
    data: { ...x.data, fromSide: x.data?.toSide, toSide: x.data?.fromSide },
  })))

  // ── Keys: undo, redo, duplicate, nudge ──
  const keyRef = useRef<(e: KeyboardEvent) => void>()
  keyRef.current = (e: KeyboardEvent) => {
    const el = e.target as HTMLElement
    if (el.closest('input, textarea, select, [contenteditable="true"]')) return
    const mod = e.metaKey || e.ctrlKey
    const k = e.key.toLowerCase()
    // The editor's own undo, not the deck's (App also listens for Cmd+Z).
    if (mod && ['z', 'y', 'd'].includes(k)) { e.preventDefault(); e.stopPropagation() }
    if (mod && k === 'z') { e.shiftKey ? redo() : undo() }
    else if (mod && k === 'y') redo()
    else if (mod && k === 'd') duplicate()
    else if (e.key === 'Escape') { setTool('select'); setArrowFrom(null) }
    else if (e.key === 'Enter' && selNodes.length === 1) { e.preventDefault(); setEditingId(selNodes[0].id) }
    else if (e.key.startsWith('Arrow') && selNodes.length) {
      e.preventDefault()
      const step = e.shiftKey ? GRID : 1
      const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0
      const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0
      moveSelected(n => ({ x: n.x + dx, y: n.y + dy }))
    }
  }
  useEffect(() => {
    const h = (e: KeyboardEvent) => keyRef.current?.(e)
    // Capture: runs before the app's own shortcuts.
    window.addEventListener('keydown', h, true)
    return () => window.removeEventListener('keydown', h, true)
  }, [])

  const close = () => { if (!dirty || confirm(L('dgDiscard'))) onClose() }
  const save = async () => {
    setBusy(true)
    setError('')
    try {
      await onSave(title.trim() || L('newDiagram'), fromFlow(nodes, edges))
    } catch (err: any) {
      setError(err.message || String(err))
      setBusy(false)
    }
  }

  const tools: { tool: Tool; label: TranslationKey; icon: ReactNode }[] = [
    { tool: 'select', label: 'dgSelect', icon: <MousePointer2 className="w-5 h-5" /> },
    { tool: 'rect', label: 'dgRect', icon: <Square className="w-5 h-5" /> },
    { tool: 'rounded', label: 'dgRounded', icon: <RectangleHorizontal className="w-5 h-5" /> },
    { tool: 'diamond', label: 'dgDiamond', icon: <Diamond className="w-5 h-5" /> },
    { tool: 'ellipse', label: 'dgEllipse', icon: <Circle className="w-5 h-5" /> },
    { tool: 'text', label: 'dgText', icon: <Type className="w-5 h-5" /> },
    { tool: 'arrow', label: 'dgArrow', icon: <MoveRight className="w-5 h-5" /> },
  ]
  const fills = Object.keys(FILLS) as Fill[]
  const lang = language === 'fr' ? 'fr' : 'en'
  const thumbs = useMemo(() => Object.fromEntries(LAYOUTS.map(k => [k, diagramToSvg(layoutDiagram(k, undefined, lang))])), [lang])
  /** Replaces the diagram with a starting layout (undo brings it back). */
  const applyLayout = (k: LayoutKind) => {
    const f = toFlow(layoutDiagram(k, undefined, lang))
    setNodes(f.nodes)
    setEdges(f.edges)
    setEditingId(null)
    setTool('select')
  }
  const edge = selNodes.length === 0 && selEdges.length === 1 ? selEdges[0] : null
  const s = scale

  return (
    <div role="dialog" aria-modal="true" aria-label={L('dgCanvas')} className="fixed inset-0 z-50 flex flex-col bg-fastr-light-warm">
      <header className="h-[60px] flex-shrink-0 bg-fastr-primary-dark text-white flex items-center gap-2 px-6">
        <h1 className="m-0 font-display font-semibold text-[18px] leading-tight truncate min-w-0">{L('dgCanvas')}</h1>
        <div className="ml-4 flex items-center gap-1">
          <button type="button" title={L('dgUndo')} aria-label={L('dgUndo')} onClick={undo} disabled={hist.current.i === 0}
            className="w-9 h-9 flex items-center justify-center rounded-sm text-white/90 hover:bg-white/10 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary-light">
            <Undo2 className="w-5 h-5" aria-hidden />
          </button>
          <button type="button" title={L('dgRedo')} aria-label={L('dgRedo')} onClick={redo} disabled={hist.current.i >= hist.current.stack.length - 1}
            className="w-9 h-9 flex items-center justify-center rounded-sm text-white/90 hover:bg-white/10 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary-light">
            <Redo2 className="w-5 h-5" aria-hidden />
          </button>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {error && <span role="alert" className="text-body-sm text-[#FFB09F] mr-2">{error}</span>}
          <button type="button" onClick={close} disabled={busy}
            className="min-h-[32px] px-3 rounded-md text-body-sm font-semibold text-white/90 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary-light">
            {L('cancel')}
          </button>
          <button type="button" onClick={save} disabled={busy}
            className="min-h-[32px] px-3 rounded-md inline-flex items-center gap-1.5 bg-white text-fastr-primary-dark text-body-sm font-semibold hover:bg-fastr-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary-light">
            {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden />}{L('saveChanges')}
          </button>
        </div>
      </header>

      <div className="flex-1 min-h-0 grid grid-cols-[64px_minmax(0,1fr)_288px]">
        <nav aria-label={L('dgTools')} className="bg-white border-r border-fastr-rule flex flex-col items-center gap-1 py-3">
          {tools.map(x => (
            <ToolButton key={x.tool} label={L(x.label)} on={tool === x.tool}
              onClick={e => {
                setArrowFrom(null)
                // From the keyboard, a shape goes straight onto the slide.
                if (e.detail === 0 && x.tool !== 'select' && x.tool !== 'arrow') addShape(x.tool)
                else setTool(tool === x.tool ? 'select' : x.tool)
              }}>
              {x.icon}
            </ToolButton>
          ))}
        </nav>

        <div ref={areaRef} className="min-w-0 min-h-0 flex items-center justify-center overflow-hidden">
          <div className="relative border border-fastr-rule" style={{ width: SLIDE.w * s, height: SLIDE.h * s, background: '#FEF7F1' }}>
            <input
              aria-label={L('dgSlideTitle')}
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="absolute bg-transparent border-0 p-0 outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary"
              style={{
                left: SLIDE.padX * s, top: SLIDE.titleY * s, width: CANVAS.w * s, height: SLIDE.titleLh * s,
                fontFamily: FONT, fontWeight: 700, fontSize: SLIDE.titlePx * s, color: '#00413C',
              }}
            />
            <div className={`absolute dg-canvas ${tool === 'arrow' ? 'dg-arrowing dg-placing' : tool !== 'select' ? 'dg-placing' : ''}`}
              style={{ left: SLIDE.padX * s, top: SLIDE.areaY * s, width: CANVAS.w * s, height: CANVAS.h * s }}>
              <EditCtx.Provider value={ctx}>
                <ReactFlow<ShapeNode, ArrowEdge>
                  nodes={nodes}
                  edges={edges}
                  nodeTypes={nodeTypes}
                  edgeTypes={edgeTypes}
                  onNodesChange={onNodesChangeAligned}
                  onEdgesChange={onEdgesChange}
                  viewport={{ x: 0, y: 0, zoom: s }}
                  onViewportChange={() => {}}
                  minZoom={0.1}
                  maxZoom={4}
                  panOnDrag={false}
                  panOnScroll={false}
                  zoomOnScroll={false}
                  zoomOnPinch={false}
                  zoomOnDoubleClick={false}
                  preventScrolling
                  autoPanOnNodeDrag={false}
                  autoPanOnConnect={false}
                  selectionOnDrag
                  selectionMode={SelectionMode.Partial}
                  nodeExtent={[[0, 0], [CANVAS.w, CANVAS.h]]}
                  snapToGrid
                  snapGrid={[GRID, GRID]}
                  connectionMode={ConnectionMode.Loose}
                  isValidConnection={c => c.source !== c.target}
                  onConnect={(c: Connection) => addArrow(c.source, c.target, (c.sourceHandle as Side) ?? undefined, (c.targetHandle as Side) ?? undefined)}
                  deleteKeyCode={['Backspace', 'Delete']}
                  multiSelectionKeyCode="Shift"
                  onPaneClick={e => {
                    if (tool === 'select' || tool === 'arrow') { setArrowFrom(null); return }
                    addShape(tool, screenToFlowPosition({ x: e.clientX, y: e.clientY }))
                  }}
                  onNodeClick={(_e, n) => {
                    if (tool !== 'arrow') return
                    if (!arrowFrom) setArrowFrom(n.id)
                    else if (arrowFrom !== n.id) { addArrow(arrowFrom, n.id); setArrowFrom(null); setTool('select') }
                  }}
                  onNodeDoubleClick={(_e, n) => setEditingId(n.id)}
                  onEdgeDoubleClick={() => setTimeout(() => labelRef.current?.focus(), 0)}
                  proOptions={{ hideAttribution: true }}
                >
                  <Background variant={BackgroundVariant.Dots} gap={GRID * 2} size={1} color="#D6CCC1" bgColor="transparent" />
                </ReactFlow>
              </EditCtx.Provider>
              {guides.gx !== undefined && <div className="absolute top-0 bottom-0 w-px pointer-events-none" style={{ left: guides.gx * s, background: SELECT }} />}
              {guides.gy !== undefined && <div className="absolute left-0 right-0 h-px pointer-events-none" style={{ top: guides.gy * s, background: SELECT }} />}
            </div>
          </div>
          {/* Arrowheads for the canvas, the same shape as on the slide. */}
          <svg width="0" height="0" className="absolute" aria-hidden>
            <defs>
              <marker id="dg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill={LINE} /></marker>
              <marker id="dg-arrow-on" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill={SELECT} /></marker>
            </defs>
          </svg>
        </div>

        <aside className="bg-white border-l border-fastr-rule overflow-y-auto px-5 py-5 flex flex-col gap-5">
          {selNodes.length > 0 && (
            <>
              <fieldset className="m-0 p-0 border-0">
                <legend className="mb-1.5 text-body-sm font-semibold text-fastr-ink">{L('dgShape')}</legend>
                <div className="flex gap-1">
                  {tools.slice(1, 6).map(x => (
                    <ToolButton key={x.tool} label={L(x.label)} on={shared(selNodes, 'shape') === x.tool} onClick={() => patchNodes({ shape: x.tool as Shape })}>{x.icon}</ToolButton>
                  ))}
                </div>
              </fieldset>
              {shared(selNodes, 'shape') !== 'text' && (
                <fieldset className="m-0 p-0 border-0">
                  <legend className="mb-1.5 text-body-sm font-semibold text-fastr-ink">{L('dgFill')}</legend>
                  <div className="flex flex-wrap gap-1.5">
                    {fills.map(f => {
                      const on = shared(selNodes, 'fill') === f
                      return (
                        <button key={f} type="button" title={L(`dgFill_${f}` as TranslationKey)} aria-label={L(`dgFill_${f}` as TranslationKey)} aria-pressed={on}
                          onClick={() => patchNodes({ fill: f })}
                          className={`w-8 h-8 rounded-sm border ${on ? 'ring-2 ring-offset-2 ring-fastr-primary border-fastr-primary' : 'border-[#C9BFB4]'} ${FOCUS}`}
                          style={{ background: FILLS[f] }} />
                      )
                    })}
                  </div>
                </fieldset>
              )}
              <Choice label={L('dgTextSize')} value={shared(selNodes, 'size')} onChange={v => patchNodes({ size: v })}
                options={[{ v: 's', label: L('dgSmall') }, { v: 'm', label: L('dgMedium') }, { v: 'l', label: L('dgLarge') }]} />
              {shared(selNodes, 'shape') !== 'text' && (
                <Choice label={L('dgBorder')} value={shared(selNodes, 'border')} onChange={v => patchNodes({ border: v })}
                  options={[{ v: 'none', label: L('dgNone') }, { v: 'thin', label: L('dgThin') }, { v: 'thick', label: L('dgThick') }]} />
              )}
              <div>
                <h2 className="m-0 mb-1.5 text-body-sm font-semibold text-fastr-ink">{L('dgArrange')}</h2>
                {selNodes.length >= 2 && (
                  <div className="flex flex-wrap gap-1 mb-1.5">
                    <IconAction label={L('dgAlignLeft')} onClick={() => align('left')}><AlignStartVertical className="w-4 h-4" /></IconAction>
                    <IconAction label={L('dgAlignCenter')} onClick={() => align('center')}><AlignCenterVertical className="w-4 h-4" /></IconAction>
                    <IconAction label={L('dgAlignRight')} onClick={() => align('right')}><AlignEndVertical className="w-4 h-4" /></IconAction>
                    <IconAction label={L('dgAlignTop')} onClick={() => align('top')}><AlignStartHorizontal className="w-4 h-4" /></IconAction>
                    <IconAction label={L('dgAlignMiddle')} onClick={() => align('middle')}><AlignCenterHorizontal className="w-4 h-4" /></IconAction>
                    <IconAction label={L('dgAlignBottom')} onClick={() => align('bottom')}><AlignEndHorizontal className="w-4 h-4" /></IconAction>
                    {selNodes.length >= 3 && <>
                      <IconAction label={L('dgSpaceH')} onClick={() => spread('x')}><AlignHorizontalSpaceAround className="w-4 h-4" /></IconAction>
                      <IconAction label={L('dgSpaceV')} onClick={() => spread('y')}><AlignVerticalSpaceAround className="w-4 h-4" /></IconAction>
                    </>}
                  </div>
                )}
                <div className="flex flex-wrap gap-1">
                  <IconAction label={L('dgDuplicate')} onClick={duplicate}><Copy className="w-4 h-4" /></IconAction>
                  <IconAction label={L('dgFront')} onClick={() => reorder(true)}><BringToFront className="w-4 h-4" /></IconAction>
                  <IconAction label={L('dgBack')} onClick={() => reorder(false)}><SendToBack className="w-4 h-4" /></IconAction>
                  <IconAction label={L('dgDelete')} onClick={removeSelected}><Trash2 className="w-4 h-4" /></IconAction>
                </div>
              </div>
            </>
          )}
          {selNodes.length === 0 && selEdges.length === 0 && (
            <div>
              <h2 className="m-0 mb-2 text-body-sm font-semibold text-fastr-ink">{L('dgLayouts')}</h2>
              <ul className="m-0 p-0 list-none grid grid-cols-2 gap-2">
                {LAYOUTS.map(k => (
                  <li key={k}>
                    <button type="button" onClick={() => applyLayout(k)}
                      className={`w-full text-left border border-[#C9BFB4] rounded-sm bg-white hover:border-fastr-primary hover:bg-fastr-light ${FOCUS}`}>
                      <span className="block p-1.5 bg-[#FEF7F1] pointer-events-none" aria-hidden dangerouslySetInnerHTML={{ __html: thumbs[k] }} />
                      <span className="block px-2 py-1.5 text-body-sm font-semibold text-fastr-ink">{L(`dgLayout_${k}` as TranslationKey)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {edge && (
            <>
              <div>
                <label htmlFor="dg-label" className="block mb-1.5 text-body-sm font-semibold text-fastr-ink">{L('dgLabel')}</label>
                <input id="dg-label" ref={labelRef} maxLength={60} value={edge.data?.label ?? ''} onChange={e => patchEdge(edge.id, { label: e.target.value })}
                  className="w-full min-h-[36px] px-2.5 border border-[#C9BFB4] rounded-sm text-body text-fastr-ink focus:outline-none focus:ring-2 focus:ring-fastr-secondary" />
              </div>
              <Choice label={L('dgLine')} value={edge.data?.dashed ? 'dashed' : 'solid'} onChange={v => patchEdge(edge.id, { dashed: v === 'dashed' })}
                options={[{ v: 'solid', label: L('dgSolid') }, { v: 'dashed', label: L('dgDashed') }]} />
              <div className="flex flex-wrap gap-1">
                <IconAction label={L('dgReverse')} onClick={() => reverse(edge)}><ArrowLeftRight className="w-4 h-4" /></IconAction>
                <IconAction label={L('dgDelete')} onClick={removeSelected}><Trash2 className="w-4 h-4" /></IconAction>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  )
}
