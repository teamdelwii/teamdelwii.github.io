'use client'
import { useGSAP } from '@gsap/react'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { howCopy, howSteps } from '@/config/site'
import { gsap, motion, ScrollTrigger } from '@/lib/scroll'
import { film } from '../three/film'

const TransformationScene = dynamic(() => import('../three/TransformationScene'), { ssr: false })

/**
 * HOW IT WORKS — compact. Each step's explanation sits beside a small 3D
 * viewer that plays a short clip of that step (store → profile → research →
 * plan → script → shoot → edit → publish → analytics → brand).
 */
export function HowItWorks() {
  const el = useRef<HTMLElement>(null)
  const viewer = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const [active, setActive] = useState(0)
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)
  const [replay, setReplay] = useState(0)

  // mount the 3D viewer shortly before it's needed, render only while on screen
  useEffect(() => {
    const near = new IntersectionObserver(([e]) => e.isIntersecting && setMounted(true), { rootMargin: '120% 0px' })
    const on = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    near.observe(el.current!)
    on.observe(viewer.current!)
    return () => {
      near.disconnect()
      on.disconnect()
    }
  }, [])

  // which step is being read
  useGSAP(
    () => {
      const items = gsap.utils.toArray<HTMLElement>('.hw-step')
      const triggers = items.map((item, i) =>
        ScrollTrigger.create({
          trigger: item,
          start: () => (window.innerWidth < 1024 ? 'top 78%' : 'top 58%'),
          end: () => (window.innerWidth < 1024 ? 'bottom 78%' : 'bottom 58%'),
          onToggle: (self) => self.isActive && setActive(i),
        }),
      )
      if (!motion.reduced) {
        gsap.fromTo('.hw-head > *', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.hw-head', start: 'top 85%' } })
      } else gsap.set('.hw-head > *', { opacity: 1 })
      return () => triggers.forEach((t) => t.kill())
    },
    { scope: el },
  )

  // play the active step's clip
  useEffect(() => {
    const [a, b] = howSteps[active].clip
    if (motion.reduced) {
      film.p = b
      if (bar.current) bar.current.style.transform = 'scaleX(1)'
      return
    }
    const tl = gsap.timeline()
    tl.to(film, { p: a, duration: Math.min(1.2, 0.35 + Math.abs(film.p - a) * 3), ease: 'power2.inOut' })
      .fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, duration: 3.8, ease: 'none' }, '>')
      .to(film, { p: b, duration: 3.8, ease: 'power1.inOut' }, '<')
    return () => {
      tl.kill()
    }
  }, [active, replay])

  return (
    <section ref={el} id="process" aria-label="How DELWii works" className="relative bg-black px-6 pb-20 pt-24 md:px-12 lg:px-20 lg:pt-32">
      <div className="mx-auto max-w-[1400px]">
        <div className="hw-head max-w-[760px]">
          <p className="rv eyebrow">{howCopy.eyebrow}</p>
          <h2 className="rv display mt-4 text-[clamp(34px,5.2vw,76px)]">
            FROM A BUSINESS <span className="text-gold">TO A BRAND.</span>
          </h2>
          <p className="rv mt-5 text-[15px] text-mute md:text-[17px]">{howCopy.support}</p>
        </div>

        <div className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-2 lg:gap-16">
          {/* small sticky 3D viewer */}
          <div className="sticky top-[60px] z-10 -mx-6 self-start bg-black px-6 pb-3 md:-mx-12 md:px-12 lg:top-[13vh] lg:mx-0 lg:bg-transparent lg:px-0">
            <div ref={viewer} className="relative mx-auto aspect-[4/3] w-full max-w-[620px] overflow-hidden border border-line bg-black max-lg:h-[36svh] max-lg:aspect-auto lg:aspect-square">
              {mounted && <TransformationScene active={visible} />}
              <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-4 py-3">
                <span className="font-display text-[10px] font-semibold tracking-[0.28em] text-gold">
                  STEP {String(active + 1).padStart(2, '0')} <span className="text-white/35">/ {howSteps.length}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setReplay((r) => r + 1)}
                  className="pointer-events-auto font-display text-[10px] font-semibold tracking-[0.24em] text-white/50 transition-colors hover:text-white"
                >
                  ↻ REPLAY
                </button>
              </div>
              <p className="pointer-events-none absolute inset-x-0 bottom-3 px-4 font-display text-[12px] font-semibold tracking-[0.16em] text-white/85 lg:hidden">
                {howSteps[active].title.toUpperCase()}
              </p>
              <span className="absolute inset-x-0 bottom-0 h-px bg-line">
                <span ref={bar} className="block h-full origin-left bg-gold" style={{ transform: 'scaleX(0)' }} />
              </span>
            </div>
          </div>

          {/* steps */}
          <ol className="relative">
            {howSteps.map((s, i) => {
              const on = i === active
              return (
                <li key={s.title} className="hw-step flex min-h-[30svh] items-center border-b border-line py-8 last:border-b-0 lg:min-h-[34svh]">
                  <div className={`flex gap-6 transition-opacity duration-500 ${on ? 'opacity-100' : 'opacity-35'}`}>
                    <span className={`mt-2 font-display text-[11px] font-semibold tracking-[0.2em] ${on ? 'text-gold' : 'text-white/50'}`}>{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <h3 className="font-display text-[clamp(22px,2.4vw,34px)] font-semibold leading-tight tracking-[-0.015em]">{s.title}</h3>
                      <p className="mt-3 max-w-[460px] text-[15px] leading-relaxed text-mute">{s.body}</p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
