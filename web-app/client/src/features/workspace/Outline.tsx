import { forwardRef, useEffect, useState } from 'react'
import { ChevronDown, GripVertical, MoreHorizontal, Plus } from 'lucide-react'
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { formatMinutes, isFixed, slideTitle, type OutlineDay, type OutlineSession } from './outlineModel'

export interface OutlineLabels {
  outline: string
  day: string
  starts: string
  sessionsCount: string
  untitled: string
  moreActions: string
  moveUp: string
  moveDown: string
  moveToDay: string
  remove: string
  dragHint: string
  /** Screen reader lines while dragging; {x} is the session, {y} the other one. */
  dragPicked: string
  dragOver: string
  dragDropped: string
  dragCancelled: string
  addContent: string
  addDay: string
}

interface Props {
  days: OutlineDay[]
  /** Current session and slide (-1: the session has no slides). */
  current: { sessionId: string; slide: number } | null
  onSelect: (sessionId: string, slide: number) => void
  /** null when the deck cannot be changed (locked). */
  onMove: ((s: OutlineSession, toDay: number, toIdx: number) => void) | null
  onRemove: ((s: OutlineSession) => void) | null
  /** Opens Add content for a day; null when the deck is locked. */
  onAddContent: ((day: number) => void) | null
  /** Adds a day at the end; null when the deck is locked. */
  onAddDay: (() => void) | null
  /** A session just added: shown highlighted for a moment. */
  flashId?: string | null
  labels: OutlineLabels
}

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-fastr-secondary'

export const Outline = forwardRef<HTMLElement, Props>(function Outline({ days, current, onSelect, onMove, onRemove, onAddContent, onAddDay, flashId, labels }, ref) {
  const [openDays, setOpenDays] = useState<Set<number>>(new Set([1]))
  const [menuFor, setMenuFor] = useState<string | null>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  const sessions = days.flatMap(d => d.sessions)
  const currentSession = current ? sessions.find(s => s.id === current.sessionId) : undefined

  // The day holding the current position is always open.
  useEffect(() => {
    const d = currentSession?.day
    if (d && !openDays.has(d)) setOpenDays(prev => new Set(prev).add(d))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSession?.day])

  useEffect(() => {
    if (!menuFor) return
    const close = () => setMenuFor(null)
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('click', close)
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('click', close); window.removeEventListener('keydown', onKey) }
  }, [menuFor])

  const toggleDay = (d: number) => setOpenDays(prev => {
    const n = new Set(prev)
    if (n.has(d)) n.delete(d); else n.add(d)
    return n
  })

  const nameOf = (id: unknown) => {
    const s = sessions.find(x => x.id === id)
    return s ? s.name || labels.untitled : ''
  }
  const say = (line: string, a: unknown, b?: unknown) => line.replace('{x}', nameOf(a)).replace('{y}', nameOf(b))

  const onDragEnd = (e: DragEndEvent) => {
    if (!onMove || !e.over || e.active.id === e.over.id) return
    const from = sessions.find(s => s.id === e.active.id)
    const to = sessions.find(s => s.id === e.over!.id)
    if (from && to) onMove(from, to.day, to.index)
  }

  return (
    <nav ref={ref} aria-label={labels.outline} className="h-full bg-white border-r border-fastr-rule overflow-y-auto">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
        accessibility={{
          announcements: {
            onDragStart: ({ active }) => say(labels.dragPicked, active.id),
            onDragOver: ({ active, over }) => (over ? say(labels.dragOver, active.id, over.id) : undefined),
            onDragEnd: ({ active, over }) => (over ? say(labels.dragDropped, active.id, over.id) : say(labels.dragCancelled, active.id)),
            onDragCancel: ({ active }) => say(labels.dragCancelled, active.id),
          },
        }}
      >
        {days.map(day => {
          const open = openDays.has(day.day)
          return (
            <section key={day.day} className="border-b border-fastr-rule">
              <div className="flex items-start">
              <button type="button" onClick={() => toggleDay(day.day)} aria-expanded={open} className={`flex-1 min-w-0 flex items-start gap-2 pl-4 pr-2 py-3 text-left hover:bg-fastr-light-warm ${FOCUS}`}>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2 min-w-0">
                    <span className="font-display font-semibold text-[17px] text-fastr-primary-dark whitespace-nowrap">{labels.day} {day.day}</span>
                    {day.title && <span className="truncate text-body-sm text-fastr-primary-dark">{day.title}</span>}
                  </span>
                  <span className="block text-caption text-slate-600">{labels.starts} {day.start}{open ? '' : ` · ${day.sessions.length} ${labels.sessionsCount}`}</span>
                </span>
                <ChevronDown className={`mt-1.5 w-4 h-4 text-slate-500 transition-transform ${open ? '' : '-rotate-90'}`} aria-hidden />
              </button>
              {onAddContent && (
                <button type="button" onClick={() => onAddContent(day.day)}
                  className={`mt-2.5 mr-3 flex-shrink-0 inline-flex items-center gap-1 min-h-[32px] px-2.5 rounded-md bg-fastr-primary text-white text-caption font-semibold hover:bg-fastr-primary-dark ${FOCUS} focus-visible:ring-offset-1`}>
                  <Plus className="w-3.5 h-3.5" aria-hidden />{labels.addContent}
                </button>
              )}
              </div>
              {open && (
                <SortableContext items={day.sessions.map(s => s.id)} strategy={verticalListSortingStrategy}>
                  <ol className="list-none m-0 p-0 pb-2">
                    {day.sessions.map(s => (
                      <SessionRow
                        key={s.id}
                        s={s}
                        days={days}
                        here={currentSession?.id === s.id}
                        flash={flashId === s.id}
                        currentSlide={currentSession?.id === s.id ? current!.slide : null}
                        menuOpen={menuFor === s.id}
                        onToggleMenu={() => setMenuFor(m => (m === s.id ? null : s.id))}
                        onSelect={onSelect}
                        onMove={onMove}
                        onRemove={onRemove}
                        labels={labels}
                      />
                    ))}
                  </ol>
                </SortableContext>
              )}
            </section>
          )
        })}
      </DndContext>
      {onAddDay && (
        <div className="px-4 py-4">
          <button type="button" onClick={onAddDay}
            className={`inline-flex items-center gap-1 min-h-[36px] px-3 rounded-md border border-fastr-primary text-body-sm font-semibold text-fastr-primary-dark hover:bg-fastr-light ${FOCUS}`}>
            <Plus className="w-4 h-4" aria-hidden />{labels.addDay}
          </button>
        </div>
      )}
    </nav>
  )
})

interface RowProps {
  s: OutlineSession
  days: OutlineDay[]
  here: boolean
  flash: boolean
  currentSlide: number | null
  menuOpen: boolean
  onToggleMenu: () => void
  onSelect: Props['onSelect']
  onMove: Props['onMove']
  onRemove: Props['onRemove']
  labels: OutlineLabels
}

function SessionRow({ s, days, here, flash, currentSlide, menuOpen, onToggleMenu, onSelect, onMove, onRemove, labels }: RowProps) {
  const movable = !!onMove && !isFixed(s.type)
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: s.id, disabled: !movable })
  const name = s.name || labels.untitled
  const daySessions = days.find(d => d.day === s.day)?.sessions || []
  const canUp = movable && s.index > 0 && !isFixed(daySessions[s.index - 1]?.type)
  const canDown = movable && s.index < daySessions.length - 1 && !isFixed(daySessions[s.index + 1]?.type)

  const onRowKey = (e: React.KeyboardEvent) => {
    if (!e.altKey || !onMove) return
    if (e.key === 'ArrowUp' && canUp) { e.preventDefault(); onMove(s, s.day, s.index - 1) }
    if (e.key === 'ArrowDown' && canDown) { e.preventDefault(); onMove(s, s.day, s.index + 1) }
  }

  const item = (label: string, act: () => void, danger = false) => (
    <button type="button" role="menuitem" onClick={e => { e.stopPropagation(); onToggleMenu(); act() }}
      className={`w-full text-left px-4 py-2 text-body-sm hover:bg-fastr-light ${danger ? 'text-[#C53030]' : 'text-fastr-ink'}`}>
      {label}
    </button>
  )

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`group relative transition-colors duration-700 motion-reduce:transition-none ${flash ? 'bg-[#FFF4CC]' : here ? 'bg-fastr-light' : ''} ${here ? 'border-l-[3px] border-fastr-secondary' : 'border-l-[3px] border-transparent'} ${isDragging ? 'z-10 bg-white outline outline-1 outline-fastr-rule' : ''}`}
    >
      <div className="flex items-stretch">
        <span className="w-[13px] flex-shrink-0 flex items-center justify-center">
          {movable && (
            <button
              {...attributes}
              {...listeners}
              ref={setActivatorNodeRef}
              type="button"
              tabIndex={-1}
              aria-hidden
              title={labels.dragHint}
              className="w-4 h-6 -ml-[3px] flex items-center justify-center text-slate-400 opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing"
            >
              <GripVertical className="w-3.5 h-3.5" />
            </button>
          )}
        </span>
        <button
          type="button"
          onClick={() => onSelect(s.id, s.slides.length ? 0 : -1)}
          onKeyDown={onRowKey}
          aria-current={here && currentSlide === -1 ? 'true' : undefined}
          aria-keyshortcuts={movable ? 'Alt+ArrowUp Alt+ArrowDown' : undefined}
          className={`flex-1 min-w-0 grid grid-cols-[48px_minmax(0,1fr)_auto] gap-2 items-baseline pr-1 py-2 text-left text-body-sm hover:bg-fastr-light/60 ${FOCUS}`}
        >
          <span className="tabular-nums text-slate-600">{s.start}</span>
          <span className={`truncate ${s.module ? 'font-semibold text-fastr-ink' : 'text-slate-800'}`}>{name}</span>
          <span className="tabular-nums text-caption text-slate-600 whitespace-nowrap">{formatMinutes(s.minutes)}</span>
        </button>
        <span className="w-9 flex-shrink-0 flex items-center justify-center">
          {movable && (
            <button
              type="button"
              aria-label={`${labels.moreActions}: ${name}`}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={e => { e.stopPropagation(); onToggleMenu() }}
              className={`w-7 h-7 rounded flex items-center justify-center text-slate-600 hover:bg-white ${FOCUS}`}
            >
              <MoreHorizontal className="w-4 h-4" aria-hidden />
            </button>
          )}
        </span>
      </div>
      {menuOpen && onMove && (
        <div role="menu" onClick={e => e.stopPropagation()} className="absolute right-2 top-9 z-30 w-56 bg-white border border-fastr-rule rounded-md py-1 shadow-elevated">
          {canUp && item(labels.moveUp, () => onMove(s, s.day, s.index - 1))}
          {canDown && item(labels.moveDown, () => onMove(s, s.day, s.index + 1))}
          {days.filter(d => d.day !== s.day).map(d =>
            item(`${labels.moveToDay} ${d.day}`, () => onMove(s, d.day, Number.MAX_SAFE_INTEGER)),
          )}
          {onRemove && <div className="my-1 border-t border-fastr-rule" />}
          {onRemove && item(labels.remove, () => onRemove(s), true)}
        </div>
      )}
      {here && s.slides.length > 0 && (
        <ol className="list-none m-0 pl-[61px] pr-3 pb-2">
          {s.slides.map((sl, i) => {
            const cur = currentSlide === i
            return (
              <li key={sl.id}>
                <button
                  type="button"
                  onClick={() => onSelect(s.id, i)}
                  aria-current={cur ? 'true' : undefined}
                  className={`w-full flex gap-2 px-2 py-1 rounded text-left text-caption focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fastr-secondary ${cur ? 'bg-fastr-primary-dark text-white font-semibold' : 'text-slate-700 hover:bg-white'}`}
                >
                  <span className="tabular-nums w-5 text-right flex-shrink-0">{i + 1}</span>
                  <span className="truncate">{slideTitle(sl.body) || name}</span>
                </button>
              </li>
            )
          })}
        </ol>
      )}
    </li>
  )
}
