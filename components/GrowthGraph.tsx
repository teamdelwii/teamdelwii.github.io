'use client'
import { useEffect, useMemo, useRef } from 'react'
import { clamp, range, rng } from '@/lib/math'
import { gsap, motion } from '@/lib/scroll'

/**
 * The cinematic growth graph behind the opening. A fixed SVG layer whose line
 * grows from bottom-left toward top-right with scroll (opening progress), with
 * a soft gold head, milestones and a slow camera pan. When the Gonda map
 * section arrives, the view dives into the graph's head and dissolves.
 */
const VW = 1600
const VH = 900
const N = 46

function buildPoints() {
  const r = rng(11)
  const pts: [number, number][] = []
  let drift = 0
  for (let i = 0; i < N; i++) {
    const x = i / (N - 1)
    drift = drift * 0.55 + (r() - 0.45) * 0.05
    const y = 0.03 + 0.9 * Math.pow(x, 1.28) + drift * (0.4 + x)
    pts.push([-60 + x * (VW + 120), VH - 20 - y * (VH - 60)])
  }
  return pts
}

/** Catmull-Rom → cubic Bézier path. */
function smoothPath(p: [number, number][]) {
  let d = `M ${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i]
    const p1 = p[i]
    const p2 = p[i + 1]
    const p3 = p[i + 2] ?? p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return d
}

const MILESTONES = [7, 15, 23, 30, 37, 44]

export function GrowthGraph() {
  const { main, ghost, area, miles } = useMemo(() => {
    const pts = buildPoints()
    const ghostPts = pts.map(([x, y], i) => [x, y + 70 + Math.sin(i * 0.7) * 14 + i * 2.2] as [number, number])
    const mainD = smoothPath(pts)
    return {
      main: mainD,
      ghost: smoothPath(ghostPts),
      area: `${mainD} L ${VW + 60} ${VH + 40} L -60 ${VH + 40} Z`,
      miles: MILESTONES.map((i, k) => ({ x: pts[i][0], y: pts[i][1], label: String(k + 1).padStart(2, '0') })),
    }
  }, [])

  const root = useRef<HTMLDivElement>(null)
  const cam = useRef<SVGGElement>(null)
  const line = useRef<SVGPathElement>(null)
  const ghostRef = useRef<SVGPathElement>(null)
  const areaClip = useRef<SVGRectElement>(null)
  const head = useRef<SVGGElement>(null)
  const milesRef = useRef<(SVGGElement | null)[]>([])

  useEffect(() => {
    const path = line.current!
    const gpath = ghostRef.current!
    const L = path.getTotalLength()
    const GL = gpath.getTotalLength()
    path.style.strokeDasharray = `${L} ${L}`
    gpath.style.strokeDasharray = `${GL} ${GL}`

    // Load-in: the line draws its first stretch before any scroll.
    const intro = { v: motion.reduced ? 1 : 0 }
    const tween = motion.reduced ? null : gsap.to(intro, { v: 1, duration: 2.8, delay: 0.25, ease: 'power3.inOut' })

    let last = -1
    const render = () => {
      const op = clamp(window.scrollY / Math.max(1, window.innerHeight))
      const enter = range(op, 0.45, 1.05)
      const gp = clamp(0.62 * intro.v + 0.38 * op)
      const key = gp * 10000 + enter * 7 + (motion.mobile ? 0.5 : 0)
      if (key === last) return
      last = key

      if (root.current) {
        root.current.style.opacity = String(0.5 * clamp(1 - enter * 1.15))
        root.current.style.visibility = enter >= 1 ? 'hidden' : 'visible'
      }
      path.style.strokeDashoffset = String(L * (1 - gp))
      gpath.style.strokeDashoffset = String(GL * (1 - clamp(gp * 0.97)))
      const hp = path.getPointAtLength(L * Math.max(gp, 0.001))
      areaClip.current?.setAttribute('width', String(Math.max(0, hp.x + 60)))
      head.current?.setAttribute('transform', `translate(${hp.x.toFixed(1)} ${hp.y.toFixed(1)})`)
      milesRef.current.forEach((m, i) => {
        if (!m) return
        const on = hp.x >= miles[i].x - 2
        m.style.opacity = on ? '1' : '0'
      })
      // camera: slow pan keeps the head in frame; on map entry, dive into the head
      const panX = -gp * 150
      const panY = gp * 95
      const s = 1 + gp * 0.06 + enter * enter * 1.2
      const ox = hp.x
      const oy = hp.y
      cam.current?.setAttribute(
        'transform',
        `translate(${panX.toFixed(1)} ${panY.toFixed(1)}) translate(${ox} ${oy}) scale(${s.toFixed(4)}) translate(${-ox} ${-oy})`,
      )
    }
    gsap.ticker.add(render)
    return () => {
      gsap.ticker.remove(render)
      tween?.kill()
    }
  }, [miles])

  return (
    <div ref={root} className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      <svg className="h-full w-full" viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="gg-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#D6AD3D" stopOpacity="0.11" />
            <stop offset="0.6" stopColor="#D6AD3D" stopOpacity="0.02" />
            <stop offset="1" stopColor="#D6AD3D" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="gg-line" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.25" />
            <stop offset="0.55" stopColor="#ffffff" stopOpacity="0.7" />
            <stop offset="1" stopColor="#D6AD3D" stopOpacity="1" />
          </linearGradient>
          <radialGradient id="gg-glow">
            <stop offset="0" stopColor="#D6AD3D" stopOpacity="0.32" />
            <stop offset="1" stopColor="#D6AD3D" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="gg-vignette" cx="0.5" cy="0.5" r="0.7">
            <stop offset="0" stopColor="#000" stopOpacity="0.82" />
            <stop offset="0.38" stopColor="#000" stopOpacity="0.35" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <clipPath id="gg-clip">
            <rect ref={areaClip} x="-60" y="-200" width="0" height={VH + 400} />
          </clipPath>
        </defs>

        <g ref={cam}>
          {/* grid — barely there, gives depth to the pan */}
          <g stroke="#ffffff" strokeOpacity="0.045" strokeWidth="1">
            {Array.from({ length: 14 }, (_, i) => (
              <line key={`v${i}`} x1={-200 + i * 160} y1={-300} x2={-200 + i * 160} y2={VH + 300} />
            ))}
            {Array.from({ length: 12 }, (_, i) => (
              <line key={`h${i}`} x1={-300} y1={-200 + i * 110} x2={VW + 300} y2={-200 + i * 110} />
            ))}
          </g>
          <g stroke="#ffffff" strokeOpacity="0.18">
            {Array.from({ length: 30 }, (_, i) => (
              <line key={i} x1={-200 + i * 80} y1={VH - 8} x2={-200 + i * 80} y2={VH - (i % 2 ? 14 : 22)} />
            ))}
          </g>

          <path d={area} fill="url(#gg-area)" clipPath="url(#gg-clip)" />
          <path ref={ghostRef} d={ghost} fill="none" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="1" />
          <path ref={line} d={main} fill="none" stroke="url(#gg-line)" strokeWidth="1.6" strokeLinecap="round" />

          {miles.map((m, i) => (
            <g
              key={m.label}
              ref={(el) => {
                milesRef.current[i] = el
              }}
              style={{ opacity: 0, transition: 'opacity .8s ease' }}
            >
              <line x1={m.x} y1={m.y + 10} x2={m.x} y2={VH} stroke="#D6AD3D" strokeOpacity="0.18" strokeDasharray="2 5" />
              <rect x={m.x - 4} y={m.y - 4} width="8" height="8" fill="#000" stroke="#D6AD3D" strokeWidth="1.2" transform={`rotate(45 ${m.x} ${m.y})`} />
              <text x={m.x + 12} y={m.y - 12} fill="#A0A0A0" fontSize="11" letterSpacing="2.5" fontFamily="var(--font-manrope)">
                {m.label}
              </text>
            </g>
          ))}

          <g ref={head}>
            <circle r="90" fill="url(#gg-glow)" />
            <circle r="3.4" fill="#D6AD3D" />
            <circle r="9" fill="none" stroke="#D6AD3D" strokeOpacity="0.45" />
          </g>
        </g>

        {/* keeps the logo the hero: a soft dark pool at the centre */}
        <rect x="0" y="0" width={VW} height={VH} fill="url(#gg-vignette)" />
      </svg>
    </div>
  )
}
