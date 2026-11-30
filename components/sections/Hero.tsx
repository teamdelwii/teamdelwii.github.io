'use client'
import { useGSAP } from '@gsap/react'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { brand } from '@/config/site'
import { gsap, lockScroll, motion, scrollToEl } from '@/lib/scroll'
import { useSelection } from '@/lib/selection'
import { LOGO_STROKE, LOGO_VIEWBOX, LogoDefs, logoDots, logoStrokes } from '../ui/Logo'

const HeroScene = dynamic(() => import('../three/HeroScene'), { ssr: false })

const SERVICES = ['Digital Marketing', 'Performance Marketing', 'Video Editing']

/**
 * LANDING with a short reveal (~2.5 s):
 * a gold line opens → the wordmark rises from behind it → the gold dots
 * drop → the black curtain splits to reveal the 3D growth city → a light
 * passes across the mark → tagline and actions settle in.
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
      // skip the intro for reduced motion, or when the page loads already scrolled
      if (motion.reduced || window.scrollY > 40) {
        gsap.set(root.querySelectorAll('.rv'), { opacity: 1 })
        gsap.set('.hr-curtain', { display: 'none' })
        gsap.set('.hr-line', { opacity: 0 })
        gsap.set('.hr-rise', { y: 0, yPercent: 0 })
        gsap.set('.hr-dot', { opacity: 1, y: 0 })
        return
      }
      lockScroll(true)
      gsap.set('.hr-rise', { y: 0, yPercent: 105 })
      gsap.set('.hr-dot', { opacity: 0, y: -70 })
      gsap.set('.hr-line', { scaleX: 0, opacity: 1 })

      const tl = gsap.timeline({ delay: 0.35, onComplete: () => lockScroll(false) })
      tl.to('.hr-line', { scaleX: 1, duration: 0.7, ease: 'power3.inOut' })
        .to('.hr-rise', { yPercent: 0, duration: 0.95, ease: 'power4.out' }, '-=0.15')
        .to('.hr-dot', { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'bounce.out' }, '-=0.35')
        // curtain splits; the line stretches and dissolves with it
        .to('.hr-line', { scaleX: 4, opacity: 0, duration: 0.9, ease: 'power3.in' }, '+=0.1')
        .to('.hr-curtain-top', { yPercent: -100, duration: 1.1, ease: 'power4.inOut' }, '<0.15')
        .to('.hr-curtain-bottom', { yPercent: 100, duration: 1.1, ease: 'power4.inOut' }, '<')
        .set('.hr-curtain', { display: 'none' })
        .fromTo('#hr-sheen', { attr: { x1: -700, x2: -250 } }, { attr: { x1: 2300, x2: 2750 }, duration: 1.4, ease: 'power2.inOut' }, '-=0.7')
        .fromTo('.hr-tag', { opacity: 0, y: 10, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.1, ease: 'power3.out' }, '-=1.2')
        .fromTo('.hr-cta', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' }, '-=0.8')
        .fromTo('.hr-edge', { opacity: 0 }, { opacity: 1, duration: 1, stagger: 0.1 }, '-=0.5')

      gsap.to('.hr-inner', { y: -60, opacity: 0, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true } })
      return () => lockScroll(false)
    },
    { scope: el },
  )

  return (
    <section ref={el} id="about" aria-label="DELWii" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-black px-6 md:px-12 lg:px-20">
      {/* 3D background */}
      <div className="absolute inset-0" aria-hidden>
        <HeroScene running={running} />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_40%_at_50%_45%,rgba(0,0,0,.82),rgba(0,0,0,.35)_60%,transparent)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-black" />

      {/* curtain (two black halves that part) */}
      <div className="hr-curtain hr-curtain-top pointer-events-none absolute inset-x-0 top-0 z-20 h-1/2 bg-black [html.rm_&]:hidden" aria-hidden />
      <div className="hr-curtain hr-curtain-bottom pointer-events-none absolute inset-x-0 bottom-0 z-20 h-1/2 bg-black [html.rm_&]:hidden" aria-hidden />

      <div className="hr-inner relative z-30 flex flex-1 flex-col items-center justify-center text-center">
        <h1 className="sr-only">DELWii — {brand.tagline}</h1>

        <div className="relative w-[min(64vw,420px)]">
          {/* the wordmark rises from behind this line */}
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
          {/* gold dots live outside the mask so they can drop in */}
          <svg viewBox={LOGO_VIEWBOX} className="pointer-events-none absolute inset-x-0 top-0 w-full overflow-visible" aria-hidden>
            {logoDots.map((d, i) => (
              <rect key={i} className="hr-dot" x={d.x} y={d.y} width={LOGO_STROKE} height={LOGO_STROKE} fill="#D6AD3D" />
            ))}
          </svg>
          <span className="hr-line absolute -bottom-px left-0 h-px w-full origin-center bg-gradient-to-r from-transparent via-gold to-transparent opacity-0" aria-hidden />
        </div>

        <p className="hr-tag rv mt-8 font-display text-[9px] font-medium tracking-[0.34em] text-white/55 sm:text-[10px] md:text-[11px] md:tracking-[0.5em]">{brand.tagline.toUpperCase()}</p>

        <div className="mt-14 flex flex-col items-center gap-6 sm:flex-row sm:gap-10">
          <button type="button" onClick={openEnquiry} className="hr-cta rv group relative font-display text-[11px] font-semibold tracking-[0.32em] text-white">
            GET A QUOTE
            <span className="absolute -bottom-2 left-0 h-px w-full origin-left bg-gold transition-transform duration-500 group-hover:scale-x-50" />
          </button>
          <button
            type="button"
            onClick={() => scrollToEl('#process')}
            className="hr-cta rv font-display text-[11px] font-semibold tracking-[0.32em] text-white/50 transition-colors hover:text-white"
          >
            HOW IT WORKS ↓
          </button>
        </div>
      </div>

      <div className="hr-inner relative z-30 flex items-end justify-center gap-6 border-t border-white/[0.08] py-6 text-[10px] tracking-[0.28em] text-white/40 md:justify-between">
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
