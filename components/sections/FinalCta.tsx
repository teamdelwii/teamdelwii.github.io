'use client'
import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { finalCta } from '@/config/site'
import { gsap, motion } from '@/lib/scroll'
import { useSelection } from '@/lib/selection'

/** 10 — YOUR BUSINESS HAS POTENTIAL. One button, opens the enquiry. */
export function FinalCta() {
  const el = useRef<HTMLElement>(null)
  const { openEnquiry } = useSelection()
  useGSAP(
    () => {
      if (motion.reduced) {
        gsap.set(el.current!.querySelectorAll('.rv'), { opacity: 1 })
        return
      }
      const tl = gsap.timeline({ scrollTrigger: { trigger: el.current, start: 'top 65%' } })
      tl.fromTo('.fc-l', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.18, ease: 'power3.out' }).fromTo(
        '.fc-b',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out' },
        '-=0.5',
      )
    },
    { scope: el },
  )
  return (
    <section ref={el} id="contact" aria-label="Start a project" className="relative flex min-h-[100svh] items-center justify-center bg-black px-6 py-32 text-center">
      <div>
        <h2 className="display text-[clamp(32px,6vw,92px)]">
          <span className="fc-l rv block">{finalCta.lines[0]}</span>
          <span className="fc-l rv block text-gold">{finalCta.lines[1]}</span>
        </h2>
        <button type="button" onClick={openEnquiry} className="fc-b rv btn-line mt-16">
          {finalCta.button}
        </button>
      </div>
    </section>
  )
}
