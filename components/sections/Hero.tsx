'use client'
import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { brand } from '@/config/site'
import { gsap, motion, scrollToEl } from '@/lib/scroll'
import { useSelection } from '@/lib/selection'
import { Logo } from '../ui/Logo'

const SERVICES = ['Digital Marketing', 'Performance Marketing', 'Video Editing']

/**
 * LANDING — quiet and premium: the mark, one line, one action. Everything
 * else (what we do, where we are) sits as hairline detail at the edges.
 */
export function Hero() {
  const el = useRef<HTMLElement>(null)
  const { openEnquiry } = useSelection()

  useGSAP(
    () => {
      if (motion.reduced) {
        gsap.set(el.current!.querySelectorAll('.rv'), { opacity: 1 })
        return
      }
      const tl = gsap.timeline({ delay: 0.4 })
      tl.fromTo('.hr-logo', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.8, ease: 'power3.out' })
        .fromTo('.hr-tag', { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power2.out' }, '-=1.0')
        .fromTo('.hr-cta', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, '-=0.7')
        .fromTo('.hr-edge', { opacity: 0 }, { opacity: 1, duration: 1.2, stagger: 0.1 }, '-=0.5')
      gsap.to('.hr-inner', { y: -60, opacity: 0, ease: 'none', scrollTrigger: { trigger: el.current, start: 'top top', end: 'bottom top', scrub: true } })
    },
    { scope: el },
  )

  return (
    <section ref={el} id="about" aria-label="DELWii" className="relative flex min-h-[100svh] flex-col px-6 md:px-12 lg:px-20">
      <div className="hr-inner flex flex-1 flex-col items-center justify-center text-center">
        <h1 className="sr-only">DELWii — {brand.tagline}</h1>
        <Logo className="hr-logo rv w-[min(64vw,420px)]" id="-hero" />
        <p className="hr-tag rv mt-8 font-display text-[9px] font-medium tracking-[0.34em] text-white/45 sm:text-[10px] md:text-[11px] md:tracking-[0.5em]">{brand.tagline.toUpperCase()}</p>

        <div className="mt-14 flex flex-col items-center gap-6 sm:flex-row sm:gap-10">
          <button
            type="button"
            onClick={openEnquiry}
            className="hr-cta rv group relative font-display text-[11px] font-semibold tracking-[0.32em] text-white"
          >
            GET A QUOTE
            <span className="absolute -bottom-2 left-0 h-px w-full origin-left bg-gold transition-transform duration-500 group-hover:scale-x-50" />
          </button>
          <button
            type="button"
            onClick={() => scrollToEl('#process')}
            className="hr-cta rv font-display text-[11px] font-semibold tracking-[0.32em] text-white/45 transition-colors hover:text-white"
          >
            HOW IT WORKS ↓
          </button>
        </div>
      </div>

      {/* hairline edge details */}
      <div className="hr-inner flex items-end justify-center gap-6 border-t md:justify-between border-white/[0.07] py-6 text-[10px] tracking-[0.28em] text-white/35">
        <p className="hr-edge rv font-display">GONDA · UTTAR PRADESH</p>
        <ul className="hr-edge rv hidden gap-8 font-display md:flex">
          {SERVICES.map((s) => (
            <li key={s}>{s.toUpperCase()}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
