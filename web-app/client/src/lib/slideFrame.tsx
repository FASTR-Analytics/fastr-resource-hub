import { useEffect, useRef, useState } from 'react'

/** Slides are drawn at 960 × 540 and scaled to fit. */
export const SLIDE_W = 960
export const SLIDE_H = 540

/** Standalone document for one slide: shared frame CSS + the slide's SVG. */
export function slideDocument(frameCss: string, body: string): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><base href="/"><style>${frameCss}</style></head><body><div class="marpit">${body}</div></body></html>`
}

/**
 * A slide thumbnail that only mounts its iframe while it is near the viewport.
 * A deck has one to two hundred slides; keeping every one live was the main
 * cost of the old Preview screen. Far-away thumbnails show a flat placeholder
 * and release their document when scrolled away.
 */
export function LazySlideFrame({ html, title }: { html: string; title: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') { setNear(true); return }
    const io = new IntersectionObserver(
      entries => entries.forEach(e => setNear(e.isIntersecting)),
      { root: null, rootMargin: '900px 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className="w-full h-full bg-white">
      {near ? (
        <iframe
          srcDoc={html}
          className="pointer-events-none bg-white"
          style={{
            width: SLIDE_W,
            height: SLIDE_H,
            transform: 'scale(calc(var(--slide-zoom, 1) * 0.2083333))',
            transformOrigin: 'top left',
          }}
          title={title}
        />
      ) : (
        <div className="w-full h-full bg-gray-100" aria-hidden />
      )}
    </div>
  )
}

/** One slide scaled to the width of its container, keeping 16:9. With
 *  `lazy`, the slide loads only while it is near the viewport. */
export function SlideFrame({ html, title, lazy }: { html: string; title: string; lazy?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  const [near, setNear] = useState(!lazy)
  useEffect(() => {
    const el = ref.current
    if (!lazy || !el || typeof IntersectionObserver === 'undefined') { setNear(true); return }
    const io = new IntersectionObserver(es => es.forEach(e => setNear(e.isIntersecting)), { rootMargin: '900px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [lazy])
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => setScale(el.clientWidth / SLIDE_W)
    fit()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={ref} className="relative w-full bg-white overflow-hidden" style={{ aspectRatio: `${SLIDE_W} / ${SLIDE_H}` }}>
      {scale > 0 && near && (
        <iframe
          srcDoc={html}
          title={title}
          className="absolute top-0 left-0 border-0 pointer-events-none bg-white"
          style={{ width: SLIDE_W, height: SLIDE_H, transform: `scale(${scale})`, transformOrigin: 'top left' }}
        />
      )}
    </div>
  )
}
