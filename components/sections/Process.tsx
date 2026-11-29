'use client'
import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { processCopy, processStages } from '@/config/site'
import { clamp } from '@/lib/math'
import { gsap, motion, trackSection } from '@/lib/scroll'

const START = 0.3
const SPAN = 0.62

/**
 * 05 — HOW DOES IT ACTUALLY WORK? A centred question, then a thin horizontal
 * timeline whose six stages switch on one by one as the visitor scrolls.
 */
export function Process() {
  const el = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const section = el.current!
      const fill = section.querySelector<HTMLElement>('.pr-fill')!
      const nodes = [...section.querySelectorAll<HTMLElement>('.pr-node')]
      const blocks = [...section.querySelectorAll<HTMLElement>('.pr-block')]
      let lastActive = -2

      const apply = (p: number) => {
        const a = clamp((p - START) / SPAN) * processStages.length
        const active = motion.reduced ? processStages.length - 1 : Math.min(processStages.length - 1, Math.floor(a))
        const f = clamp((p - START) / SPAN)
        fill.style.transform = `scaleX(${motion.reduced ? 1 : Math.min(1, f * (processStages.length / (processStages.length - 1)) - 0.0)})`
        if (active === lastActive) return
        lastActive = active
        nodes.forEach((n, i) => {
          n.dataset.state = p < START ? 'off' : i < active ? 'done' : i === active ? 'on' : 'off'
        })
        blocks.forEach((b, i) => {
          const on = p >= START && i === active
          b.style.opacity = on ? '1' : '0'
          b.style.transform = on ? 'none' : i < active ? 'translateX(-40px)' : 'translateX(40px)'
          b.setAttribute('aria-hidden', String(!on))
        })
      }
      const untrack = trackSection('process', section, apply)
      apply(0)

      if (motion.reduced) {
        gsap.set(section.querySelectorAll('.rv'), { opacity: 1 })
        return untrack
      }
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.6 } })
      tl.fromTo('.pr-q', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.08, ease: 'power3.out' }, 0.02)
        .fromTo('.pr-s', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.06 }, 0.1)
        .to('.pr-head', { y: () => -window.innerHeight * 0.3, scale: 0.6, duration: 0.1, ease: 'power2.inOut' }, 0.2)
        .to('.pr-s', { opacity: 0, duration: 0.05 }, 0.2)
        .fromTo('.pr-track', { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0.25)
        .fromTo('.pr-base', { scaleX: 0 }, { scaleX: 1, duration: 0.06 }, 0.25)
        .to({}, { duration: 0.08 }, 0.92)
      return untrack
    },
    { scope: el },
  )

  return (
    <section ref={el} id="process" aria-label="How DELWii works" className="relative h-[620svh] bg-black [html.rm_&]:h-auto">
      <div className="pin flex items-center justify-center [html.rm_&]:relative [html.rm_&]:h-auto [html.rm_&]:py-32">
        <div className="pr-head absolute inset-0 flex flex-col items-center justify-center px-6 text-center [html.rm_&]:static">
          <h2 className="pr-q rv display text-[clamp(34px,6.4vw,96px)]">{processCopy.heading}</h2>
          <p className="pr-s rv mt-6 text-[clamp(15px,1.5vw,20px)] text-mute">{processCopy.support}</p>
        </div>

        <div className="pr-track rv absolute inset-x-0 top-[47%] mx-auto w-full max-w-[1180px] px-6 md:px-12 [html.rm_&]:static [html.rm_&]:mt-24">
          <div className="relative mx-4 h-px md:mx-10 lg:mx-[76px]">
            <div className="pr-base absolute inset-0 origin-left bg-line" />
            <div className="pr-fill absolute inset-0 origin-left bg-gold" style={{ transform: 'scaleX(0)' }} />
            {processStages.map((s, i) => (
              <div
                key={s.title}
                className="pr-node group absolute top-0 -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${(i / (processStages.length - 1)) * 100}%` }}
                data-state="off"
              >
                <span className="block h-[11px] w-[11px] rotate-45 border border-[#3a3a3a] bg-black transition-all duration-500 group-data-[state=done]:border-gold group-data-[state=done]:bg-gold group-data-[state=on]:scale-125 group-data-[state=on]:border-gold group-data-[state=on]:bg-gold group-data-[state=on]:shadow-[0_0_24px_rgba(214,173,61,.7)]" />
                <span className="absolute left-1/2 top-6 -translate-x-1/2 font-display text-[10px] font-semibold tracking-[0.25em] text-white/35 transition-colors duration-500 group-data-[state=done]:text-white/60 group-data-[state=on]:text-gold">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="absolute left-1/2 top-12 hidden w-[150px] -translate-x-1/2 text-center font-display text-[10px] font-semibold leading-snug tracking-[0.18em] text-white/25 transition-colors duration-500 group-data-[state=done]:text-white/45 group-data-[state=on]:text-white lg:block">
                  {s.title}
                </span>
              </div>
            ))}
          </div>

          <div className="relative mx-auto mt-28 h-[210px] max-w-[760px] lg:mt-40 [html.rm_&]:h-auto">
            {processStages.map((s, i) => (
              <div
                key={s.title}
                className="pr-block absolute inset-0 text-center opacity-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(.22,1,.36,1)] [html.rm_&]:static [html.rm_&]:mb-12 [html.rm_&]:opacity-100"
              >
                <p className="font-display text-[12px] font-semibold tracking-[0.3em] text-gold">STAGE {String(i + 1).padStart(2, '0')}</p>
                <h3 className="display mt-4 text-[clamp(26px,3.8vw,52px)]">{s.title}</h3>
                <p className="mx-auto mt-5 max-w-[520px] text-[15px] leading-relaxed text-mute md:text-[17px]">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
