/**
 * DELWii wordmark, redrawn as strokes from the supplied logo so it can be
 * rendered crisply at any size and constructed line-by-line in the finale.
 * Letters are 47-unit strokes (white); the two square "i" dots are gold.
 */
const W = 47

export const LOGO_VIEWBOX = '25 25 1955 272'

/** Centre-line paths of every white stroke, in drawing order. */
export const logoStrokes = [
  // D (top-left bevel comes from the clip path)
  { d: 'M 0 48.5 H 225 A 106.5 112.5 0 0 1 225 273.5 H 48.5 V 115', clip: 'lg-clip-d' },
  // E
  { d: 'M 475 48.5 H 757' },
  { d: 'M 475 161.5 H 757' },
  { d: 'M 475 273.5 H 757' },
  // L
  { d: 'M 923.5 25 V 273.5 H 1155' },
  // W
  { d: 'M 1152.4 -20 L 1305.5 299 L 1391.5 120', clip: 'lg-clip-w' },
  { d: 'M 1373.3 -20 L 1520 299 L 1666.7 -20', clip: 'lg-clip-w' },
  // i i
  { d: 'M 1788.5 112 V 297' },
  { d: 'M 1955.5 112 V 297' },
]

export const logoDots = [
  { x: 1765, y: 25 },
  { x: 1932, y: 25 },
]

export function LogoDefs({ id = '' }: { id?: string }) {
  return (
    <defs>
      <clipPath id={`lg-clip-d${id}`}>
        <polygon points="0,0 420,0 420,330 0,330 0,100 100,100" />
      </clipPath>
      <clipPath id={`lg-clip-w${id}`}>
        <rect x="1100" y="25" width="620" height="272" />
      </clipPath>
    </defs>
  )
}

export function Logo({ className = '', title = 'DELWii', id = '', stroke = '#fff' }: { className?: string; title?: string; id?: string; stroke?: string }) {
  return (
    <svg className={className} viewBox={LOGO_VIEWBOX} role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg">
      <LogoDefs id={id} />
      <g fill="none" stroke={stroke} strokeWidth={W} strokeLinejoin="miter" strokeMiterlimit={6}>
        {logoStrokes.map((s, i) => (
          <path key={i} d={s.d} clipPath={s.clip ? `url(#${s.clip}${id})` : undefined} />
        ))}
      </g>
      {logoDots.map((d, i) => (
        <rect key={i} x={d.x} y={d.y} width={W} height={W} fill="#D6AD3D" />
      ))}
    </svg>
  )
}

export const LOGO_STROKE = W
