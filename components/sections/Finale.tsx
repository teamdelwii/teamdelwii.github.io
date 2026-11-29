'use client'
import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { brand, footerLinks } from '@/config/site'
import { gsap, motion, scrollToEl, trackSection } from '@/lib/scroll'
import { Logo, LOGO_STROKE, LOGO_VIEWBOX, LogoDefs, logoDots, logoStrokes } from '../ui/Logo'

/**
 * 11 — THE SIGNATURE. Black screen; a thin white line constructs the
 * geometric wordmark stroke by stroke, the strokes fill out, and the two gold
 * dots land last. Tagline, footer links and a soft golden reflection.
 */
export function Finale() {
  const el = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const section = el.current!
      const untrack = trackSection('finale', section)
      const thin = section.querySelectorAll<SVGPathElement>('.fn-thin')
      const thick = section.querySelectorAll<SVGPathElement>('.fn-thick')
      if (motion.reduced) {
        gsap.set(thin, { strokeDashoffset: 0, opacity: 0 })
        gsap.set(thick, { attr: { 'stroke-width': LOGO_STROKE } })
        gsap.set('.fn-dot', { scale: 1, opacity: 1 })
        gsap.set(section.querySelectorAll('.rv'), { opacity: 1 })
        return untrack
      }
      gsap.set(thin, { strokeDasharray: 1, strokeDashoffset: 1 })
      gsap.set(thick, { attr: { 'stroke-width': 0 } })
      gsap.set('.fn-dot', { scale: 0, opacity: 0, transformOrigin: '50% 50%', transformBox: 'fill-box' })
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.7 } })
      tl.fromTo('.fn-line', { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.08 }, 0.02)
        .to('.fn-line', { opacity: 0, duration: 0.04 }, 0.1)
      thin.forEach((p, i) => tl.to(p, { strokeDashoffset: 0, duration: 0.06, ease: 'power1.inOut' }, 0.1 + i * 0.035))
      thick.forEach((p, i) => tl.to(p, { attr: { 'stroke-width': LOGO_STROKE }, duration: 0.07, ease: 'power2.out' }, 0.32 + i * 0.022))
      tl.to(thin, { opacity: 0, duration: 0.05 }, 0.55)
        .to('.fn-dot', { scale: 1, opacity: 1, duration: 0.06, stagger: 0.03, ease: 'back.out(2)' }, 0.56)
        .fromTo('.fn-glow', { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.6)
        .fromTo('.fn-reflect', { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.62)
        .fromTo('.fn-tag', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.08, stagger: 0.04 }, 0.66)
        .fromTo('.fn-foot', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.08 }, 0.8)
        .fromTo('.fn-sweep', { xPercent: -120 }, { xPercent: 220, duration: 0.2, ease: 'power1.inOut' }, 0.7)
        .to({}, { duration: 0.08 }, 0.92)
      return untrack
    },
    { scope: el },
  )

  return (
    <section ref={el} aria-label="DELWii" className="relative h-[280svh] bg-black [html.rm_&]:h-auto">
      <div className="pin flex flex-col [html.rm_&]:relative [html.rm_&]:h-[100svh]">
        <div className="relative flex flex-1 flex-col items-center justify-center px-6">
          <div className="fn-line pointer-events-none absolute left-1/2 top-1/2 h-px w-[min(70vw,760px)] -translate-x-1/2 origin-center bg-white opacity-0" />
          <div className="fn-glow pointer-events-none absolute left-1/2 top-1/2 h-[40vh] w-[80vw] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,rgba(214,173,61,.10),transparent_65%)] opacity-0" />

          <div className="relative w-[min(80vw,760px)]">
            <svg viewBox={LOGO_VIEWBOX} className="h-auto w-full overflow-visible" role="img" aria-label="DELWii">
              <LogoDefs id="-fin" />
              <g fill="none" stroke="#fff" strokeLinejoin="miter" strokeMiterlimit={6}>
                {logoStrokes.map((s, i) => (
                  <path key={`k${i}`} className="fn-thick" d={s.d} strokeWidth={LOGO_STROKE} clipPath={s.clip ? `url(#${s.clip}-fin)` : undefined} />
                ))}
                {logoStrokes.map((s, i) => (
                  <path key={`t${i}`} className="fn-thin" d={s.d} pathLength={1} strokeWidth={1.4} vectorEffect="non-scaling-stroke" clipPath={s.clip ? `url(#${s.clip}-fin)` : undefined} />
                ))}
              </g>
              {logoDots.map((d, i) => (
                <rect key={i} className="fn-dot" x={d.x} y={d.y} width={LOGO_STROKE} height={LOGO_STROKE} fill="#D6AD3D" />
              ))}
            </svg>
            {/* golden reflection */}
            <div className="fn-reflect pointer-events-none relative mt-3 overflow-hidden opacity-0 [mask-image:linear-gradient(180deg,rgba(0,0,0,.55),transparent_70%)]" aria-hidden>
              <Logo className="h-auto w-full -scale-y-100 opacity-40 blur-[1px]" stroke="#D6AD3D" id="-refl" />
              <div className="fn-sweep absolute inset-y-0 left-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(255,236,180,.35),transparent)]" />
            </div>
          </div>

          <p className="fn-tag rv mt-8 font-display text-[clamp(18px,2.2vw,26px)] font-bold tracking-[0.06em]">{brand.name}</p>
          <p className="fn-tag rv mt-3 text-center font-display text-[11px] font-semibold tracking-[0.36em] text-mute md:text-[12px]">{brand.tagline.toUpperCase()}</p>
        </div>

        <footer className="fn-foot rv border-t border-line px-6 py-7 md:px-12">
          <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-9 gap-y-3 md:justify-between">
            <ul className="flex flex-wrap justify-center gap-x-8 gap-y-3">
              {footerLinks.map((l) => (
                <li key={l.label}>
                  {l.external ? (
                    <a href={l.href} target="_blank" rel="noopener" className="font-display text-[11px] font-semibold tracking-[0.24em] text-white/60 transition-colors hover:text-gold">
                      {l.label.toUpperCase()}
                    </a>
                  ) : (
                    <a
                      href={l.href}
                      onClick={(e) => {
                        e.preventDefault()
                        scrollToEl(l.href)
                      }}
                      className="font-display text-[11px] font-semibold tracking-[0.24em] text-white/60 transition-colors hover:text-gold"
                    >
                      {l.label.toUpperCase()}
                    </a>
                  )}
                </li>
              ))}
            </ul>
            <p className="text-[11px] tracking-[0.1em] text-white/30">© {new Date().getFullYear()} DELWii · {brand.location}</p>
          </nav>
        </footer>
      </div>
    </section>
  )
}
