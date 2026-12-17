import { workshopAPI } from '../../../lib/api'
import { useWorkshopStore } from '../../stores/workshop'

/** Where a built slide came from (POST /api/export/:id/slides). */
export interface SlideOrigin {
  sourceRef: string
  sourceKind: string
  overridden: boolean
  stale?: boolean
  dayNumber: number
  sessionIndex: number
}

const FRONTMATTER_RE = /^---\r?\n[\s\S]*?\r?\n---\s*/

/** The deck's own copy of a slide, if it has one (a custom slide is its own copy). */
export function copyRef(o: SlideOrigin): string | undefined {
  if (o.sourceKind === 'custom') return o.sourceRef
  const sched: any = useWorkshopStore.getState().currentConfig?.schedule || {}
  return sched[`day${o.dayNumber}`]?.[o.sessionIndex]?.slideOverrides?.[o.sourceRef]
}

/** The slide's Markdown as this deck shows it: its copy, or the library slide. */
export async function loadSlide(workshopId: string, o: SlideOrigin): Promise<string> {
  const res = await workshopAPI.getSlideContent(workshopId, copyRef(o) || o.sourceRef)
  return (res.content || '').replace(FRONTMATTER_RE, '')
}

/** A file name for the deck's copy of a library slide, free in this deck. */
async function copyFilename(workshopId: string, sourceRef: string): Promise<string> {
  let base = `fork_${sourceRef.replace(/[/:]/g, '_')}`
  if (!base.endsWith('.md')) base += '.md'
  const taken = new Set((await workshopAPI.getCustomSlides(workshopId)).map((s: any) => s.filename))
  if (!taken.has(base)) return base
  const stem = base.slice(0, -3)
  for (let i = 2; ; i++) if (!taken.has(`${stem}_${i}.md`)) return `${stem}_${i}.md`
}

/** Saves the slide for this deck only. A library slide is copied on its first
 *  save and the session points at the copy; later saves edit the copy.
 *  Returns 'copied' on that first save. */
export async function saveSlide(workshopId: string, o: SlideOrigin, content: string): Promise<'saved' | 'copied'> {
  const ref = copyRef(o)
  if (ref) {
    await workshopAPI.saveCustomSlide(workshopId, ref.slice('custom_slides/'.length), content)
    return 'saved'
  }
  const name = await copyFilename(workshopId, o.sourceRef)
  await workshopAPI.saveCustomSlide(workshopId, name, content, o.sourceRef)
  useWorkshopStore.getState().setSlideOverride(o.dayNumber, o.sessionIndex, o.sourceRef, `custom_slides/${name}`)
  return 'copied'
}

/** Drops the deck's copy so the library slide shows again. */
export async function useLibraryVersion(workshopId: string, o: SlideOrigin): Promise<void> {
  const ref = copyRef(o)
  if (!ref || o.sourceKind === 'custom') return
  await workshopAPI.deleteCustomSlide(workshopId, ref.slice('custom_slides/'.length))
  useWorkshopStore.getState().removeSlideOverride(o.dayNumber, o.sessionIndex, o.sourceRef)
}
