'use client'
import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { intro } from '@/config/site'
import { gsap, motion, trackSection } from '@/lib/scroll'
import { Logo } from '../ui/Logo'

/**
 * 01 — LOGO + GROWTH GRAPH, then 02 — WE ARE DELWii.
 * On load only the logo (and the graph behind it) is visible. Scrolling lifts
 * the logo away and brings the introduction in from the left, one line at a
 * time, while the graph keeps climbing in the background.
 */
export function Opening() {
  const el = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const section = el.current!
      const untrack = trackSection('opening', section)
      if (motion.reduced) {
        gsap.set(section.querySelectorAll('.rv'), { opacity: 1 })
        return untrack
      }

      // load-in
      gsap.fromTo('.op-logo-inner', { opacity: 0, y: 18, scale: 0.985 }, { opacity: 1, y: 0, scale: 1, duration: 2, delay: 0.9, ease: 'power3.out' })
      gsap.fromTo('.op-cue', { opacity: 0 }, { opacity: 1, duration: 1.2, delay: 2.6 })

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.8 },
      })
      tl.to('.op-cue', { opacity: 0, duration: 0.06 }, 0.02)
        .to('.op-logo', { scale: 0.92, duration: 0.3 }, 0)
        .to('.op-logo', { opacity: 0, y: -90, scale: 0.86, duration: 0.14, ease: 'power2.in' }, 0.28)
        .to('.op-dim', { opacity: 1, duration: 0.18 }, 0.3)
        .fromTo('.op-title', { opacity: 0, x: -70 }, { opacity: 1, x: 0, duration: 0.12, ease: 'power3.out' }, 0.44)
        .fromTo('.op-body', { opacity: 0, x: -50 }, { opacity: 1, x: 0, duration: 0.1, ease: 'power3.out' }, 0.53)
        .fromTo('.op-rule', { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.1 }, 0.6)
      section.querySelectorAll('.op-pillar').forEach((p, i) => {
        tl.fromTo(p, { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.08, ease: 'power3.out' }, 0.66 + i * 0.08)
      })
      tl.to({}, { duration: 0.1 }, 0.9)
      return untrack
    },
    { scope: el },
  )

  return (
    <section ref={el} id="about" aria-label="DELWii introduction" className="relative h-[420svh] [html.rm_&]:h-auto">
      <div className="pin [html.rm_&]:relative [html.rm_&]:h-auto [html.rm_&]:py-32">
        {/* gentle darkening as we move from the logo into the black intro */}
        <div className="op-dim pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgba(0,0,0,.85),rgba(0,0,0,.35))] opacity-0" />

        <div className="op-logo absolute inset-0 flex items-center justify-center [html.rm_&]:relative [html.rm_&]:h-[80svh]">
          <div className="op-logo-inner w-[min(78vw,760px)] opacity-0 [html.rm_&]:opacity-100">
            <Logo className="h-auto w-full drop-shadow-[0_0_40px_rgba(0,0,0,0.9)]" id="-hero" />
            <h1 className="sr-only">DELWii — Creative Thinking. Strategic Growth.</h1>
          </div>
        </div>

        <div className="op-cue pointer-events-none absolute bottom-8 left-1/2 h-14 w-px -translate-x-1/2 overflow-hidden opacity-0">
          <span className="block h-full w-full origin-top animate-[cue_2.4s_ease-in-out_infinite] bg-gradient-to-b from-transparent via-white/70 to-transparent" />
        </div>

        <div className="relative flex h-full max-w-[1400px] items-center px-6 md:px-16 lg:px-24">
          <div className="max-w-[640px]">
            <h2 className="op-title rv display text-[clamp(44px,8.4vw,120px)]">
              WE ARE <span className="whitespace-nowrap">DELW<span className="text-gold">ii</span>.</span>
            </h2>
            <p className="op-body rv mt-8 max-w-[480px] text-[clamp(16px,1.5vw,20px)] leading-relaxed text-mute">{intro.body}</p>
            <div className="op-rule rv hairline mt-12 w-40 origin-left" />
            <ul className="mt-10 space-y-3">
              {intro.pillars.map((p, i) => (
                <li key={p} className="op-pillar rv flex items-baseline gap-5">
                  <span className="font-display text-[11px] tracking-[0.3em] text-gold">0{i + 1}</span>
                  <span className="display text-[clamp(26px,3.6vw,48px)] font-semibold tracking-[-0.01em]">{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <style>{`@keyframes cue{0%{transform:translateY(-100%)}60%,100%{transform:translateY(100%)}}`}</style>
    </section>
  )
}
