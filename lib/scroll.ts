import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
// phones: don't re-measure every time the address bar shows/hides (prevents jumps)
ScrollTrigger.config({ ignoreMobileResize: true })

/**
 * One smooth-scroll clock for the whole site: Lenis is driven from GSAP's
 * ticker so ScrollTrigger, Lenis and every imperative scroll reader agree.
 */
let lenis: Lenis | null = null

export const motion = {
  reduced: false,
  mobile: false,
  tier: 'high' as 'high' | 'mid' | 'low',
}

/** Section progress values (0..1), written by ScrollTriggers, read in rAF loops. */
export const progress: Record<string, number> = {}

export function startScroll() {
  motion.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]reduced=1/.test(location.search)
  const setTier = () => {
    const w = window.innerWidth
    motion.mobile = w < 768
    const coarse = window.matchMedia('(pointer: coarse)').matches
    motion.tier = w < 768 || (coarse && w < 1100) ? 'low' : w < 1200 || (navigator.hardwareConcurrency || 4) <= 4 ? 'mid' : 'high'
  }
  setTier()
  window.addEventListener('resize', setTier)

  let tick: ((t: number) => void) | null = null
  if (!motion.reduced) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.2 })
    lenis.on('scroll', ScrollTrigger.update)
    tick = (t: number) => lenis?.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    if (process.env.NODE_ENV !== 'production') (window as unknown as { __lenis: Lenis }).__lenis = lenis
  }
  if (process.env.NODE_ENV !== 'production') Object.assign(window, { __gsap: gsap, __ST: ScrollTrigger, __progress: progress })
  return () => {
    window.removeEventListener('resize', setTier)
    if (tick) gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

export function scrollToEl(target: string | HTMLElement, offset = 0) {
  const el = typeof target === 'string' ? (document.querySelector(target) as HTMLElement | null) : target
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset, duration: 2, easing: (t) => 1 - Math.pow(1 - t, 4) })
  else el.scrollIntoView({ behavior: motion.reduced ? 'auto' : 'smooth' })
}

export function lockScroll(locked: boolean) {
  if (locked) lenis?.stop()
  else lenis?.start()
  document.documentElement.classList.toggle('scroll-locked', locked)
}

/** Track a tall pinned section's progress (top hits top → bottom hits bottom). */
export function trackSection(id: string, el: HTMLElement, onUpdate?: (p: number) => void) {
  progress[id] = 0
  const st = ScrollTrigger.create({
    trigger: el,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      progress[id] = self.progress
      onUpdate?.(self.progress)
    },
    onRefresh: (self) => {
      progress[id] = self.progress
      onUpdate?.(self.progress)
    },
  })
  return () => st.kill()
}

export { gsap, ScrollTrigger }
