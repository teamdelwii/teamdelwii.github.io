'use client'
import { AnimatePresence, motion as fm } from 'framer-motion'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { categories, contact, describePackage, editingPackages, packages, performancePackages, planGroups, type PackageId, type PlanGroupId } from '@/config/site'
import { lockScroll } from '@/lib/scroll'
import { useSelection } from '@/lib/selection'

const ease = [0.22, 1, 0.36, 1] as const
const STEPS = ['About you', 'Your business', 'Your plan'] as const

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } },
}
const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } },
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <fm.label variants={item} className="group grid gap-1">
      <span className="eyebrow text-[10px]! transition-colors group-focus-within:text-gold!">
        {label}
        {required && <span className="text-gold"> *</span>}
      </span>
      {children}
    </fm.label>
  )
}

const groupPackages: Record<PlanGroupId, { id: PackageId; top: string; bottom: string }[]> = {
  digital: packages.map((p) => ({ id: p.id, top: `${p.reels} reels`, bottom: `${p.price}/mo` })),
  performance: performancePackages.map((p) => ({ id: p.id, top: p.name.split(' ')[0], bottom: `${p.price}/mo` })),
  editing: editingPackages.map((p) => ({ id: p.id, top: p.id === 'e1' ? 'Watermark' : 'No watermark', bottom: `${p.price}/video` })),
}

/**
 * Enquiry drawer: three short animated steps, pre-filled with the business
 * type and plan chosen on the page. Sends via WhatsApp or email — an enquiry
 * only, never an agreement or payment.
 */
export function EnquiryModal() {
  const { enquiryOpen, closeEnquiry, category, setCategory, pkg, setPkg } = useSelection()
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [done, setDone] = useState<null | 'whatsapp' | 'email'>(null)
  const [error, setError] = useState('')
  const [f, setF] = useState({ name: '', phone: '', email: '', business: '', address: '', social: '' })
  const [group, setGroup] = useState<PlanGroupId>('digital')
  const firstRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!enquiryOpen) return
    lockScroll(true)
    setStep(0)
    setDone(null)
    setError('')
    const g = describePackage(pkg)?.group
    if (g) setGroup(g)
    const t = setTimeout(() => firstRef.current?.focus(), 450)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeEnquiry()
    window.addEventListener('keydown', onKey)
    return () => {
      lockScroll(false)
      clearTimeout(t)
      window.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enquiryOpen, closeEnquiry])

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((v) => ({ ...v, [k]: e.target.value }))

  const validate = (s: number) => {
    if (s === 0) {
      if (!f.name.trim()) return 'Please tell us your name.'
      if (!/^[0-9+\-\s]{10,15}$/.test(f.phone.trim())) return 'Please enter a valid contact number.'
      if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) return 'That email doesn’t look right.'
    }
    if (s === 1 && !f.business.trim()) return 'Please add your business name.'
    return ''
  }
  const go = (to: number) => {
    if (to > step) {
      const err = validate(step)
      if (err) {
        setError(err)
        return
      }
    }
    setError('')
    setDir(to > step ? 1 : -1)
    setStep(to)
  }

  const message = () => {
    const cat = categories.find((c) => c.id === category)
    const p = describePackage(pkg)
    return [
      'DELWii — NEW ENQUIRY',
      '',
      `Name: ${f.name}`,
      `Business: ${f.business}`,
      `Category: ${cat?.label ?? 'Not selected'}`,
      `Contact number: ${f.phone}`,
      `Email: ${f.email || '—'}`,
      `Business address: ${f.address || '—'}`,
      `Instagram / social: ${f.social || '—'}`,
      `Service: ${planGroups.find((g) => g.id === (p?.group ?? group))?.label ?? '—'}`,
      `Plan: ${p ? `${p.title} · ${p.price}` : 'Not selected'}`,
    ].join('\n')
  }

  const send = (via: 'whatsapp' | 'email') => (e?: FormEvent) => {
    e?.preventDefault()
    for (const s of [0, 1]) {
      const err = validate(s)
      if (err) {
        setError(err)
        setDir(-1)
        setStep(s)
        return
      }
    }
    const text = message()
    const url =
      via === 'whatsapp'
        ? `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(text)}`
        : `mailto:${contact.email}?subject=${encodeURIComponent(`DELWii enquiry — ${f.business}`)}&body=${encodeURIComponent(text)}`
    window.open(url, via === 'whatsapp' ? '_blank' : '_self', 'noopener')
    setDone(via)
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (step < 2) go(step + 1)
    else send('whatsapp')()
  }

  const chosen = describePackage(pkg)

  return (
    <AnimatePresence>
      {enquiryOpen && (
        <fm.div key="enq" className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Enquiry form" initial="closed" animate="open" exit="closed">
          <fm.div
            className="absolute inset-0 bg-black/85 backdrop-blur-sm"
            variants={{ closed: { opacity: 0 }, open: { opacity: 1 } }}
            transition={{ duration: 0.4 }}
            onClick={closeEnquiry}
          />
          <fm.div
            data-lenis-prevent
            variants={{ closed: { x: '100%' }, open: { x: 0 } }}
            transition={{ duration: 0.7, ease }}
            className="absolute inset-y-0 right-0 flex w-full max-w-[620px] flex-col overflow-hidden border-l border-line bg-[#030303]"
          >
            {/* gold edge light */}
            <fm.span
              className="pointer-events-none absolute left-0 top-0 h-full w-px bg-gradient-to-b from-transparent via-gold to-transparent"
              variants={{ closed: { opacity: 0, scaleY: 0 }, open: { opacity: 1, scaleY: 1 } }}
              transition={{ duration: 1.1, delay: 0.25, ease }}
            />

            <header className="flex items-start justify-between px-6 pb-6 pt-8 md:px-12 md:pt-12">
              <div>
                <p className="eyebrow">Enquiry</p>
                <h2 className="display mt-3 text-[clamp(28px,3.6vw,44px)]">
                  LET&apos;S BUILD SOMETHING <span className="text-gold">BIG.</span>
                </h2>
              </div>
              <button type="button" onClick={closeEnquiry} aria-label="Close" className="group relative mt-1 h-9 w-9 shrink-0 border border-line transition-colors hover:border-gold">
                <span className="absolute left-1/2 top-1/2 h-px w-4 -translate-x-1/2 rotate-45 bg-white" />
                <span className="absolute left-1/2 top-1/2 h-px w-4 -translate-x-1/2 -rotate-45 bg-white" />
              </button>
            </header>

            {!done && (
              <nav aria-label="Steps" className="grid grid-cols-3 gap-2 px-6 md:px-12">
                {STEPS.map((s, i) => (
                  <button key={s} type="button" onClick={() => i < step && go(i)} className="text-left" disabled={i > step}>
                    <span className="relative block h-px bg-line">
                      <fm.span className="absolute inset-0 origin-left bg-gold" initial={false} animate={{ scaleX: i <= step ? 1 : 0 }} transition={{ duration: 0.6, ease }} />
                    </span>
                    <span className={`mt-3 block font-display text-[10px] font-semibold tracking-[0.2em] ${i === step ? 'text-white' : i < step ? 'text-gold' : 'text-white/30'}`}>
                      {String(i + 1).padStart(2, '0')} {s.toUpperCase()}
                    </span>
                  </button>
                ))}
              </nav>
            )}

            <form onSubmit={onSubmit} className="relative flex-1 overflow-y-auto px-6 pb-8 pt-8 md:px-12" noValidate>
              <AnimatePresence mode="wait" custom={dir}>
                {done ? (
                  <fm.div key="done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease }} className="flex flex-col items-start pt-6">
                    <svg viewBox="0 0 64 64" className="h-16 w-16" aria-hidden>
                      <fm.circle cx="32" cy="32" r="30" fill="none" stroke="#D6AD3D" strokeWidth="1.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease }} />
                      <fm.path d="M20 33 L28 41 L45 23" fill="none" stroke="#D6AD3D" strokeWidth="2.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.7, ease }} />
                    </svg>
                    <h3 className="display mt-8 text-[clamp(26px,3vw,38px)]">Your enquiry is ready.</h3>
                    <p className="mt-4 max-w-[440px] text-[15px] leading-relaxed text-mute">
                      {done === 'whatsapp' ? 'WhatsApp has opened with your details — just press Send.' : 'Your email app has opened with your details — just press Send.'} We usually reply within a day.
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">
                      <button type="button" onClick={send(done === 'whatsapp' ? 'email' : 'whatsapp')} className="btn-line border-line!">
                        {done === 'whatsapp' ? 'ALSO SEND BY EMAIL' : 'ALSO SEND ON WHATSAPP'}
                      </button>
                      <button type="button" onClick={closeEnquiry} className="btn-line">
                        DONE
                      </button>
                    </div>
                  </fm.div>
                ) : (
                  <fm.div
                    key={step}
                    custom={dir}
                    variants={{
                      enter: (d: number) => ({ opacity: 0, x: d * 40 }),
                      center: { opacity: 1, x: 0 },
                      exit: (d: number) => ({ opacity: 0, x: d * -40 }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.4, ease }}
                  >
                    <fm.div variants={stagger} initial="hidden" animate="show" className="grid gap-7">
                      {step === 0 && (
                        <>
                          <Field label="Your name" required>
                            <input ref={firstRef} value={f.name} onChange={set('name')} autoComplete="name" className="field" placeholder="Full name" />
                          </Field>
                          <Field label="Contact number" required>
                            <input value={f.phone} onChange={set('phone')} type="tel" inputMode="tel" autoComplete="tel" className="field" placeholder="+91 98765 43210" />
                          </Field>
                          <Field label="Email">
                            <input value={f.email} onChange={set('email')} type="email" autoComplete="email" className="field" placeholder="you@business.com" />
                          </Field>
                        </>
                      )}
                      {step === 1 && (
                        <>
                          <Field label="Business name" required>
                            <input value={f.business} onChange={set('business')} autoComplete="organization" className="field" placeholder="Business / brand name" autoFocus />
                          </Field>
                          <fm.fieldset variants={item}>
                            <legend className="eyebrow text-[10px]!">Business type</legend>
                            <div className="mt-3 flex flex-wrap gap-2">
                              {categories.map((c) => {
                                const on = c.id === category
                                return (
                                  <button
                                    key={c.id}
                                    type="button"
                                    aria-pressed={on}
                                    onClick={() => setCategory(on ? null : c.id)}
                                    className={`border px-3 py-2 font-display text-[10px] font-semibold tracking-[0.12em] transition-all duration-300 ${on ? 'border-gold bg-gold text-black' : 'border-line text-white/60 hover:border-white/40 hover:text-white'}`}
                                  >
                                    {c.label}
                                  </button>
                                )
                              })}
                            </div>
                          </fm.fieldset>
                          <Field label="Business address">
                            <input value={f.address} onChange={set('address')} autoComplete="street-address" className="field" placeholder="Area, Gonda" />
                          </Field>
                          <Field label="Instagram / social media page">
                            <input value={f.social} onChange={set('social')} className="field" placeholder="@yourbusiness" />
                          </Field>
                        </>
                      )}
                      {step === 2 && (
                        <>
                          <fm.div variants={item}>
                            <p className="eyebrow text-[10px]!">Service</p>
                            <div className="mt-3 grid grid-cols-3 border border-line">
                              {planGroups.map((g, i) => (
                                <button
                                  key={g.id}
                                  type="button"
                                  onClick={() => setGroup(g.id)}
                                  className={`relative px-2 py-3 font-display text-[10px] font-semibold tracking-[0.14em] transition-colors ${i > 0 ? 'border-l border-line' : ''} ${group === g.id ? 'text-white' : 'text-white/45 hover:text-white'}`}
                                >
                                  {g.short.toUpperCase()}
                                  {group === g.id && <fm.span layoutId="enq-group" className="absolute inset-x-0 bottom-0 h-px bg-gold" />}
                                </button>
                              ))}
                            </div>
                          </fm.div>
                          <fm.div variants={item}>
                            <p className="eyebrow text-[10px]!">Plan</p>
                            <div className={`mt-3 grid border border-line ${groupPackages[group].length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                              {groupPackages[group].map((p, i) => {
                                const on = pkg === p.id
                                return (
                                  <button
                                    key={p.id}
                                    type="button"
                                    aria-pressed={on}
                                    onClick={() => setPkg(on ? null : p.id)}
                                    className={`px-2 py-4 text-center transition-colors duration-300 ${i > 0 ? 'border-l border-line' : ''} ${on ? 'bg-[#0d0b05]' : 'hover:bg-[#080808]'}`}
                                  >
                                    <span className={`block font-display text-[14px] font-bold ${on ? 'text-gold' : 'text-white'}`}>{p.top}</span>
                                    <span className="mt-1 block font-display text-[10px] tracking-[0.1em] text-white/50">{p.bottom}</span>
                                  </button>
                                )
                              })}
                            </div>
                          </fm.div>
                          <fm.div variants={item} className="border border-line p-5 text-[13px]">
                            <p className="eyebrow text-[9px]!">Summary</p>
                            <p className="mt-3 font-display font-semibold">{f.business || 'Your business'}</p>
                            <p className="mt-1 text-mute">
                              {categories.find((c) => c.id === category)?.label ?? 'Business type not chosen'} · {chosen ? `${chosen.title} · ${chosen.price}` : 'No plan chosen yet'}
                            </p>
                          </fm.div>
                          <fm.p variants={item} className="text-[12px] leading-relaxed text-white/40">
                            This is an enquiry, not a booking or payment. Formal acceptance happens through the{' '}
                            <a href={contact.agreementPdf} target="_blank" rel="noopener" className="text-white/70 underline underline-offset-4">
                              DELWii client agreement
                            </a>
                            .
                          </fm.p>
                        </>
                      )}
                    </fm.div>
                  </fm.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {error && (
                  <fm.p key={error} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6 text-[13px] text-gold" role="alert">
                    {error}
                  </fm.p>
                )}
              </AnimatePresence>

              {!done && (
                <div className="mt-10 flex flex-wrap items-center gap-3">
                  {step > 0 && (
                    <button type="button" onClick={() => go(step - 1)} className="btn-line border-line! px-5!">
                      ←
                    </button>
                  )}
                  {step < 2 ? (
                    <button type="submit" className="btn-line flex-1 justify-center bg-gold text-black! hover:bg-white! sm:flex-none">
                      NEXT <span aria-hidden>→</span>
                    </button>
                  ) : (
                    <>
                      <button type="submit" className="btn-line flex-1 justify-center bg-gold text-black! hover:bg-white! sm:flex-none">
                        SEND ON WHATSAPP
                      </button>
                      <button type="button" onClick={send('email')} className="btn-line flex-1 justify-center border-line! sm:flex-none">
                        SEND BY EMAIL
                      </button>
                    </>
                  )}
                </div>
              )}
            </form>
          </fm.div>
        </fm.div>
      )}
    </AnimatePresence>
  )
}
