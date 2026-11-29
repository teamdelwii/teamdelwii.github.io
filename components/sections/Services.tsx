'use client'
import { useGSAP } from '@gsap/react'
import { useRef, useState } from 'react'
import { services } from '@/config/site'
import { gsap, motion } from '@/lib/scroll'

/** Thin-line motifs used as the subtle background preview for each service. */
function Motif({ id }: { id: (typeof services)[number]['id'] }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1, vectorEffect: 'non-scaling-stroke' as const }
  switch (id) {
    case 'social':
      return (
        <g {...common}>
          <rect x="70" y="20" width="160" height="260" rx="22" />
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={86 + (i % 3) * 44} y={120 + Math.floor(i / 3) * 50} width="40" height="46" />
          ))}
          <circle cx="110" cy="72" r="18" stroke="#D6AD3D" />
        </g>
      )
    case 'performance':
      return (
        <g {...common}>
          <path d="M20 260 H280 M20 260 V30" />
          <path d="M30 240 C 90 230, 120 190, 160 170 S 230 90, 270 50" stroke="#D6AD3D" />
          {[60, 110, 160, 210, 260].map((x, i) => (
            <rect key={x} x={x - 12} y={250 - (i + 1) * 34} width="24" height={(i + 1) * 34} />
          ))}
        </g>
      )
    case 'video':
      return (
        <g {...common}>
          <rect x="95" y="20" width="110" height="196" />
          <path d="M135 92 L175 118 L135 144 Z" stroke="#D6AD3D" />
          <path d="M20 250 H280 M20 266 H280" />
          {[30, 90, 140, 210].map((x) => (
            <rect key={x} x={x} y="244" width={x === 140 ? 60 : 50} height="12" />
          ))}
        </g>
      )
    case 'brand':
      return (
        <g {...common}>
          <circle cx="150" cy="150" r="110" />
          <circle cx="150" cy="150" r="70" />
          <path d="M150 20 V280 M20 150 H280" />
          <rect x="140" y="140" width="20" height="20" transform="rotate(45 150 150)" stroke="#D6AD3D" />
        </g>
      )
    case 'web':
      return (
        <g {...common}>
          <rect x="20" y="40" width="260" height="200" />
          <path d="M20 70 H280" />
          <circle cx="38" cy="55" r="4" />
          <circle cx="52" cy="55" r="4" />
          <rect x="44" y="96" width="120" height="16" stroke="#D6AD3D" />
          <rect x="44" y="124" width="200" height="8" />
          <rect x="44" y="160" width="96" height="56" />
          <rect x="148" y="160" width="96" height="56" />
        </g>
      )
    default:
      return (
        <g {...common}>
          <rect x="30" y="40" width="240" height="220" />
          <path d="M30 80 H270" />
          {Array.from({ length: 28 }, (_, i) => (
            <rect key={i} x={40 + (i % 7) * 33} y={92 + Math.floor(i / 7) * 40} width="27" height="32" stroke={[3, 9, 12, 18, 23].includes(i) ? '#D6AD3D' : undefined} />
          ))}
        </g>
      )
  }
}

/** 07 — WHAT WE DO. Large type, thin dividers, a quiet line preview per service. */
export function Services() {
  const el = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      if (motion.reduced) {
        gsap.set(el.current!.querySelectorAll('.rv'), { opacity: 1 })
        return
      }
      gsap.fromTo('.sv-h', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.sv-h', start: 'top 85%' } })
      gsap.utils.toArray<HTMLElement>('.sv-row').forEach((r, i) => {
        gsap.fromTo(r, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, delay: i * 0.06, ease: 'power3.out', scrollTrigger: { trigger: r, start: 'top 92%' } })
      })
    },
    { scope: el },
  )

  return (
    <section ref={el} id="services" aria-label="What we do" className="relative bg-black px-6 py-32 md:px-16 md:py-44 lg:px-24">
      <div className="mx-auto grid max-w-[1400px] gap-16 lg:grid-cols-[1.25fr_1fr] lg:gap-24">
        <div>
          <h2 className="sv-h rv display text-[clamp(44px,7vw,104px)]">
            WHAT WE <span className="text-gold">DO.</span>
          </h2>
          <ul className="mt-16 border-t border-line">
            {services.map((s, i) => {
              const on = i === active
              return (
                <li key={s.id} className="sv-row rv border-b border-line">
                  <button
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(i)}
                    aria-expanded={on}
                    className="group flex w-full items-baseline gap-6 py-6 text-left md:py-8"
                  >
                    <span className={`w-8 shrink-0 font-display text-[11px] tracking-[0.2em] transition-colors ${on ? 'text-gold' : 'text-white/30'}`}>{String(i + 1).padStart(2, '0')}</span>
                    <span className="flex-1">
                      <span
                        className={`gold-underline inline-block font-display text-[clamp(20px,2.6vw,38px)] font-semibold tracking-[-0.015em] transition-colors duration-300 ${on ? 'text-white' : 'text-white/45 group-hover:text-white/80'}`}
                        data-on={on}
                      >
                        {s.title}
                      </span>
                      <span
                        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${on ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                      >
                        <span className="overflow-hidden">
                          <span className="block max-w-[520px] pt-5 text-[15px] leading-relaxed text-mute md:text-[16px]">{s.body}</span>
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="relative hidden lg:block" aria-hidden>
          <div className="sticky top-[22vh] aspect-square w-full text-white/25">
            {services.map((s, i) => (
              <svg
                key={s.id}
                viewBox="0 0 300 300"
                className={`absolute inset-0 h-full w-full transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${i === active ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
              >
                <Motif id={s.id} />
              </svg>
            ))}
            <span className="absolute -bottom-10 left-0 font-display text-[11px] tracking-[0.3em] text-white/30">
              {String(active + 1).padStart(2, '0')} / {String(services.length).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
