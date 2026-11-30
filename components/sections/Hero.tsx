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
  // 3D unavailable (no WebGL / context lost) → light CSS skyline instead
  const [no3d, setNo3d] = useState(false)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setRunning(e.isIntersecting))
    io.observe(el.current!)
    try {
      const c = document.createElement('canvas')
      if (!(c.getContext('webgl2') || c.getContext('webgl'))) setNo3d(true)
    } catch {
      setNo3d(true)
    }
    return () => io.disconnect()
  }, [])

  useGSAP(
    () => {
      const root = el.current!
      // The growth story is driven by the visitor's own scroll, so it runs on every
      // device — including phones with "reduce / remove animations" switched on.
      if (!motion.reduced) {
        gsap.fromTo('.hr-scene', { opacity: 0 }, { opacity: 1, duration: 1.6, ease: 'power2.out', delay: 0.2 })
        gsap.fromTo('.hr-before > *', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.15, ease: 'power3.out', delay: 0.8 })
      }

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
            root.style.setProperty('--grow', heroState.p.toFixed(3))
          },
          onRefresh: (self) => {
            heroState.p = clamp(self.progress / 0.58)
            root.style.setProperty('--grow', heroState.p.toFixed(3))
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
    <section ref={el} id="about" aria-label="DELWii" className="hero-track relative bg-black">
      <div className="hero-pin sticky top-0 flex flex-col overflow-hidden px-6 md:px-12 lg:px-20">
        {/* 3D village → city */}
        <div className="hr-scene absolute inset-0" aria-hidden>
          {no3d ? <CssCity /> : <HeroScene running={running} onFail={() => setNo3d(true)} />}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_36%_at_50%_45%,rgba(0,0,0,.7),rgba(0,0,0,.2)_60%,transparent)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-black" />
        {/* deepens behind the mark once it arrives, so the city never fights the text */}
        <div className="hr-shade pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_42%_34%_at_50%_47%,rgba(0,0,0,.92),rgba(0,0,0,.55)_55%,rgba(0,0,0,.1))] opacity-0" />

        {/* village caption */}
        <div className="hr-before pointer-events-none absolute inset-x-0 top-[16%] z-30 text-center">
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

          <div className="mt-12 flex flex-col items-center gap-3.5 sm:flex-row sm:gap-4">
            <button
              type="button"
              onClick={openEnquiry}
              className="hr-cta rv group relative inline-flex h-[52px] min-w-[210px] items-center justify-center gap-3 overflow-hidden rounded-full bg-gold px-8 font-display text-[11px] font-bold tracking-[0.26em] text-black shadow-[0_8px_30px_rgba(214,173,61,.28)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_40px_rgba(214,173,61,.45)] active:translate-y-0"
            >
              <span className="relative z-10">GET A QUOTE</span>
              <span className="relative z-10 transition-transform duration-300 group-hover:translate-x-1" aria-hidden>
                →
              </span>
              {/* soft shine on hover */}
              <span className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-700 group-hover:translate-x-[320%]" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => scrollToEl('#process')}
              className="hr-cta rv group inline-flex h-[52px] min-w-[210px] items-center justify-center gap-3 rounded-full border border-white/25 bg-white/[0.04] px-8 font-display text-[11px] font-bold tracking-[0.26em] text-white backdrop-blur-md transition-colors duration-300 hover:border-gold hover:bg-white/[0.08]"
            >
              HOW IT WORKS
              <span className="transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden>
                ↓
              </span>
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

/** Fallback when 3D isn't available: a CSS skyline that grows with scroll (--grow 0..1). */
function CssCity() {
  const bars = [0.35, 0.55, 0.42, 0.8, 0.62, 1, 0.74, 0.9, 0.5, 0.68, 0.4, 0.58]
  return (
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_90%,#1a140a,#000_65%)]">
      <div className="absolute inset-x-0 bottom-0 flex h-[55%] items-end justify-center gap-[2vw] px-[4vw]">
        {bars.map((h, i) => (
          <span
            key={i}
            className="block flex-1 origin-bottom border-t border-gold/60 bg-[repeating-linear-gradient(180deg,#0b0b0c_0_10px,#3a2f19_10px_13px)]"
            style={{ height: `${h * 100}%`, transform: `scaleY(calc(0.08 + var(--grow, 0) * 0.92))`, transition: 'transform .4s ease-out' }}
          />
        ))}
      </div>
    </div>
  )
}
