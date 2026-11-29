import * as THREE from 'three'

/**
 * Procedural canvas textures for the transformation film. Several are
 * "progressive": they redraw at a given step so the UI builds on screen as
 * the visitor scrolls (profile, script, reel publishing).
 */
export const GOLD = '#D6AD3D'

export const font = () => {
  if (typeof document === 'undefined') return 'sans-serif'
  const v = getComputedStyle(document.documentElement).getPropertyValue('--font-manrope').trim()
  return v ? `${v}, sans-serif` : 'sans-serif'
}

export function canvasTex(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return { c, ctx, tex }
}

export function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** Single-line label on transparent background. Returns texture + aspect. */
export function label(text: string, opts: { size?: number; color?: string; weight?: number; spacing?: number; sub?: string } = {}) {
  const size = opts.size ?? 44
  const pad = 12
  const meas = document.createElement('canvas').getContext('2d')!
  meas.font = `${opts.weight ?? 700} ${size}px ${font()}`
  const spacing = opts.spacing ?? size * 0.22
  const w = Math.ceil(meas.measureText(text).width + spacing * text.length + pad * 2)
  const h = Math.ceil(size * (opts.sub ? 2.3 : 1.4) + pad * 2)
  const { ctx, tex } = canvasTex(w, h)
  ctx.font = `${opts.weight ?? 700} ${size}px ${font()}`
  ;(ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${spacing}px`
  ctx.fillStyle = opts.color ?? '#ffffff'
  ctx.textBaseline = 'top'
  ctx.fillText(text, pad, pad)
  if (opts.sub) {
    ctx.font = `500 ${size * 0.62}px ${font()}`
    ctx.fillStyle = '#8a8a8a'
    ctx.fillText(opts.sub, pad, pad + size * 1.35)
  }
  tex.needsUpdate = true
  return { tex, aspect: w / h }
}

/* ───────────── storefront ───────────── */

export function plaster(seed = 1, base = '#7d776d') {
  const { ctx, tex } = canvasTex(256, 256)
  ctx.fillStyle = base
  ctx.fillRect(0, 0, 256, 256)
  let s = seed
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.06})`
    ctx.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 3)
  }
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = `rgba(40,30,20,${0.05 + r() * 0.06})`
    ctx.fillRect(r() * 256, 0, 2 + r() * 10, 256)
  }
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.needsUpdate = true
  return tex
}

export function shutter() {
  const { ctx, tex } = canvasTex(256, 256)
  ctx.fillStyle = '#5f5c57'
  ctx.fillRect(0, 0, 256, 256)
  for (let y = 0; y < 256; y += 10) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)'
    ctx.fillRect(0, y, 256, 2)
    ctx.fillStyle = 'rgba(255,255,255,0.07)'
    ctx.fillRect(0, y + 3, 256, 2)
  }
  tex.needsUpdate = true
  return tex
}

export function oldSign() {
  const { ctx, tex } = canvasTex(512, 96)
  ctx.fillStyle = '#b9b2a2'
  ctx.fillRect(0, 0, 512, 96)
  ctx.fillStyle = 'rgba(60,45,25,0.25)'
  for (let i = 0; i < 30; i++) ctx.fillRect(Math.random() * 512, Math.random() * 96, 20 + Math.random() * 40, 2)
  ctx.fillStyle = 'rgba(40,40,40,0.55)'
  ctx.font = `600 44px Georgia, serif`
  ctx.textAlign = 'center'
  ctx.fillText('STORE', 256, 64)
  tex.needsUpdate = true
  return tex
}

export function newSign() {
  const { ctx, tex } = canvasTex(1024, 180)
  ctx.fillStyle = '#060606'
  ctx.fillRect(0, 0, 1024, 180)
  ctx.strokeStyle = GOLD
  ctx.lineWidth = 3
  ctx.strokeRect(10, 10, 1004, 160)
  ctx.shadowColor = 'rgba(214,173,61,0.85)'
  ctx.shadowBlur = 24
  ctx.fillStyle = '#F1D27A'
  ctx.font = `800 84px ${font()}`
  ;(ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '18px'
  ctx.textAlign = 'center'
  ctx.fillText('YOUR BRAND', 520, 120)
  tex.needsUpdate = true
  return tex
}

export function warmWindow() {
  const { ctx, tex } = canvasTex(512, 384)
  const g = ctx.createLinearGradient(0, 0, 0, 384)
  g.addColorStop(0, '#f6dfa8')
  g.addColorStop(1, '#8a5d1c')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 512, 384)
  // shelves + products silhouettes
  for (let row = 0; row < 3; row++) {
    const y = 110 + row * 100
    ctx.fillStyle = 'rgba(30,18,6,0.85)'
    ctx.fillRect(20, y, 472, 8)
    for (let i = 0; i < 8; i++) {
      const w = 30 + ((i * 7 + row * 3) % 4) * 6
      const h = 40 + ((i * 5 + row) % 3) * 16
      ctx.fillStyle = i % 3 === 0 ? 'rgba(25,15,5,0.9)' : i % 3 === 1 ? 'rgba(255,245,220,0.85)' : 'rgba(150,100,30,0.9)'
      rr(ctx, 34 + i * 58, y - h, w, h, 6)
      ctx.fill()
    }
  }
  tex.needsUpdate = true
  return tex
}

/* ───────────── instagram profile (progressive) ───────────── */

export const PROFILE_STEPS = 16

export function profileScreen() {
  const W = 720
  const H = 1552
  const t = canvasTex(W, H)
  const { ctx } = t
  const draw = (step: number) => {
    const F = font()
    ctx.fillStyle = '#070707'
    ctx.fillRect(0, 0, W, H)
    if (step < 1) {
      t.tex.needsUpdate = true
      return
    }
    ctx.fillStyle = '#fff'
    ctx.font = `600 26px ${F}`
    ctx.fillText('9:41', 48, 62)
    ctx.fillRect(W - 110, 44, 56, 22)
    ctx.font = `700 34px ${F}`
    ctx.fillText('yourbusiness', 48, 150)
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 3
    for (let i = 0; i < 3; i++) ctx.fillRect(W - 92, 124 + i * 12, 40, 3)

    if (step >= 2) {
      // avatar with brand mark
      ctx.save()
      ctx.beginPath()
      ctx.arc(140, 300, 92, 0, Math.PI * 2)
      ctx.strokeStyle = GOLD
      ctx.lineWidth = 6
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(140, 300, 80, 0, Math.PI * 2)
      ctx.fillStyle = '#000'
      ctx.fill()
      ctx.fillStyle = '#fff'
      ctx.font = `800 56px ${F}`
      ctx.textAlign = 'center'
      ctx.fillText('YB', 140, 320)
      ctx.restore()
    }
    if (step >= 3) {
      ctx.fillStyle = '#fff'
      ctx.font = `700 38px ${F}`
      ctx.fillText('Your Business', 270, 286)
      ctx.fillStyle = '#8f8f8f'
      ctx.font = `500 26px ${F}`
      ctx.fillText('Local business · Gonda', 270, 330)
    }
    if (step >= 4) {
      ctx.fillStyle = '#e6e6e6'
      ctx.font = `500 27px ${F}`
      ctx.fillText('Crafted with care, made for our city.', 48, 452)
      ctx.fillText('Visit us · Gonda, Uttar Pradesh', 48, 494)
      ctx.fillStyle = GOLD
      ctx.fillText('Contact · Directions · Website', 48, 536)
    }
    if (step >= 5) {
      const bw = (W - 96 - 24) / 3
      ;['Follow', 'Message', 'Contact'].forEach((l, i) => {
        const x = 48 + i * (bw + 12)
        rr(ctx, x, 584, bw, 64, 14)
        if (i === 0) {
          ctx.fillStyle = GOLD
          ctx.fill()
        } else {
          ctx.fillStyle = '#1b1b1b'
          ctx.fill()
        }
        ctx.fillStyle = i === 0 ? '#000' : '#fff'
        ctx.font = `700 26px ${F}`
        ctx.textAlign = 'center'
        ctx.fillText(l, x + bw / 2, 625)
        ctx.textAlign = 'left'
      })
    }
    if (step >= 6) {
      ;['STORY', 'WORK', 'TEAM', 'VISIT'].forEach((l, i) => {
        const x = 110 + i * 166
        ctx.beginPath()
        ctx.arc(x, 750, 52, 0, Math.PI * 2)
        ctx.strokeStyle = '#333'
        ctx.lineWidth = 3
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(x, 750, 42, 0, Math.PI * 2)
        ctx.fillStyle = i === 0 ? '#2a2414' : '#151515'
        ctx.fill()
        ctx.fillStyle = '#bbb'
        ctx.font = `600 20px ${F}`
        ctx.textAlign = 'center'
        ctx.fillText(l, x, 838)
        ctx.textAlign = 'left'
      })
      ctx.fillStyle = '#222'
      ctx.fillRect(0, 880, W, 2)
    }
    const tiles = Math.max(0, step - 6)
    const ts = (W - 8) / 3
    for (let i = 0; i < Math.min(9, tiles); i++) {
      const x = (i % 3) * (ts + 4)
      const y = 890 + Math.floor(i / 3) * (ts * 1.25 + 4)
      const g = ctx.createLinearGradient(x, y, x + ts, y + ts * 1.25)
      const warm = (i * 37) % 3
      g.addColorStop(0, warm === 0 ? '#2b2416' : warm === 1 ? '#1c1c1c' : '#262626')
      g.addColorStop(1, '#0b0b0b')
      ctx.fillStyle = g
      ctx.fillRect(x, y, ts, ts * 1.25)
      ctx.strokeStyle = i % 4 === 0 ? GOLD : 'rgba(255,255,255,0.25)'
      ctx.lineWidth = 3
      ctx.beginPath()
      if (i % 3 === 0) ctx.arc(x + ts / 2, y + ts * 0.62, ts * 0.18, 0, Math.PI * 2)
      else if (i % 3 === 1) ctx.rect(x + ts * 0.32, y + ts * 0.42, ts * 0.36, ts * 0.42)
      else {
        ctx.moveTo(x + ts * 0.3, y + ts * 0.85)
        ctx.lineTo(x + ts * 0.5, y + ts * 0.45)
        ctx.lineTo(x + ts * 0.7, y + ts * 0.85)
      }
      ctx.stroke()
      // reel glyph
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.moveTo(x + ts - 40, y + 18)
      ctx.lineTo(x + ts - 20, y + 30)
      ctx.lineTo(x + ts - 40, y + 42)
      ctx.fill()
    }
    t.tex.needsUpdate = true
  }
  draw(0)
  return { tex: t.tex, draw }
}

/* ───────────── strategy ───────────── */

export function ideaCard(i: number) {
  const { ctx, tex } = canvasTex(512, 200)
  rr(ctx, 4, 4, 504, 192, 18)
  ctx.fillStyle = '#0e0e0e'
  ctx.fill()
  ctx.strokeStyle = i === 0 ? GOLD : '#2e2e2e'
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.fillStyle = GOLD
  ctx.font = `700 26px ${font()}`
  ctx.fillText(`IDEA ${String(i + 1).padStart(2, '0')}`, 32, 56)
  const titles = ['Behind the scenes', 'Product close-ups', 'Owner’s story', 'Customer moments', 'How it’s made', 'Local spotlight']
  ctx.fillStyle = '#fff'
  ctx.font = `600 34px ${font()}`
  ctx.fillText(titles[i % titles.length], 32, 108)
  ctx.fillStyle = '#3a3a3a'
  ctx.fillRect(32, 140, 300, 10)
  ctx.fillRect(32, 160, 200, 10)
  tex.needsUpdate = true
  return tex
}

/* ───────────── script (progressive typing) ───────────── */

export const SCRIPT_LINES: [string, 'title' | 'head' | 'body'][] = [
  ['REEL SCRIPT — 01', 'title'],
  ['HOOK · 0–3s', 'head'],
  ['Open on the storefront. One line that stops the scroll.', 'body'],
  ['SCENE 1', 'head'],
  ['The owner introduces what makes this place different.', 'body'],
  ['SCENE 2', 'head'],
  ['Close-ups: hands, textures, the signature product.', 'body'],
  ['SCENE 3', 'head'],
  ['Real customers, natural light, genuine reactions.', 'body'],
  ['CALL TO ACTION', 'head'],
  ['Visit us in Gonda — location in bio.', 'body'],
]
export const SCRIPT_CHARS = SCRIPT_LINES.reduce((a, [l]) => a + l.length, 0)

export function scriptDoc() {
  const W = 900
  const H = 1200
  const t = canvasTex(W, H)
  const { ctx } = t
  const wrap = (text: string, max: number) => {
    const words = text.split(' ')
    const lines: string[] = []
    let cur = ''
    words.forEach((w) => {
      const test = cur ? `${cur} ${w}` : w
      if (ctx.measureText(test).width > max && cur) {
        lines.push(cur)
        cur = w
      } else cur = test
    })
    if (cur) lines.push(cur)
    return lines
  }
  const draw = (chars: number) => {
    const F = font()
    ctx.fillStyle = '#f3f1ec'
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = GOLD
    ctx.fillRect(0, 0, W, 10)
    let left = chars
    let y = 120
    for (const [line, kind] of SCRIPT_LINES) {
      if (left <= 0) break
      const shown = line.slice(0, left)
      left -= line.length
      if (kind === 'title') {
        ctx.font = `800 46px ${F}`
        ctx.fillStyle = '#0a0a0a'
        ctx.fillText(shown, 80, y)
        y += 40
        ctx.fillStyle = '#d8d3c8'
        ctx.fillRect(80, y, W - 160, 2)
        y += 80
      } else if (kind === 'head') {
        ctx.font = `800 26px ${F}`
        ctx.fillStyle = '#9b7a1f'
        ctx.fillText(shown, 80, y)
        y += 50
      } else {
        ctx.font = `500 32px ${F}`
        ctx.fillStyle = '#222'
        wrap(shown, W - 160).forEach((l) => {
          ctx.fillText(l, 80, y)
          y += 46
        })
        y += 36
      }
    }
    // caret
    if (chars < SCRIPT_CHARS && chars > 0) {
      ctx.fillStyle = GOLD
      ctx.fillRect(80, y - 30, 4, 34)
    }
    t.tex.needsUpdate = true
  }
  draw(0)
  return { tex: t.tex, draw }
}

/* ───────────── shoot / edit frames ───────────── */

/** A vertical 9:16 frame of the "shot": subject, product, light. */
export function videoFrame(graded: boolean, caption = true) {
  const W = 540
  const H = 960
  const { ctx, tex } = canvasTex(W, H)
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.38, 40, W * 0.5, H * 0.5, H * 0.75)
  if (graded) {
    bg.addColorStop(0, '#6e5428')
    bg.addColorStop(0.45, '#231a0c')
    bg.addColorStop(1, '#050403')
  } else {
    bg.addColorStop(0, '#5a5a58')
    bg.addColorStop(0.5, '#262626')
    bg.addColorStop(1, '#101010')
  }
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  // subject silhouette
  ctx.fillStyle = graded ? '#0d0904' : '#1a1a1a'
  ctx.beginPath()
  ctx.arc(W / 2, 360, 70, 0, Math.PI * 2)
  ctx.fill()
  rr(ctx, W / 2 - 130, 440, 260, 420, 90)
  ctx.fill()
  // rim light
  ctx.strokeStyle = graded ? 'rgba(241,210,122,0.85)' : 'rgba(220,220,220,0.4)'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.arc(W / 2, 360, 72, -Math.PI * 0.9, -Math.PI * 0.2)
  ctx.stroke()
  // counter + product
  ctx.fillStyle = graded ? '#140f07' : '#202020'
  ctx.fillRect(0, 700, W, 260)
  ctx.fillStyle = graded ? '#D6AD3D' : '#9a9a9a'
  rr(ctx, W / 2 + 70, 600, 56, 100, 10)
  ctx.fill()
  if (caption) {
    ctx.font = `800 38px ${font()}`
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fff'
    ctx.fillText('MADE FOR', W / 2, 790)
    ctx.fillStyle = graded ? '#F1D27A' : '#fff'
    ctx.fillText('YOUR CITY.', W / 2, 838)
  }
  tex.needsUpdate = true
  return tex
}

export function monitorView() {
  const { ctx, c, tex } = canvasTex(640, 400)
  const f = videoFrame(false, false).image as HTMLCanvasElement
  ctx.fillStyle = '#050505'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.drawImage(f, 0, 200, 540, 540, 120, 0, 400, 400)
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'
  ctx.lineWidth = 2
  ctx.strokeRect(200, 30, 240, 340)
  ctx.fillStyle = '#e23b3b'
  ctx.beginPath()
  ctx.arc(40, 36, 10, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.font = `700 22px ${font()}`
  ctx.fillText('REC', 58, 44)
  ctx.fillText('4K', 560, 44)
  tex.needsUpdate = true
  return tex
}

/* ───────────── publishing (progressive) ───────────── */

export function reelScreen() {
  const W = 720
  const H = 1552
  const t = canvasTex(W, H)
  const { ctx } = t
  const frame = videoFrame(true).image as HTMLCanvasElement
  const draw = (state: number, pct: number) => {
    const F = font()
    ctx.fillStyle = '#050403'
    ctx.fillRect(0, 0, W, H)
    ctx.drawImage(frame, 0, 40, W, W * (16 / 9))
    const shade = ctx.createLinearGradient(0, H * 0.6, 0, H)
    shade.addColorStop(0, 'rgba(0,0,0,0)')
    shade.addColorStop(1, 'rgba(0,0,0,0.85)')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#fff'
    ctx.font = `700 34px ${F}`
    ctx.fillText(state < 2 ? 'New reel' : 'Reels', 48, 120)
    // side actions (icons only)
    ;[0, 1, 2].forEach((i) => {
      const y = H - 560 + i * 120
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 4
      ctx.beginPath()
      if (i === 0) {
        ctx.moveTo(W - 70, y + 18)
        ctx.bezierCurveTo(W - 110, y - 10, W - 96, y - 34, W - 70, y - 12)
        ctx.bezierCurveTo(W - 44, y - 34, W - 30, y - 10, W - 70, y + 18)
      } else if (i === 1) ctx.arc(W - 70, y - 6, 22, 0, Math.PI * 2)
      else {
        ctx.moveTo(W - 94, y - 6)
        ctx.lineTo(W - 46, y - 26)
        ctx.lineTo(W - 62, y + 18)
        ctx.closePath()
      }
      ctx.stroke()
    })
    ctx.fillStyle = '#fff'
    ctx.font = `700 30px ${F}`
    ctx.fillText('yourbusiness', 48, H - 250)
    ctx.font = `500 26px ${F}`
    ctx.fillStyle = '#ddd'
    ctx.fillText('Made for your city. Visit us in Gonda.', 48, H - 205)

    if (state === 0) {
      rr(ctx, 48, H - 150, W - 96, 84, 18)
      ctx.fillStyle = GOLD
      ctx.fill()
      ctx.fillStyle = '#000'
      ctx.font = `800 30px ${F}`
      ctx.textAlign = 'center'
      ctx.fillText('SHARE REEL', W / 2, H - 96)
      ctx.textAlign = 'left'
    } else if (state === 1) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)'
      ctx.fillRect(0, 0, W, H)
      ctx.lineWidth = 10
      ctx.strokeStyle = 'rgba(255,255,255,0.15)'
      ctx.beginPath()
      ctx.arc(W / 2, H / 2, 90, 0, Math.PI * 2)
      ctx.stroke()
      ctx.strokeStyle = GOLD
      ctx.beginPath()
      ctx.arc(W / 2, H / 2, 90, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct)
      ctx.stroke()
      ctx.fillStyle = '#fff'
      ctx.font = `700 28px ${F}`
      ctx.textAlign = 'center'
      ctx.fillText('Publishing', W / 2, H / 2 + 160)
      ctx.textAlign = 'left'
    } else {
      rr(ctx, 48, 170, W - 96, 96, 20)
      ctx.fillStyle = 'rgba(12,12,12,0.92)'
      ctx.fill()
      ctx.strokeStyle = GOLD
      ctx.lineWidth = 3
      ctx.stroke()
      ctx.strokeStyle = GOLD
      ctx.lineWidth = 6
      ctx.beginPath()
      ctx.moveTo(92, 218)
      ctx.lineTo(108, 234)
      ctx.lineTo(136, 200)
      ctx.stroke()
      ctx.fillStyle = '#fff'
      ctx.font = `700 28px ${F}`
      ctx.fillText('Your reel is live', 160, 228)
    }
    t.tex.needsUpdate = true
  }
  draw(0, 0)
  return { tex: t.tex, draw }
}
