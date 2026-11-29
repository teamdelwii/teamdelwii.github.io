'use client'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { categories, contact, packages } from '@/config/site'
import { lockScroll } from '@/lib/scroll'
import { useSelection } from '@/lib/selection'

/**
 * Clean enquiry form, pre-filled with the category chosen on the map and the
 * package chosen in pricing. Sends via WhatsApp or email. This is an enquiry
 * only — no agreement or payment is created here.
 */
export function EnquiryModal() {
  const { enquiryOpen, closeEnquiry, category, setCategory, pkg, setPkg } = useSelection()
  const dialog = useRef<HTMLDivElement>(null)
  const first = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!enquiryOpen) return
    lockScroll(true)
    const t = setTimeout(() => first.current?.focus(), 350)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeEnquiry()
    window.addEventListener('keydown', onKey)
    return () => {
      lockScroll(false)
      clearTimeout(t)
      window.removeEventListener('keydown', onKey)
    }
  }, [enquiryOpen, closeEnquiry])

  const compose = (form: HTMLFormElement) => {
    const d = new FormData(form)
    const cat = categories.find((c) => c.id === d.get('category'))
    const p = packages.find((x) => x.id === d.get('package'))
    const lines = [
      'DELWii — NEW ENQUIRY',
      '',
      `Name: ${d.get('name')}`,
      `Business: ${d.get('business')}`,
      `Category: ${cat?.label ?? 'Not selected'}`,
      `Contact number: ${d.get('phone')}`,
      `Email: ${d.get('email') || '—'}`,
      `Business address: ${d.get('address') || '—'}`,
      `Instagram / social: ${d.get('social') || '—'}`,
      `Package: ${p ? `${p.label} · ${p.reels} reels/month · ${p.price}/month` : 'Not selected'}`,
    ]
    return { text: lines.join('\n'), business: String(d.get('business') || '') }
  }

  const send = (via: 'whatsapp' | 'email') => (e?: FormEvent) => {
    e?.preventDefault()
    const form = dialog.current?.querySelector('form')
    if (!form) return
    if (!form.reportValidity()) {
      setError('Please fill in your name, business name and contact number.')
      return
    }
    setError('')
    const { text, business } = compose(form)
    const url =
      via === 'whatsapp'
        ? `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(text)}`
        : `mailto:${contact.email}?subject=${encodeURIComponent(`DELWii enquiry — ${business}`)}&body=${encodeURIComponent(text)}`
    window.open(url, via === 'whatsapp' ? '_blank' : '_self', 'noopener')
  }

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label="Enquiry form"
      aria-hidden={!enquiryOpen}
      className={`fixed inset-0 z-50 transition-opacity duration-500 ${enquiryOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}
    >
      <div className="absolute inset-0 bg-black/90" onClick={closeEnquiry} />
      <div
        data-lenis-prevent
        className={`absolute inset-y-0 right-0 w-full max-w-[640px] overflow-y-auto border-l border-line bg-black px-6 py-10 transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] md:px-14 md:py-14 ${enquiryOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="eyebrow">Enquiry</p>
            <h2 className="display mt-4 text-[clamp(30px,4vw,48px)]">
              LET&apos;S BUILD
              <br />
              SOMETHING <span className="text-gold">BIG.</span>
            </h2>
          </div>
          <button type="button" onClick={closeEnquiry} aria-label="Close" className="relative mt-1 h-8 w-8 shrink-0">
            <span className="absolute left-1/2 top-1/2 h-px w-6 -translate-x-1/2 rotate-45 bg-white" />
            <span className="absolute left-1/2 top-1/2 h-px w-6 -translate-x-1/2 -rotate-45 bg-white" />
          </button>
        </div>

        <form onSubmit={send('whatsapp')} className="mt-12 grid gap-7" noValidate={false}>
          <label className="grid gap-1">
            <span className="eyebrow !text-[10px]">Client name *</span>
            <input ref={first} name="name" required autoComplete="name" className="field" placeholder="Your full name" />
          </label>
          <label className="grid gap-1">
            <span className="eyebrow !text-[10px]">Business name *</span>
            <input name="business" required autoComplete="organization" className="field" placeholder="Business / brand name" />
          </label>
          <label className="grid gap-1">
            <span className="eyebrow !text-[10px]">Business category</span>
            <select name="category" value={category ?? ''} onChange={(e) => setCategory((e.target.value || null) as never)} className="field appearance-none">
              <option value="" className="bg-black">
                Select category
              </option>
              {categories.map((c) => (
                <option key={c.id} value={c.id} className="bg-black">
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <div className="grid gap-7 md:grid-cols-2">
            <label className="grid gap-1">
              <span className="eyebrow !text-[10px]">Contact number *</span>
              <input name="phone" type="tel" required inputMode="tel" autoComplete="tel" pattern="[0-9+\-\s]{10,15}" className="field" placeholder="+91" />
            </label>
            <label className="grid gap-1">
              <span className="eyebrow !text-[10px]">Email</span>
              <input name="email" type="email" autoComplete="email" className="field" placeholder="you@business.com" />
            </label>
          </div>
          <label className="grid gap-1">
            <span className="eyebrow !text-[10px]">Business address</span>
            <input name="address" autoComplete="street-address" className="field" placeholder="Area, Gonda" />
          </label>
          <label className="grid gap-1">
            <span className="eyebrow !text-[10px]">Instagram / social media page</span>
            <input name="social" className="field" placeholder="@yourbusiness" />
          </label>
          <fieldset>
            <legend className="eyebrow !text-[10px]">Package</legend>
            <div className="mt-3 grid grid-cols-3 border border-line">
              {packages.map((p, i) => (
                <label key={p.id} className={`cursor-pointer px-3 py-4 text-center transition-colors ${i > 0 ? 'border-l border-line' : ''} ${pkg === p.id ? 'bg-[#0d0b05] text-white' : 'text-white/50 hover:text-white'}`}>
                  <input type="radio" name="package" value={p.id} checked={pkg === p.id} onChange={() => setPkg(p.id)} className="sr-only" />
                  <span className={`block font-display text-[22px] font-bold ${pkg === p.id ? 'text-gold' : ''}`}>{p.reels}</span>
                  <span className="block font-display text-[10px] tracking-[0.14em]">REELS · {p.price}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {error && <p className="text-[13px] text-gold">{error}</p>}

          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <button type="submit" className="btn-line justify-center bg-gold !text-black hover:!bg-white">
              SEND ON WHATSAPP
            </button>
            <button type="button" onClick={send('email')} className="btn-line justify-center !border-line">
              SEND BY EMAIL
            </button>
          </div>
          <p className="text-[12px] leading-relaxed text-white/40">
            This is an enquiry, not a booking. Selecting a package does not create an agreement or payment. Formal acceptance happens through the{' '}
            <a href={contact.agreementPdf} target="_blank" rel="noopener" className="text-white/70 underline underline-offset-4">
              DELWii client agreement
            </a>{' '}
            and its digital signature process.
          </p>
        </form>
      </div>
    </div>
  )
}
