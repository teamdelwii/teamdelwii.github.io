'use client'
import { useEffect, useRef } from 'react'
import { gsap, progress } from '@/lib/scroll'
import { useSelection } from '@/lib/selection'
import { Logo } from './ui/Logo'

/**
 * Minimal top bar. Hidden on first load (logo-only opening) and whenever the
 * transformation film has the screen.
 */
export function Nav() {
  const ref = useRef<HTMLElement>(null)
  const { openEnquiry } = useSelection()

  useEffect(() => {
    let shown = false
    const tick = () => {
      const cinema = document.documentElement.dataset.cinema === 'true'
      const want = (progress.opening ?? 0) > 0.35 && !cinema && (progress.finale ?? 0) <= 0
      if (want === shown || !ref.current) return
      shown = want
      ref.current.dataset.on = String(want)
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  return (
    <header
      ref={ref}
      data-on="false"
      className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-6 py-5 opacity-0 transition-opacity duration-700 data-[on=true]:pointer-events-auto data-[on=true]:opacity-100 md:px-10"
    >
      <a href="#about" aria-label="DELWii — back to top" className="block w-[92px]">
        <Logo id="-nav" />
      </a>
      <button type="button" onClick={openEnquiry} className="font-display text-[11px] font-semibold tracking-[0.28em] text-white/80 transition-colors hover:text-gold">
        LET&apos;S TALK
      </button>
    </header>
  )
}
