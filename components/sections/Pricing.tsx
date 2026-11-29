'use client'
import { useGSAP } from '@gsap/react'
import { useRef, useState } from 'react'
import { categories, contact, packageNote, packages, terms } from '@/config/site'
import { gsap, motion, scrollToEl } from '@/lib/scroll'
import { useSelection } from '@/lib/selection'

/** 09 — SELECT YOUR PLAN. Exact package data and agreement terms. */
export function Pricing() {
  const el = useRef<HTMLElement>(null)
  const { pkg, setPkg, category, openEnquiry } = useSelection()
  const [openTerm, setOpenTerm] = useState<number | null>(null)
  const chosen = packages.find((p) => p.id === pkg)
  const cat = categories.find((c) => c.id === category)

  useGSAP(
    () => {
      if (motion.reduced) {
        gsap.set(el.current!.querySelectorAll('.rv'), { opacity: 1 })
        return
      }
      gsap.fromTo('.pc-h', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.pc-h', start: 'top 85%' } })
      gsap.fromTo('.pc-col', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.pc-grid', start: 'top 82%' } })
      gsap.fromTo('.pc-terms', { opacity: 0 }, { opacity: 1, duration: 1, scrollTrigger: { trigger: '.pc-terms', start: 'top 92%' } })
    },
    { scope: el },
  )

  return (
    <section ref={el} id="plans" aria-label="Select your plan" className="relative bg-black px-6 py-32 md:px-16 md:py-44 lg:px-24">
      <div className="mx-auto max-w-[1400px]">
        <p className="eyebrow">Monthly packages</p>
        <h2 className="pc-h rv display mt-5 text-[clamp(40px,6.4vw,96px)]">
          SELECT YOUR <span className="text-gold">PLAN.</span>
        </h2>
        <p className="mt-6 max-w-[560px] text-[15px] leading-relaxed text-mute">{packageNote}</p>

        <div className="pc-grid mt-16 grid border-t border-line md:grid-cols-3" role="radiogroup" aria-label="Package">
          {packages.map((p, i) => {
            const on = p.id === pkg
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setPkg(on ? null : p.id)}
                className={`pc-col rv group relative flex flex-col border-b border-line px-0 py-10 text-left transition-colors duration-500 md:border-b-0 md:px-10 md:py-14 ${i > 0 ? 'md:border-l' : ''} ${on ? 'bg-[#0b0a06]' : 'hover:bg-[#070707]'}`}
              >
                <span className={`absolute inset-x-0 top-[-1px] h-px origin-left bg-gold transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${on ? 'scale-x-100' : 'scale-x-0'}`} />
                <span className="flex items-center justify-between">
                  <span className={`font-display text-[11px] font-semibold tracking-[0.3em] ${on ? 'text-gold' : 'text-mute'}`}>{p.label}</span>
                  <span className={`h-3 w-3 rotate-45 border transition-colors ${on ? 'border-gold bg-gold' : 'border-[#3a3a3a]'}`} aria-hidden />
                </span>
                <span className="display mt-10 text-[clamp(64px,7vw,104px)] leading-none">{p.reels}</span>
                <span className="mt-3 font-display text-[12px] font-semibold tracking-[0.22em]">PREMIUM REELS / MONTH</span>
                <span className="mt-10 font-display text-[clamp(26px,2.4vw,34px)] font-semibold">
                  {p.price}
                  <span className="ml-2 text-[13px] font-medium tracking-[0.1em] text-mute">/ MONTH</span>
                </span>
                <span className="mt-5 max-w-[300px] text-[14px] leading-relaxed text-mute">{p.body}</span>
              </button>
            )
          })}
        </div>

        {/* summary + continue */}
        <div aria-live="polite" className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${chosen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
          <div className="overflow-hidden">
            {chosen && (
              <div className="mt-12 flex flex-col gap-8 border border-line p-7 md:flex-row md:items-center md:justify-between md:p-10">
                <dl className="grid grid-cols-2 gap-x-10 gap-y-4 text-[14px] md:grid-cols-4">
                  <div>
                    <dt className="eyebrow !text-[10px]">Package</dt>
                    <dd className="mt-2 font-display font-semibold">{chosen.label}</dd>
                  </div>
                  <div>
                    <dt className="eyebrow !text-[10px]">Reels</dt>
                    <dd className="mt-2 font-display font-semibold">{chosen.reels} / month</dd>
                  </div>
                  <div>
                    <dt className="eyebrow !text-[10px]">Fee</dt>
                    <dd className="mt-2 font-display font-semibold">{chosen.price} / month</dd>
                  </div>
                  <div>
                    <dt className="eyebrow !text-[10px]">Business</dt>
                    <dd className="mt-2 font-display font-semibold">
                      {cat ? (
                        cat.label
                      ) : (
                        <button type="button" onClick={() => scrollToEl('#gonda')} className="text-gold underline decoration-gold/40 underline-offset-4">
                          Choose on the map
                        </button>
                      )}
                    </dd>
                  </div>
                </dl>
                <button type="button" onClick={openEnquiry} className="btn-line shrink-0 self-start md:self-auto">
                  CONTINUE <span aria-hidden>→</span>
                </button>
              </div>
            )}
          </div>
        </div>
        <p className="mt-6 text-[12px] leading-relaxed text-white/40">
          Selecting a package is not an agreement or a payment. Formal acceptance happens through the DELWii client agreement.
        </p>

        {/* terms */}
        <div className="pc-terms rv mt-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h3 className="font-display text-[clamp(20px,2vw,26px)] font-semibold tracking-[0.04em]">TERMS &amp; CONDITIONS</h3>
            <a href={contact.agreementPdf} target="_blank" rel="noopener" className="font-display text-[11px] font-semibold tracking-[0.24em] text-gold underline decoration-gold/40 underline-offset-[6px] hover:decoration-gold">
              VIEW THE COMPLETE CLIENT AGREEMENT (PDF)
            </a>
          </div>
          <div className="mt-8 border-t border-line">
            {terms.map((group, gi) => {
              const open = openTerm === gi
              return (
                <div key={group.title} className="border-b border-line">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenTerm(open ? null : gi)}
                    className="flex w-full items-center justify-between gap-6 py-6 text-left"
                  >
                    <span className="font-display text-[13px] font-semibold tracking-[0.2em]">
                      <span className="mr-5 text-gold">{String(gi + 1).padStart(2, '0')}</span>
                      {group.title}
                    </span>
                    <span className={`relative h-3 w-3 shrink-0 transition-transform duration-500 ${open ? 'rotate-45' : ''}`} aria-hidden>
                      <span className="absolute left-0 top-1/2 h-px w-full bg-white" />
                      <span className="absolute left-1/2 top-0 h-full w-px bg-white" />
                    </span>
                  </button>
                  <div className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                    <div className="overflow-hidden">
                      <dl className="grid gap-6 pb-10 md:grid-cols-[260px_1fr] md:gap-x-12">
                        {group.items.map(([k, v]) => (
                          <div key={k} className="contents">
                            <dt className="font-display text-[13px] font-semibold text-white">{k}</dt>
                            <dd className="-mt-4 text-[14px] leading-relaxed text-mute md:mt-0">{v}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
