'use client'
import { useGSAP } from '@gsap/react'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { brand } from '@/config/site'
import { clamp } from '@/lib/math'
import { gsap, motion, scrollToEl } from '@/lib/scroll'
import { useSelection } from '@/lib/selection'
import { heroState } from '../three/heroState'
import { LOGO_STROKE, LOGO_VIEWBOX, LogoDefs, logoDots, logoStrokes } from '../ui/Logo'

const HeroScene = dynamic(() => import('../three/HeroScene'), { ssr: false })

const SERVICES = ['Digital Marketing', 'Performance Marketing', 'Video Editing']

/**
 * LANDING — a short scroll story.
 * Top: a small village at dusk ("Every brand starts small.").
 * A little scroll: the village grows into a lit city, centre outward.
 * Then DELWii rises from a gold line, the dots land, the tagline and actions follow.
 */
export function Hero() {
  const el = useRef<HTMLElement>(null)
  const { openEnquiry } = useSelection()
  const [running, setRunning] = useState(true)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setRunning(e.isIntersecting))
    io.observe(el.current!)
    return () => io.disconnect()
  }, [])

  useGSAP(
    () => {
      const root = el.current!
      if (motion.reduced) {
        heroState.p = 1
        gsap.set(root.querySelectorAll('.rv'), { opacity: 1 })
        gsap.set('.hr-rise', { y: 0, yPercent: 0 })
        gsap.set('.hr-dot', { opacity: 1, y: 0 })
        gsap.set('.hr-before', { opacity: 0 })
        return
      }
      // on load: the village fades up out of black
      gsap.fromTo('.hr-scene', { opacity: 0 }, { opacity: 1, duration: 1.6, ease: 'power2.out', delay: 0.2 })
      gsap.fromTo('.hr-before > *', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.15, ease: 'power3.out', delay: 0.8 })

      gsap.set('.hr-rise', { y: 0, yPercent: 160 })
      gsap.set('.hr-dot', { opacity: 0, y: -70 })
      gsap.set('.hr-line', { scaleX: 0, opacity: 0 })

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.2,
          onUpdate: (self) => {
            heroState.p = clamp(self.progress / 0.58)
          },
          onRefresh: (self) => {
            heroState.p = clamp(self.progress / 0.58)
          },
        },
      })
      tl.to('.hr-before', { opacity: 0, y: -30, duration: 0.12 }, 0.04)
        .to('.hr-shade', { opacity: 1, duration: 0.16 }, 0.48)
        .to('.hr-line', { opacity: 1, scaleX: 1, duration: 0.1, ease: 'power3.inOut' }, 0.52)
        .to('.hr-rise', { yPercent: 0, duration: 0.12, ease: 'power3.out' }, 0.57)
        .to('.hr-dot', { opacity: 1, y: 0, duration: 0.07, stagger: 0.025, ease: 'bounce.out' }, 0.67)
        .to('.hr-line', { scaleX: 3, opacity: 0, duration: 0.1 }, 0.7)
        .fromTo('#hr-sheen', { attr: { x1: -700, x2: -250 } }, { attr: { x1: 2300, x2: 2750 }, duration: 0.14, ease: 'power2.inOut' }, 0.7)
        .fromTo('.hr-tag', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.07 }, 0.74)
        .fromTo('.hr-cta', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.07, stagger: 0.025 }, 0.79)
        .fromTo('.hr-edge', { opacity: 0 }, { opacity: 1, duration: 0.07, stagger: 0.025 }, 0.84)
        .to({}, { duration: 0.08 }, 0.92)
      return () => {
        heroState.p = 0
      }
    },
    { scope: el },
  )

  return (
    <section ref={el} id="about" aria-label="DELWii" className="relative h-[280svh] bg-black [html.rm_&]:h-auto">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden px-6 md:px-12 lg:px-20">
        {/* 3D village → city */}
        <div className="hr-scene absolute inset-0" aria-hidden>
          <HeroScene running={running} />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_36%_at_50%_45%,rgba(0,0,0,.7),rgba(0,0,0,.2)_60%,transparent)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-black" />
        {/* deepens behind the mark once it arrives, so the city never fights the text */}
        <div className="hr-shade pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_42%_34%_at_50%_47%,rgba(0,0,0,.92),rgba(0,0,0,.55)_55%,rgba(0,0,0,.1))] opacity-0 [html.rm_&]:opacity-100" />

        {/* village caption */}
        <div className="hr-before pointer-events-none absolute inset-x-0 top-[16%] z-30 text-center [html.rm_&]:hidden">
          <p className="font-display text-[10px] font-semibold tracking-[0.4em] text-gold">GONDA</p>
          <p className="display mt-4 text-[clamp(28px,4.4vw,60px)]">Every brand starts small.</p>
          <p className="mt-10 font-display text-[10px] font-semibold tracking-[0.36em] text-white/50">SCROLL TO GROW ↓</p>
        </div>

        <div className="relative z-30 flex flex-1 flex-col items-center justify-center text-center">
          <h1 className="sr-only">DELWii — {brand.tagline}</h1>
          <div className="relative w-[min(64vw,420px)]">
            <div className="overflow-hidden pb-[2px]">
              <svg viewBox={LOGO_VIEWBOX} className="hr-rise block w-full overflow-visible" role="img" aria-label="DELWii">
                <LogoDefs id="-hero" />
                <defs>
                  <linearGradient id="hr-sheen" gradientUnits="userSpaceOnUse" x1="-700" y1="0" x2="-250" y2="0">
                    <stop offset="0" stopColor="#F6DFA0" stopOpacity="0" />
                    <stop offset="0.5" stopColor="#F6DFA0" stopOpacity="0.95" />
                    <stop offset="1" stopColor="#F6DFA0" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <g fill="none" stroke="#fff" strokeWidth={LOGO_STROKE} strokeLinejoin="miter" strokeMiterlimit={6}>
                  {logoStrokes.map((s, i) => (
                    <path key={i} d={s.d} clipPath={s.clip ? `url(#${s.clip}-hero)` : undefined} />
                  ))}
                </g>
                <g fill="none" stroke="url(#hr-sheen)" strokeWidth={LOGO_STROKE} strokeLinejoin="miter" strokeMiterlimit={6}>
                  {logoStrokes.map((s, i) => (
                    <path key={i} d={s.d} clipPath={s.clip ? `url(#${s.clip}-hero)` : undefined} />
                  ))}
                </g>
              </svg>
            </div>
            <svg viewBox={LOGO_VIEWBOX} className="pointer-events-none absolute inset-x-0 top-0 w-full overflow-visible" aria-hidden>
              {logoDots.map((d, i) => (
                <rect key={i} className="hr-dot" x={d.x} y={d.y} width={LOGO_STROKE} height={LOGO_STROKE} fill="#D6AD3D" />
              ))}
            </svg>
            <span className="hr-line absolute -bottom-px left-0 h-px w-full origin-center bg-gradient-to-r from-transparent via-gold to-transparent opacity-0" aria-hidden />
          </div>

          <p className="hr-tag rv mt-8 font-display text-[9px] font-medium tracking-[0.34em] text-white/60 sm:text-[10px] md:text-[11px] md:tracking-[0.5em]">{brand.tagline.toUpperCase()}</p>

          <div className="mt-14 flex flex-col items-center gap-6 sm:flex-row sm:gap-10">
            <button type="button" onClick={openEnquiry} className="hr-cta rv group relative font-display text-[11px] font-semibold tracking-[0.32em] text-white">
              GET A QUOTE
              <span className="absolute -bottom-2 left-0 h-px w-full origin-left bg-gold transition-transform duration-500 group-hover:scale-x-50" />
            </button>
            <button
              type="button"
              onClick={() => scrollToEl('#process')}
              className="hr-cta rv font-display text-[11px] font-semibold tracking-[0.32em] text-white/55 transition-colors hover:text-white"
            >
              HOW IT WORKS ↓
            </button>
          </div>
        </div>

        <div className="relative z-30 flex items-end justify-center gap-6 border-t border-white/[0.08] py-6 text-[10px] tracking-[0.28em] text-white/45 md:justify-between">
          <p className="hr-edge rv font-display">GONDA · UTTAR PRADESH</p>
          <ul className="hr-edge rv hidden gap-8 font-display md:flex">
            {SERVICES.map((s) => (
              <li key={s}>{s.toUpperCase()}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
