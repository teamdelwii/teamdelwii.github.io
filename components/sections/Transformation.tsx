'use client'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { transformationFinal } from '@/config/site'
import { range } from '@/lib/math'
import { trackSection } from '@/lib/scroll'
import { Logo } from '../ui/Logo'

const TransformationScene = dynamic(() => import('../three/TransformationScene'), { ssr: false })

/**
 * 06 — FROM A BUSINESS TO A BRAND. A full-screen, scroll-scrubbed 3D film.
 * No navigation, cards, paragraphs or buttons while it plays — only the final
 * message and the logo once the camera has pulled back.
 */
export default function Transformation() {
  const el = useRef<HTMLElement>(null)
  const finalEl = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [active, setActive] = useState(false)

  useEffect(() => {
    const section = el.current!
    // mount the WebGL scene a little before it is needed; run it only while on screen
    const near = new IntersectionObserver(([e]) => e.isIntersecting && setMounted(true), { rootMargin: '150% 0px' })
    const on = new IntersectionObserver(([e]) => {
      setActive(e.isIntersecting)
      document.documentElement.dataset.cinema = String(e.isIntersecting)
    })
    near.observe(section)
    on.observe(section)
    const untrack = trackSection('transform', section, (p) => {
      const f = finalEl.current
      if (!f) return
      f.style.opacity = String(range(p, 0.955, 0.985))
      f.style.transform = `translateY(${(1 - range(p, 0.955, 0.99)) * 24}px)`
      // keep the cinema mode flag precise at the pinned edges
      document.documentElement.dataset.cinema = String(p > 0 && p < 1)
    })
    return () => {
      near.disconnect()
      on.disconnect()
      untrack()
      delete document.documentElement.dataset.cinema
    }
  }, [])

  return (
    <section ref={el} id="transformation" aria-label="The DELWii process, from a business to a brand" className="relative h-[1300svh] max-md:h-[1000svh]">
      <div className="pin bg-black">
        {mounted && <TransformationScene active={active} />}
        <div ref={finalEl} className="pointer-events-none absolute inset-x-0 top-[9%] flex flex-col items-center px-6 text-center opacity-0">
          <Logo className="w-[min(46vw,300px)]" id="-film" />
          <p className="display mt-8 text-[clamp(24px,4vw,56px)]">{transformationFinal[0]}</p>
          <p className="mt-3 font-display text-[clamp(12px,1.2vw,15px)] font-semibold tracking-[0.32em] text-gold">{transformationFinal[1]}</p>
        </div>
        <noscript>
          <p className="p-10 text-mute">From a business to a brand — that&apos;s the DELWii process.</p>
        </noscript>
      </div>
    </section>
  )
}
