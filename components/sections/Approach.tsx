'use client'
import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { approach } from '@/config/site'
import { gsap, motion } from '@/lib/scroll'

/** 08 — NOT JUST CONTENT. Four principles, staggered in. */
export function Approach() {
  const el = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      if (motion.reduced) {
        gsap.set(el.current!.querySelectorAll('.rv'), { opacity: 1 })
        return
      }
      const tl = gsap.timeline({ scrollTrigger: { trigger: el.current, start: 'top 70%' } })
      tl.fromTo('.ap-h', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.12, ease: 'power3.out' })
        .fromTo('.ap-rule', { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 1, ease: 'power3.inOut' }, '-=0.6')
        .fromTo('.ap-p', { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.9, stagger: 0.16, ease: 'power3.out' }, '-=0.6')
    },
    { scope: el },
  )
  return (
    <section ref={el} aria-label="Our approach" className="relative bg-black px-6 py-32 md:px-16 md:py-44 lg:px-24">
      <div className="mx-auto max-w-[1400px]">
        <h2 className="display text-[clamp(32px,5.4vw,80px)]">
          <span className="ap-h rv block">{approach.heading[0]}</span>
          <span className="ap-h rv block text-gold">{approach.heading[1]}</span>
        </h2>
        <div className="ap-rule rv hairline mt-16 origin-left" />
        <ol className="mt-4 grid md:grid-cols-2">
          {approach.principles.map((p, i) => {
            const [a, b] = p.split(' BEFORE ')
            return (
              <li key={p} className="ap-p rv flex items-baseline gap-6 border-b border-line py-8 md:py-10">
                <span className="font-display text-[11px] tracking-[0.25em] text-gold">0{i + 1}</span>
                <span className="font-display text-[clamp(20px,2.4vw,32px)] font-semibold tracking-[-0.01em]">
                  {a} <span className="text-white/35">BEFORE</span> {b}
                </span>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
