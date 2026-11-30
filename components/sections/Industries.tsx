'use client'
import { useGSAP } from '@gsap/react'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { categories, industriesCopy, type CategoryId } from '@/config/site'
import { gsap, motion } from '@/lib/scroll'
import { useSelection } from '@/lib/selection'

const PropsScene = dynamic(() => import('../three/PropsScene'), { ssr: false })

/**
 * WHO WE WORK WITH — the business list on the right, the tools of that trade
 * in 3D on the left (salon → scissors, jewellery → ring & necklace…). It
 * cycles on its own until the visitor picks one; the pick pre-fills the form.
 */
export function Industries() {
  const el = useRef<HTMLElement>(null)
  const stageEl = useRef<HTMLDivElement>(null)
  const { category, setCategory } = useSelection()
  const [auto, setAuto] = useState<CategoryId>('salon')
  const [shown, setShown] = useState<CategoryId[]>(['salon'])
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)
  const [hover, setHover] = useState<CategoryId | null>(null)
  const active: CategoryId = hover ?? category ?? auto
  const current = categories.find((c) => c.id === active)!

  useEffect(() => {
    const near = new IntersectionObserver(([e]) => e.isIntersecting && setMounted(true), { rootMargin: '100% 0px' })
    const on = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    near.observe(el.current!)
    on.observe(stageEl.current!)
    return () => {
      near.disconnect()
      on.disconnect()
    }
  }, [])

  // auto-cycle while nobody has chosen
  useEffect(() => {
    if (category || hover || !visible || motion.reduced) return
    const t = setInterval(() => {
      setAuto((a) => {
        const i = categories.findIndex((c) => c.id === a)
        return categories[(i + 1) % categories.length].id
      })
    }, 2600)
    return () => clearInterval(t)
  }, [category, hover, visible])

  // keep the outgoing set mounted briefly so it can animate out
  useEffect(() => {
    setShown((s) => [active, ...s.filter((x) => x !== active)].slice(0, 2))
  }, [active])

  useGSAP(
    () => {
      if (motion.reduced) {
        gsap.set(el.current!.querySelectorAll('.rv'), { opacity: 1 })
        return
      }
      gsap.fromTo('.in-head > *', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.in-head', start: 'top 85%' } })
      gsap.fromTo('.in-item', { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.6, stagger: 0.035, ease: 'power3.out', scrollTrigger: { trigger: '.in-list', start: 'top 85%' } })
    },
    { scope: el },
  )

  return (
    <section ref={el} id="industries" aria-label="Businesses we work with" className="relative bg-black px-6 py-20 md:px-12 lg:px-20 lg:py-28">
      <div className="mx-auto max-w-[1400px]">
        <div className="in-head max-w-[760px]">
          <p className="rv eyebrow">{industriesCopy.eyebrow}</p>
          <h2 className="rv display mt-4 text-[clamp(34px,5.2vw,76px)]">
            BUILT FOR <span className="text-gold">YOUR BUSINESS.</span>
          </h2>
          <p className="rv mt-5 text-[15px] text-mute md:text-[17px]">{industriesCopy.support}</p>
        </div>

        <div className="mt-10 grid items-center gap-8 lg:mt-12 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          {/* 3D tools */}
          <div ref={stageEl} className="relative aspect-square w-full max-lg:mx-auto max-lg:max-w-[460px]">
            <div className="pointer-events-none absolute inset-[12%] rounded-full bg-[radial-gradient(circle,rgba(214,173,61,.14),transparent_65%)]" />
            {mounted && <PropsScene active={active} shown={shown} running={visible} />}
            <div className="pointer-events-none absolute inset-x-0 bottom-2 text-center">
              <p key={current.id} className="font-display text-[11px] font-semibold tracking-[0.3em] text-gold animate-[inmsg_.6s_cubic-bezier(.22,1,.36,1)]">
                {current.label}
              </p>
              <p key={`${current.id}-m`} className="mx-auto mt-2 max-w-[360px] px-4 font-display text-[15px] font-medium leading-snug text-white animate-[inmsg_.7s_cubic-bezier(.22,1,.36,1)] md:text-[17px]">
                {current.message}
              </p>
            </div>
          </div>

          {/* list */}
          <ul className="in-list grid grid-cols-2 gap-x-6 border-t border-line sm:grid-cols-2 lg:grid-cols-1" role="radiogroup" aria-label="Business category">
            {categories.map((c, i) => {
              const on = c.id === active
              const picked = c.id === category
              return (
                <li key={c.id} className="in-item rv border-b border-line">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={picked}
                    onMouseEnter={() => setHover(c.id)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(c.id)}
                    onBlur={() => setHover(null)}
                    onClick={() => setCategory(picked ? null : c.id)}
                    className="flex w-full items-center gap-3 py-3 text-left lg:py-[11px]"
                  >
                    <span className={`w-6 shrink-0 font-display text-[9px] tracking-[0.15em] ${on ? 'text-gold' : 'text-white/30'}`}>{String(i + 1).padStart(2, '0')}</span>
                    <span className={`gold-underline font-display text-[11px] font-semibold tracking-[0.14em] transition-colors md:text-[13px] ${on ? 'text-white' : 'text-white/50'}`} data-on={picked}>
                      {c.label}
                    </span>
                    {picked && <span className="ml-auto h-2 w-2 rotate-45 bg-gold" aria-hidden />}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
      <style>{`@keyframes inmsg{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}`}</style>
    </section>
  )
}
