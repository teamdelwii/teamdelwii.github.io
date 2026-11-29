'use client'
import { useGSAP } from '@gsap/react'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useEffect, useRef } from 'react'
import { categories, gondaPlaces, mapCamera, mapCopy } from '@/config/site'
import { clamp, lerp, range } from '@/lib/math'
import { mapStyle } from '@/lib/mapStyle'
import { gsap, motion, progress, trackSection } from '@/lib/scroll'
import { useSelection } from '@/lib/selection'

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/** Camera pose at section progress p — eased between geographic keyframes. */
function cameraAt(p: number) {
  const k = mapCamera
  let i = 0
  while (i < k.length - 2 && p > k[i + 1].p) i++
  const a = k[i]
  const b = k[i + 1]
  const t = ease(clamp((p - a.p) / (b.p - a.p)))
  return {
    lng: lerp(a.lng, b.lng, t),
    lat: lerp(a.lat, b.lat, t),
    zoom: lerp(a.zoom, b.zoom, t),
    pitch: lerp(a.pitch, b.pitch, t),
    bearing: lerp(a.bearing, b.bearing, t),
  }
}

/**
 * 03 — GONDA. A geographically accurate, scroll-driven 3D camera journey over
 * the real city (OSM roads, buildings, terrain) with progressive markers, and
 * the business-category picker on the right.
 */
export default function MapSection() {
  const el = useRef<HTMLElement>(null)
  const mapEl = useRef<HTMLDivElement>(null)
  const fadeEl = useRef<HTMLDivElement>(null)
  const { category, setCategory } = useSelection()
  const selected = categories.find((c) => c.id === category)

  // Map + camera
  useEffect(() => {
    let disposed = false
    let map: import('maplibre-gl').Map | null = null
    let markers: { el: HTMLElement; at: number }[] = []
    let raf = 0
    let visible = false
    let lastKey = ''

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: '200px' })
    io.observe(el.current!)

    import('maplibre-gl').then(({ default: maplibregl }) => {
      if (disposed || !mapEl.current) return
      const start = cameraAt(0)
      map = new maplibregl.Map({
        container: mapEl.current,
        style: mapStyle,
        center: [start.lng, start.lat],
        zoom: start.zoom,
        pitch: start.pitch,
        bearing: start.bearing,
        interactive: false,
        attributionControl: { compact: true },
        maxPitch: 75,
        pixelRatio: Math.min(window.devicePixelRatio, motion.tier === 'high' ? 2 : 1.5),
        fadeDuration: 200,
      })
      map.on('load', () => {
        if (motion.tier !== 'low') map?.setTerrain({ source: 'dem', exaggeration: 1.6 })
      })
      markers = gondaPlaces.map((pl) => {
        // MapLibre writes opacity on the marker element itself, so animate an inner node
        const wrap = document.createElement('div')
        const m = document.createElement('div')
        m.className = 'gmark'
        m.innerHTML = `<span class="gmark-dot"></span><span class="gmark-label">${pl.name}<span class="gmark-note">${pl.note}</span></span>`
        wrap.appendChild(m)
        new maplibregl.Marker({ element: wrap, anchor: 'left', offset: [-4, 0], opacityWhenCovered: '1' }).setLngLat([pl.lng, pl.lat]).addTo(map!)
        return { el: m, at: pl.at }
      })

      const t0 = performance.now()
      const loop = () => {
        raf = requestAnimationFrame(loop)
        if (!visible || !map) return
        const p = progress.map ?? 0
        const cam = cameraAt(p)
        // gentle, bounded drift so the city never feels like a still frame
        const time = (performance.now() - t0) / 1000
        const sway = motion.reduced ? 0 : Math.sin(time * 0.12) * 2.5
        const w = window.innerWidth
        const h = window.innerHeight
        const padding = w >= 1024 ? { left: 0, right: w * 0.42, top: 0, bottom: 0 } : { left: 0, right: 0, top: 0, bottom: h * 0.42 }
        const key = `${p.toFixed(5)}|${sway.toFixed(2)}|${w}|${h}`
        if (key === lastKey) return
        lastKey = key
        map.jumpTo({ center: [cam.lng, cam.lat], zoom: cam.zoom, pitch: cam.pitch, bearing: cam.bearing + sway, padding })
        markers.forEach((mk) => (mk.el.dataset.on = String(p >= mk.at)))
      }
      loop()
    })

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      io.disconnect()
      map?.remove()
    }
  }, [])

  // Scroll-scrubbed copy + fades
  useGSAP(
    () => {
      const section = el.current!
      const untrack = trackSection('map', section, (p) => {
        if (mapEl.current) mapEl.current.style.opacity = String(range(p, 0.01, 0.09))
        if (fadeEl.current) fadeEl.current.style.opacity = String(range(p, 0.93, 1))
      })
      if (motion.reduced) {
        gsap.set(section.querySelectorAll('.rv'), { opacity: 1 })
        return untrack
      }
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.6 } })
      section.querySelectorAll('.mp-h').forEach((h, i) => {
        tl.fromTo(h, { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: 0.05, ease: 'power3.out' }, 0.08 + i * 0.035)
      })
      tl.fromTo('.mp-support', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.05 }, 0.2)
        .to('.mp-intro', { opacity: 0.0, y: -30, duration: 0.06 }, 0.36)
        .fromTo('.mp-choose', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.04 }, 0.4)
      section.querySelectorAll('.mp-cat').forEach((c, i) => {
        tl.fromTo(c, { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.03, ease: 'power2.out' }, 0.42 + i * 0.012)
      })
      tl.to({}, { duration: 0.05 }, 0.95)
      return untrack
    },
    { scope: el },
  )

  return (
    <section ref={el} id="gonda" aria-label="Gonda — choose your business category" className="relative h-[720svh] max-md:h-[560svh]">
      <div className="pin">
        <div className="absolute inset-0" aria-hidden>
          <div ref={mapEl} className="h-full w-full opacity-0" />
        </div>
        {/* legibility: darken the text side only */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,transparent_35%,rgba(0,0,0,.78)_68%,rgba(0,0,0,.92))] max-lg:bg-[linear-gradient(180deg,transparent_30%,rgba(0,0,0,.85)_58%,#000_80%)]" />

        <div className="absolute inset-y-0 right-0 flex w-full flex-col justify-end px-6 pb-16 lg:w-[44%] lg:justify-center lg:px-14 lg:pb-0 xl:px-20">
          <div className="relative">
            <div className="mp-intro">
              <h2 className="display text-[clamp(30px,4.2vw,64px)] leading-[1.02]">
                {mapCopy.heading.map((l, i) => (
                  <span key={l} className={`mp-h rv block ${i === 2 ? 'text-gold' : ''}`}>
                    {l}
                  </span>
                ))}
              </h2>
              <p className="mp-support rv mt-6 max-w-[380px] text-[15px] leading-relaxed text-mute md:text-[17px]">{mapCopy.support}</p>
            </div>

            <div className="absolute inset-x-0 bottom-0 lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2 [html.rm_&]:static [html.rm_&]:mt-10 [html.rm_&]:translate-y-0">
              <p className="mp-choose rv eyebrow mb-5 !text-white lg:mb-7">{mapCopy.choose}</p>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-1 lg:grid-cols-1 lg:gap-y-[7px]" role="radiogroup" aria-label="Business category">
                {categories.map((c, i) => {
                  const on = c.id === category
                  return (
                    <li key={c.id} className="mp-cat rv">
                      <button
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => setCategory(on ? null : c.id)}
                        className={`group flex w-full items-baseline gap-2 py-1 text-left font-display text-[10px] leading-tight lg:gap-3 font-semibold tracking-[0.14em] transition-colors lg:text-[13px] ${on ? 'text-white' : 'text-white/55 hover:text-white'}`}
                      >
                        <span className={`w-5 shrink-0 text-[9px] tracking-[0.1em] ${on ? 'text-gold' : 'text-white/30'}`}>{String(i + 1).padStart(2, '0')}</span>
                        <span className="gold-underline" data-on={on}>
                          {c.label}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
              <p aria-live="polite" className="mt-4 min-h-[44px] max-w-[400px] font-display text-[14px] font-medium leading-snug text-white lg:mt-8 lg:text-[19px]">
                {selected ? (
                  <span key={selected.id} className="block animate-[msg_.6s_cubic-bezier(.22,1,.36,1)]">
                    <span className="mr-2 text-gold">—</span>
                    {selected.message}
                  </span>
                ) : null}
              </p>
            </div>
          </div>
        </div>

        <div ref={fadeEl} className="pointer-events-none absolute inset-0 bg-black opacity-0" />
      </div>
      <style>{`@keyframes msg{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}`}</style>
    </section>
  )
}
