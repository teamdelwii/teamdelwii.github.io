'use client'
import { useGSAP } from '@gsap/react'
import { AnimatePresence, motion as fm } from 'framer-motion'
import { useRef, useState } from 'react'
import {
  categories,
  contact,
  describePackage,
  editingBadge,
  editingNote,
  editingPackages,
  packageNote,
  packages,
  performancePackages,
  performancePromise,
  performanceTerms,
  planGroups,
  terms,
  type PackageId,
  type PlanGroupId,
} from '@/config/site'
import { gsap, motion } from '@/lib/scroll'
import { useSelection } from '@/lib/selection'

const ease = [0.22, 1, 0.36, 1] as const

function Diamond({ on }: { on: boolean }) {
  return <span className={`h-3 w-3 rotate-45 border transition-colors ${on ? 'border-gold bg-gold' : 'border-[#3a3a3a]'}`} aria-hidden />
}

/** Column shell shared by every package card. */
function Card({ id, on, onPick, i, children }: { id: PackageId; on: boolean; onPick: (id: PackageId) => void; i: number; children: React.ReactNode }) {
  return (
    <fm.button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={() => onPick(id)}
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: i * 0.08, ease }}
      className={`group relative flex flex-col border-b border-line py-9 text-left transition-colors duration-500 md:border-b-0 md:px-8 md:py-12 ${i > 0 ? 'md:border-l' : ''} ${on ? 'bg-[#0b0a06]' : 'hover:bg-[#070707]'}`}
    >
      <span className={`absolute inset-x-0 top-[-1px] h-px origin-left bg-gold transition-transform duration-700 ${on ? 'scale-x-100' : 'scale-x-0'}`} />
      {children}
    </fm.button>
  )
}

function Terms({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-14 border-t border-line">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-6 py-6 text-left">
        <span className="font-display text-[13px] font-semibold tracking-[0.2em]">{title}</span>
        <span className={`relative h-3 w-3 shrink-0 transition-transform duration-500 ${open ? 'rotate-45' : ''}`} aria-hidden>
          <span className="absolute left-0 top-1/2 h-px w-full bg-white" />
          <span className="absolute left-1/2 top-0 h-full w-px bg-white" />
        </span>
      </button>
      <div className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">{children}</div>
      </div>
    </div>
  )
}

/** PRICING — three kinds of work, each with its own packages and terms. */
export function Pricing() {
  const el = useRef<HTMLElement>(null)
  const { pkg, setPkg, category, openEnquiry } = useSelection()
  const [tab, setTab] = useState<PlanGroupId>('digital')
  const chosen = describePackage(pkg)
  const cat = categories.find((c) => c.id === category)
  const pick = (id: PackageId) => setPkg(pkg === id ? null : id)

  useGSAP(
    () => {
      if (motion.reduced) {
        gsap.set(el.current!.querySelectorAll('.rv'), { opacity: 1 })
        return
      }
      gsap.fromTo('.pc-head > *', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.pc-head', start: 'top 85%' } })
    },
    { scope: el },
  )

  return (
    <section ref={el} id="plans" aria-label="Pricing" className="relative bg-black px-6 py-20 md:px-12 lg:px-20 lg:py-28">
      <div className="mx-auto max-w-[1400px]">
        <div className="pc-head">
          <p className="rv eyebrow">Pricing</p>
          <h2 className="rv display mt-4 text-[clamp(36px,5.6vw,84px)]">
            SELECT YOUR <span className="text-gold">PLAN.</span>
          </h2>
          <p className="rv mt-5 max-w-[620px] text-[15px] leading-relaxed text-mute">
            We run both digital marketing and performance marketing — and edit videos for creators and businesses. Choose what you need.
          </p>
        </div>

        {/* tabs */}
        <div role="tablist" aria-label="Service" className="relative mt-10 flex gap-1 overflow-x-auto border-b border-line [scrollbar-width:none]">
          {planGroups.map((g) => {
            const on = g.id === tab
            return (
              <button
                key={g.id}
                role="tab"
                aria-selected={on}
                onClick={() => setTab(g.id)}
                className={`relative shrink-0 px-4 pb-4 pt-2 font-display text-[11px] font-semibold tracking-[0.22em] transition-colors md:px-6 md:text-[12px] ${on ? 'text-white' : 'text-white/40 hover:text-white/75'}`}
              >
                {g.label}
                {on && <fm.span layoutId="pc-tab" className="absolute inset-x-0 -bottom-px h-px bg-gold" transition={{ duration: 0.5, ease }} />}
              </button>
            )
          })}
        </div>

        <AnimatePresence mode="wait">
          <fm.div key={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }} transition={{ duration: 0.3 }}>
            {tab === 'digital' && (
              <>
                <p className="mt-6 text-[13px] text-white/50">{packageNote}</p>
                <div className="mt-8 grid border-t border-line md:grid-cols-3" role="radiogroup" aria-label="Digital marketing package">
                  {packages.map((p, i) => (
                    <Card key={p.id} id={p.id} on={pkg === p.id} onPick={pick} i={i}>
                      <span className="flex items-center justify-between">
                        <span className={`font-display text-[11px] font-semibold tracking-[0.3em] ${pkg === p.id ? 'text-gold' : 'text-mute'}`}>{p.label}</span>
                        <Diamond on={pkg === p.id} />
                      </span>
                      <span className="display mt-8 text-[clamp(56px,6vw,92px)] leading-none">{p.reels}</span>
                      <span className="mt-3 font-display text-[12px] font-semibold tracking-[0.22em]">PREMIUM REELS / MONTH</span>
                      <span className="mt-8 font-display text-[clamp(24px,2.2vw,32px)] font-semibold">
                        {p.price}
                        <span className="ml-2 text-[13px] font-medium tracking-[0.1em] text-mute">/ MONTH</span>
                      </span>
                      <span className="mt-4 max-w-[300px] text-[14px] leading-relaxed text-mute">{p.body}</span>
                    </Card>
                  ))}
                </div>
                <Terms title="DIGITAL MARKETING — TERMS & CONDITIONS">
                  <div className="pb-8">
                    {terms.map((g) => (
                      <div key={g.title} className="mb-8">
                        <p className="font-display text-[11px] font-semibold tracking-[0.22em] text-gold">{g.title}</p>
                        <dl className="mt-4 grid gap-5 md:grid-cols-[240px_1fr] md:gap-x-10">
                          {g.items.map(([k, v]) => (
                            <div key={k} className="contents">
                              <dt className="font-display text-[13px] font-semibold">{k}</dt>
                              <dd className="-mt-3 text-[14px] leading-relaxed text-mute md:mt-0">{v}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    ))}
                    <a href={contact.agreementPdf} target="_blank" rel="noopener" className="font-display text-[11px] font-semibold tracking-[0.24em] text-gold underline decoration-gold/40 underline-offset-[6px]">
                      VIEW THE COMPLETE CLIENT AGREEMENT (PDF)
                    </a>
                  </div>
                </Terms>
              </>
            )}

            {tab === 'performance' && (
              <>
                <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
                  {performancePromise.map((l) => (
                    <p key={l} className="flex items-center gap-3 font-display text-[12px] font-bold tracking-[0.24em] text-gold">
                      <span className="h-2 w-2 rotate-45 bg-gold" aria-hidden />
                      {l}
                    </p>
                  ))}
                </div>
                <div className="mt-8 grid border-t border-line md:grid-cols-3" role="radiogroup" aria-label="Performance marketing package">
                  {performancePackages.map((p, i) => (
                    <Card key={p.id} id={p.id} on={pkg === p.id} onPick={pick} i={i}>
                      <span className="flex items-center justify-between">
                        <span className={`font-display text-[11px] font-semibold tracking-[0.3em] ${pkg === p.id ? 'text-gold' : 'text-mute'}`}>{p.label}</span>
                        <Diamond on={pkg === p.id} />
                      </span>
                      <span className="mt-6 font-display text-[clamp(20px,1.9vw,26px)] font-bold tracking-[0.02em]">{p.name}</span>
                      <span className="mt-4 font-display text-[clamp(30px,3vw,44px)] font-semibold">
                        {p.price}
                        <span className="ml-2 text-[13px] font-medium tracking-[0.1em] text-mute">/ MONTH</span>
                      </span>
                      <ul className="mt-6 space-y-2.5">
                        {p.features.map((f, k) => (
                          <li key={f} className={`flex gap-3 text-[14px] leading-snug ${k === 0 ? 'text-white' : 'text-mute'}`}>
                            <span className="mt-[7px] h-1 w-1 shrink-0 bg-gold" aria-hidden />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </Card>
                  ))}
                </div>
                <Terms title="PERFORMANCE MARKETING — TERMS & CONDITIONS">
                  <ol className="grid gap-4 pb-8 md:grid-cols-2 md:gap-x-12">
                    {performanceTerms.map((t, i) => (
                      <li key={t} className="flex gap-4 text-[14px] leading-relaxed text-mute">
                        <span className="font-display text-[11px] font-semibold tracking-[0.15em] text-gold">{String(i + 1).padStart(2, '0')}</span>
                        {t}
                      </li>
                    ))}
                  </ol>
                </Terms>
              </>
            )}

            {tab === 'editing' && (
              <>
                <p className="mt-6 inline-flex items-center gap-3 border border-gold/50 px-3 py-2 font-display text-[11px] font-bold tracking-[0.24em] text-gold">
                  <span className="h-2 w-2 rotate-45 bg-gold" aria-hidden />
                  {editingBadge}
                </p>
                <div className="mt-8 grid border-t border-line md:grid-cols-2" role="radiogroup" aria-label="Video editing plan">
                  {editingPackages.map((p, i) => (
                    <Card key={p.id} id={p.id} on={pkg === p.id} onPick={pick} i={i}>
                      <span className="flex items-center justify-between">
                        <span className={`font-display text-[11px] font-semibold tracking-[0.3em] ${pkg === p.id ? 'text-gold' : 'text-mute'}`}>{p.name}</span>
                        <Diamond on={pkg === p.id} />
                      </span>
                      <span className="mt-8 font-display text-[clamp(44px,5vw,72px)] font-bold leading-none">
                        {p.price}
                        <span className="ml-2 text-[13px] font-medium tracking-[0.1em] text-mute">{p.period}</span>
                      </span>
                      <ul className="mt-7 space-y-2.5">
                        {p.features.map((f) => (
                          <li key={f} className="flex gap-3 text-[14px] leading-snug text-mute">
                            <span className="mt-[7px] h-1 w-1 shrink-0 bg-gold" aria-hidden />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </Card>
                  ))}
                </div>
                <Terms title="VIDEO EDITING — TERMS">
                  <p className="pb-8 text-[14px] leading-relaxed text-mute">{editingNote}</p>
                </Terms>
              </>
            )}
          </fm.div>
        </AnimatePresence>

        {/* summary + continue */}
        <AnimatePresence>
          {chosen && (
            <fm.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.5, ease }}
              className="sticky bottom-4 z-20 mt-10 flex flex-col gap-5 border border-line bg-black/90 p-5 backdrop-blur md:flex-row md:items-center md:justify-between md:p-6"
              aria-live="polite"
            >
              <dl className="grid grid-cols-2 gap-x-8 gap-y-3 text-[13px] md:grid-cols-4">
                <div>
                  <dt className="eyebrow text-[9px]!">Service</dt>
                  <dd className="mt-1.5 font-display font-semibold">{planGroups.find((g) => g.id === chosen.group)?.short}</dd>
                </div>
                <div>
                  <dt className="eyebrow text-[9px]!">Plan</dt>
                  <dd className="mt-1.5 font-display font-semibold">{chosen.title}</dd>
                </div>
                <div>
                  <dt className="eyebrow text-[9px]!">Fee</dt>
                  <dd className="mt-1.5 font-display font-semibold">{chosen.price}</dd>
                </div>
                <div>
                  <dt className="eyebrow text-[9px]!">Business</dt>
                  <dd className="mt-1.5 font-display font-semibold">{cat ? cat.label : <span className="text-white/45">Not chosen</span>}</dd>
                </div>
              </dl>
              <button type="button" onClick={openEnquiry} className="btn-line shrink-0 justify-center bg-gold text-black! hover:bg-white!">
                CONTINUE <span aria-hidden>→</span>
              </button>
            </fm.div>
          )}
        </AnimatePresence>
        <p className="mt-5 text-[12px] leading-relaxed text-white/40">
          Selecting a plan is not an agreement or a payment. Formal acceptance happens through the DELWii client agreement.
        </p>
      </div>
    </section>
  )
}
