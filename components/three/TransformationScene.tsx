'use client'
import { Billboard, Environment, Lightformer, RoundedBox } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { clamp, damp, rng } from '@/lib/math'
import { motion } from '@/lib/scroll'
import { film } from './film'
import * as tx from './textures'

/**
 * THE DELWii PROCESS — one continuous, scroll-scrubbed 3D film.
 * Ten stations sit along -Z; the camera travels a single spline through them
 * (passing *through* the phone screen, the monitor, etc.) so there are no cuts.
 *
 *   p 0.00 store · 0.10 profile · 0.20 research · 0.30 strategy · 0.40 script
 *   0.50 shoot · 0.60 edit · 0.70 publish · 0.80 analytics · 0.88 the brand
 */
const T = { p: 0, time: 0 }
const seg = (a: number, b: number) => clamp((T.p - a) / (b - a))
const ez = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const eo = (x: number) => 1 - Math.pow(1 - x, 3)
const between = (a: number, b: number) => T.p >= a && T.p <= b

const Z = { store: 0, research: -16, board: -32, script: -48, shoot: -64, edit: -80, phone: -96, brand: -116 }

type V3 = [number, number, number]
const KEYS: { p: number; pos: V3; look: V3 }[] = [
  { p: 0.0, pos: [0, 1.8, 24], look: [0, 1.3, 0] },
  { p: 0.06, pos: [2.6, 1.5, 10.5], look: [0, 1.3, 0] },
  { p: 0.11, pos: [-0.6, 1.45, 8], look: [0, 1.4, 0] },
  { p: 0.16, pos: [0, 1.4, 6.6], look: [0, 1.4, 0] },
  { p: 0.19, pos: [0, 1.4, 6.2], look: [0, 1.4, 0] },
  { p: 0.215, pos: [0, 1.4, 1.0], look: [0, 1.4, -4] },
  { p: 0.24, pos: [0, 1.6, -5.5], look: [0, 1.1, Z.research] },
  { p: 0.285, pos: [-1.8, 2.7, -6.2], look: [0, 1.1, Z.research] },
  { p: 0.33, pos: [3.6, 2.4, -19.5], look: [-1.2, 1.6, Z.board] },
  { p: 0.385, pos: [-2.2, 2.0, -21.2], look: [-0.3, 1.7, Z.board] },
  { p: 0.43, pos: [1.2, 1.7, -40], look: [0, 1.4, Z.script] },
  { p: 0.48, pos: [0, 1.5, -42.3], look: [0, 1.4, Z.script] },
  { p: 0.535, pos: [4.8, 2.7, -55.2], look: [0, 1.3, Z.shoot - 1.2] },
  { p: 0.59, pos: [-4.4, 2.2, -56.8], look: [0, 1.3, Z.shoot - 1.5] },
  { p: 0.635, pos: [0, 1.9, -72.5], look: [0, 1.5, Z.edit] },
  { p: 0.69, pos: [0, 1.7, -73.6], look: [0, 1.5, Z.edit] },
  { p: 0.735, pos: [0, 1.45, -90.4], look: [0, 1.4, Z.phone] },
  { p: 0.79, pos: [0, 1.4, -90.2], look: [0, 1.4, Z.phone] },
  { p: 0.84, pos: [2.2, 2.2, -87.6], look: [0, 1.6, Z.phone] },
  { p: 0.875, pos: [0, 2.1, -88.2], look: [0, 1.6, Z.phone] },
  { p: 0.92, pos: [1.5, 1.6, -106.5], look: [0, 1.5, Z.brand] },
  { p: 0.955, pos: [-2.4, 1.7, -107.5], look: [0, 1.6, Z.brand] },
  { p: 1.0, pos: [0, 3.6, -95], look: [0, 3.0, Z.brand - 2] },
]

function cr(a: number, b: number, c: number, d: number, t: number) {
  const t2 = t * t
  const t3 = t2 * t
  return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
}
function spline(p: number, key: 'pos' | 'look', out: THREE.Vector3) {
  let i = 0
  while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++
  const k0 = KEYS[Math.max(0, i - 1)][key]
  const k1 = KEYS[i][key]
  const k2 = KEYS[i + 1][key]
  const k3 = KEYS[Math.min(KEYS.length - 1, i + 2)][key]
  const t = clamp((p - KEYS[i].p) / (KEYS[i + 1].p - KEYS[i].p))
  const s = t * t * (3 - 2 * t) * 0.35 + t * 0.65 // soften without stopping dead
  return out.set(cr(k0[0], k1[0], k2[0], k3[0], s), cr(k0[1], k1[1], k2[1], k3[1], s), cr(k0[2], k1[2], k2[2], k3[2], s))
}

function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const scene = useThree((s) => s.scene)
  const size = useThree((s) => s.size)
  const pos = useMemo(() => new THREE.Vector3(), [])
  const look = useMemo(() => new THREE.Vector3(), [])
  const aspect = size.width / Math.max(1, size.height)
  const portrait = aspect < 0.9
  // keep compositions authored for ~16:9 inside narrower windows
  const m = clamp(1.7 / aspect, 1, 2.1)
  useEffect(() => {
    camera.fov = portrait ? 52 : 36
    camera.near = 0.05
    camera.updateProjectionMatrix()
  }, [camera, portrait])
  useFrame((_, dt) => {
    const target = film.p
    T.p = motion.reduced || dt < 0.002 ? target : damp(T.p, target, 3.2, Math.min(dt, 0.05))
    T.time += motion.reduced ? 0 : dt
    spline(T.p, 'pos', pos)
    spline(T.p, 'look', look)
    camera.position.set(look.x + (pos.x - look.x) * m, look.y + (pos.y - look.y) * (portrait ? 1.2 : 1), look.z + (pos.z - look.z) * m)
    // tiny handheld breath, bounded
    if (!motion.reduced) {
      camera.position.x += Math.sin(T.time * 0.5) * 0.04
      camera.position.y += Math.sin(T.time * 0.37) * 0.03
    }
    camera.lookAt(look)
    const fog = scene.fog as THREE.Fog
    const end = seg(0.955, 1)
    fog.near = 9 * m + end * 14
    fog.far = 30 * m + end * 30
  }, -1)
  return null
}

/* ─────────────────────── shared bits ─────────────────────── */

const mats = {
  dark: new THREE.MeshStandardMaterial({ color: '#111111', roughness: 0.55, metalness: 0.3 }),
  body: new THREE.MeshStandardMaterial({ color: '#0d0d0e', roughness: 0.28, metalness: 0.9 }),
  gold: new THREE.MeshStandardMaterial({ color: '#D6AD3D', roughness: 0.28, metalness: 1 }),
  white: new THREE.MeshStandardMaterial({ color: '#e9e9e9', roughness: 0.5 }),
  grey: new THREE.MeshStandardMaterial({ color: '#3a3a3a', roughness: 0.6 }),
  person: new THREE.MeshStandardMaterial({ color: '#2a2a2c', roughness: 0.7 }),
  goldLine: new THREE.LineBasicMaterial({ color: '#D6AD3D', transparent: true, opacity: 0.8 }),
  greyLine: new THREE.LineBasicMaterial({ color: '#3c3c3c', transparent: true, opacity: 0.9 }),
}

/** Spot light whose target lives in the scene (world-space target). */
function Spot({ lightRef, target, ...props }: { lightRef?: React.Ref<THREE.SpotLight>; target: V3 } & Omit<React.ComponentProps<'spotLight'>, 'ref' | 'target'>) {
  const local = useRef<THREE.SpotLight>(null)
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    const l = local.current
    if (!l) return
    l.target.position.set(...target)
    scene.add(l.target)
    l.target.updateMatrixWorld()
    return () => {
      scene.remove(l.target)
    }
  }, [scene, target])
  return (
    <spotLight
      ref={(l) => {
        local.current = l
        if (typeof lightRef === 'function') lightRef(l)
        else if (lightRef) (lightRef as React.MutableRefObject<THREE.SpotLight | null>).current = l
      }}
      {...props}
    />
  )
}

function Label({ text, width, position, sub, color, rotation }: { text: string; width: number; position: V3; sub?: string; color?: string; rotation?: V3 }) {
  const { tex, aspect } = useMemo(() => tx.label(text, { sub, color, size: 44 }), [text, sub, color])
  useEffect(() => () => tex.dispose(), [tex])
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, width / aspect]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  )
}

/** Shows children only while the film is inside [a, b] (saves draw calls). */
function Station({ a, b, children, groupRef, position }: { a: number; b: number; children: ReactNode; groupRef?: React.RefObject<THREE.Group | null>; position?: V3 }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(() => {
    const g = groupRef?.current ?? ref.current
    if (g) g.visible = between(a, b)
  })
  return (
    <group ref={groupRef ?? ref} position={position}>
      {children}
    </group>
  )
}

function Person({ position, rotation = 0, scale = 1, holdPhone = false }: { position: V3; rotation?: number; scale?: number; holdPhone?: boolean }) {
  return (
    <group position={position} rotation-y={rotation} scale={scale}>
      <mesh position={[0, 0.78, 0]} material={mats.person}>
        <capsuleGeometry args={[0.2, 0.75, 6, 14]} />
      </mesh>
      <mesh position={[0, 1.5, 0]} material={mats.person}>
        <sphereGeometry args={[0.15, 20, 16]} />
      </mesh>
      {holdPhone && (
        <mesh position={[0.12, 1.15, 0.22]} rotation-x={-0.5}>
          <boxGeometry args={[0.09, 0.16, 0.012]} />
          <meshBasicMaterial color="#F1D27A" toneMapped={false} />
        </mesh>
      )}
    </group>
  )
}

/* ─────────────────────── 01 THE BUSINESS ─────────────────────── */

function Storefront({ branded }: { branded: boolean }) {
  const t = useMemo(
    () => ({
      wall: tx.plaster(branded ? 3 : 1, branded ? '#1a1916' : '#7d776d'),
      shutter: tx.shutter(),
      sign: branded ? tx.newSign() : tx.oldSign(),
      window: tx.warmWindow(),
    }),
    [branded],
  )
  useEffect(() => () => Object.values(t).forEach((x) => x.dispose()), [t])
  const W = 4.6
  const H = 3.3
  return (
    <group>
      {/* body */}
      <mesh position={[0, H / 2, -0.8]}>
        <boxGeometry args={[W, H, 1.6]} />
        <meshStandardMaterial map={t.wall} roughness={branded ? 0.5 : 0.95} metalness={branded ? 0.3 : 0} />
      </mesh>
      {/* sign */}
      <mesh position={[0, H - 0.42, 0.03]}>
        <planeGeometry args={[W - 0.3, (W - 0.3) * (branded ? 180 / 1024 : 96 / 512)]} />
        <meshStandardMaterial map={t.sign} emissive={branded ? '#ffffff' : '#000000'} emissiveMap={branded ? t.sign : null} emissiveIntensity={branded ? 1.1 : 0} roughness={0.8} />
      </mesh>
      {branded ? (
        <>
          {/* gold trims */}
          <mesh position={[0, H + 0.02, 0.02]} material={mats.gold}>
            <boxGeometry args={[W + 0.1, 0.05, 0.08]} />
          </mesh>
          <mesh position={[0, H - 0.86, 0.06]} material={mats.gold}>
            <boxGeometry args={[W, 0.03, 0.1]} />
          </mesh>
          {/* awning */}
          <mesh position={[0, H - 1.0, 0.42]} rotation-x={0.5}>
            <boxGeometry args={[W - 0.2, 0.03, 0.9]} />
            <meshStandardMaterial color="#0b0b0b" roughness={0.6} />
          </mesh>
          <mesh position={[0, H - 1.2, 0.82]} material={mats.gold}>
            <boxGeometry args={[W - 0.2, 0.04, 0.02]} />
          </mesh>
          {/* warm windows + glowing door */}
          <mesh position={[-1.25, 1.05, 0.02]}>
            <planeGeometry args={[1.7, 1.3]} />
            <meshBasicMaterial map={t.window} toneMapped={false} />
          </mesh>
          <mesh position={[1.25, 1.05, 0.02]}>
            <planeGeometry args={[1.7, 1.3]} />
            <meshBasicMaterial map={t.window} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.95, 0.02]}>
            <planeGeometry args={[0.7, 1.9]} />
            <meshBasicMaterial color="#f3d38c" toneMapped={false} />
          </mesh>
          {/* small brand plaque & planters */}
          {[-2.05, 2.05].map((x) => (
            <group key={x} position={[x, 0, 0.45]}>
              <mesh position={[0, 0.25, 0]} material={mats.body}>
                <boxGeometry args={[0.38, 0.5, 0.38]} />
              </mesh>
              <mesh position={[0, 0.72, 0]}>
                <sphereGeometry args={[0.28, 16, 12]} />
                <meshStandardMaterial color="#1f2a1c" roughness={0.9} />
              </mesh>
            </group>
          ))}
        </>
      ) : (
        <>
          <mesh position={[-0.75, 1.15, 0.02]}>
            <planeGeometry args={[2.8, 2.3]} />
            <meshStandardMaterial map={t.shutter} roughness={0.7} metalness={0.4} />
          </mesh>
          <mesh position={[1.55, 0.95, 0.02]}>
            <planeGeometry args={[0.9, 1.9]} />
            <meshStandardMaterial color="#2a2722" roughness={0.9} />
          </mesh>
          <mesh position={[1.55, 1.95, 0.05]}>
            <boxGeometry args={[0.3, 0.05, 0.05]} />
            <meshBasicMaterial color="#d8d2bd" />
          </mesh>
        </>
      )}
      {/* step */}
      <mesh position={[0, 0.05, 0.25]}>
        <boxGeometry args={[W + 0.4, 0.1, 0.5]} />
        <meshStandardMaterial color={branded ? '#141414' : '#4a4740'} roughness={0.8} />
      </mesh>
    </group>
  )
}

function Ground({ z, warm = 0 }: { z: number; warm?: number }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, z]}>
      <planeGeometry args={[60, 40]} />
      {warm ? <meshStandardMaterial color="#0b0a08" roughness={0.35} metalness={0.5} /> : <meshLambertMaterial color="#060606" />}
    </mesh>
  )
}

function Station1() {
  const store = useRef<THREE.Group>(null)
  const lamp = useRef<THREE.SpotLight>(null)
  useFrame(() => {
    const g = store.current
    if (!g) return
    const morph = ez(seg(0.1, 0.145))
    g.scale.set(1 - morph * 0.55, 1 - morph * 0.1, 1 - morph * 0.9)
    g.position.y = -morph * 0.4
    g.visible = T.p < 0.15
    if (lamp.current) lamp.current.intensity = 60 * eo(seg(0.0, 0.05)) * (1 - morph)
  })
  return (
    <group position={[0, 0, Z.store]}>
      <group ref={store}>
        <Storefront branded={false} />
      </group>
      <Spot lightRef={lamp} position={[0, 7, 5]} angle={0.6} penumbra={0.9} intensity={0} color="#fff1d6" distance={22} decay={1.6} target={[0, 0, Z.store]} />
      <Station a={0} b={0.25}>
        <Ground z={0} />
      </Station>
    </group>
  )
}

/* ─────────────────────── 02 DIGITAL IDENTITY ─────────────────────── */

function Phone({ screen, innerRef }: { screen: THREE.Texture; innerRef?: React.Ref<THREE.Group> }) {
  return (
    <group ref={innerRef}>
      <RoundedBox args={[1.72, 3.5, 0.14]} radius={0.2} smoothness={5} material={mats.body} />
      <mesh position={[0, 0, 0.072]}>
        <planeGeometry args={[1.58, 3.36]} />
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.55, 0.074]}>
        <planeGeometry args={[0.42, 0.1]} />
        <meshBasicMaterial color="#000" />
      </mesh>
      {/* gold edge highlight */}
      <mesh position={[0.87, 0.5, 0]} material={mats.gold}>
        <boxGeometry args={[0.012, 0.4, 0.06]} />
      </mesh>
    </group>
  )
}

function Station2() {
  const profile = useMemo(() => tx.profileScreen(), [])
  useEffect(() => () => profile.tex.dispose(), [profile])
  const ref = useRef<THREE.Group>(null)
  const step = useRef(-1)
  useFrame(() => {
    const g = ref.current
    if (!g) return
    const inn = eo(seg(0.105, 0.15))
    g.visible = T.p > 0.1 && T.p < 0.24
    g.scale.setScalar(0.35 + inn * 0.65)
    g.rotation.y = (1 - inn) * -1.1 + Math.sin(T.time * 0.4) * 0.02 * inn
    g.position.y = 1.4 + (1 - inn) * -0.5
    const s = Math.floor(seg(0.13, 0.185) * tx.PROFILE_STEPS)
    if (s !== step.current) {
      step.current = s
      profile.draw(s)
    }
  })
  return (
    <group position={[0, 0, Z.store]}>
      <group ref={ref} position={[0, 1.4, 0]}>
        <Phone screen={profile.tex} />
      </group>
    </group>
  )
}

/* ─────────────────────── 03 MARKET RESEARCH ─────────────────────── */

function GridFloor({ z, size = 24, color = '#1c1c1c' }: { z: number; size?: number; color?: string }) {
  const geo = useMemo(() => {
    const pts: number[] = []
    for (let i = -size / 2; i <= size / 2; i += 1) {
      pts.push(i, 0, -size / 2, i, 0, size / 2, -size / 2, 0, i, size / 2, 0, i)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return g
  }, [size])
  useEffect(() => () => geo.dispose(), [geo])
  return (
    <lineSegments geometry={geo} position={[0, -0.01, z]}>
      <lineBasicMaterial color={color} transparent opacity={0.6} />
    </lineSegments>
  )
}

function Pop({ at, children, position, dur = 0.02 }: { at: number; children: ReactNode; position: V3; dur?: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(() => {
    if (!ref.current) return
    const k = eo(seg(at, at + dur))
    ref.current.scale.setScalar(Math.max(0.0001, k))
  })
  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  )
}

function CompetitorBars() {
  const bars = useRef<THREE.Mesh[]>([])
  const heights = [0.9, 1.3, 0.7, 1.05, 1.6]
  useFrame(() => {
    const k = eo(seg(0.235, 0.27))
    bars.current.forEach((b, i) => {
      if (!b) return
      const h = heights[i] * (i === 4 ? eo(seg(0.25, 0.285)) : k)
      b.scale.y = Math.max(0.001, h)
      b.position.y = h / 2
    })
  })
  return (
    <group>
      {heights.map((_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) bars.current[i] = m
          }}
          position={[i * 0.32 - 0.64, 0, 0]}
          material={i === 4 ? mats.gold : mats.grey}
        >
          <boxGeometry args={[0.2, 1, 0.2]} />
        </mesh>
      ))}
      <Label text="COMPETITOR ANALYSIS" width={1.6} position={[0, -0.25, 0.2]} />
    </group>
  )
}

function AudienceRings() {
  const g = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (g.current && !motion.reduced) g.current.rotation.z += dt * 0.15
  })
  return (
    <group>
      <group ref={g}>
        {[
          [0.62, Math.PI * 1.1, mats.gold],
          [0.62, Math.PI * 0.6, mats.white],
          [0.62, Math.PI * 0.3, mats.grey],
        ].map(([r, arc, m], i) => (
          <mesh key={i} rotation-z={i === 0 ? 0 : i === 1 ? Math.PI * 1.15 : Math.PI * 1.8} material={m as THREE.Material}>
            <torusGeometry args={[r as number, 0.06, 10, 64, arc as number]} />
          </mesh>
        ))}
      </group>
      <Label text="AUDIENCE INSIGHTS" width={1.5} position={[0, -0.95, 0]} />
    </group>
  )
}

function MarketCloud() {
  const inst = useRef<THREE.InstancedMesh>(null)
  const pts = useMemo(() => {
    const r = rng(5)
    return Array.from({ length: 70 }, (_, i) => {
      const cluster = i % 3
      const cx = [-0.7, 0.6, 0.0][cluster]
      const cy = [0.2, 0.5, 1.05][cluster]
      return { x: cx + (r() - 0.5) * 0.8, y: cy + (r() - 0.5) * 0.5, z: (r() - 0.5) * 0.8, gold: cluster === 2 && r() > 0.3 }
    })
  }, [])
  useEffect(() => {
    const m = inst.current
    if (!m) return
    const o = new THREE.Object3D()
    pts.forEach((p, i) => {
      o.position.set(p.x, p.y, p.z)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
      m.setColorAt(i, new THREE.Color(p.gold ? '#D6AD3D' : '#8a8a8a'))
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [pts])
  useFrame((_, dt) => {
    if (inst.current && !motion.reduced) inst.current.rotation.y += dt * 0.12
  })
  return (
    <group>
      <instancedMesh ref={inst} args={[undefined, undefined, pts.length]}>
        <sphereGeometry args={[0.045, 10, 8]} />
        <meshStandardMaterial roughness={0.4} metalness={0.4} />
      </instancedMesh>
      <Label text="MARKET RESEARCH" width={1.4} position={[0, -0.3, 0]} />
    </group>
  )
}

function Radar() {
  const fill = useRef<THREE.Mesh>(null)
  const { ringLine, shape } = useMemo(() => {
    const ring = new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: 7 }, (_, i) => new THREE.Vector3(Math.cos((i / 6) * Math.PI * 2) * 0.6, Math.sin((i / 6) * Math.PI * 2) * 0.6, 0)),
    )
    const vals = [0.9, 0.55, 0.8, 0.4, 0.95, 0.6]
    const s = new THREE.Shape()
    vals.forEach((v, i) => {
      const a = (i / 6) * Math.PI * 2
      if (i === 0) s.moveTo(Math.cos(a) * v * 0.6, Math.sin(a) * v * 0.6)
      else s.lineTo(Math.cos(a) * v * 0.6, Math.sin(a) * v * 0.6)
    })
    s.closePath()
    return { ringLine: new THREE.Line(ring, mats.greyLine), shape: new THREE.ShapeGeometry(s) }
  }, [])
  useFrame(() => {
    if (fill.current) fill.current.scale.setScalar(Math.max(0.001, eo(seg(0.25, 0.28))))
  })
  return (
    <group>
      <primitive object={ringLine} />
      <mesh ref={fill} geometry={shape}>
        <meshBasicMaterial color="#D6AD3D" transparent opacity={0.45} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <Label text="CONTENT OPPORTUNITIES" width={1.6} position={[0, -0.85, 0]} />
    </group>
  )
}

function Positioning() {
  const dot = useRef<THREE.Mesh>(null)
  const axes = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.6, 0, 0, 0.6, 0, 0, 0, -0.6, 0, 0, 0.6, 0], 3))
    return g
  }, [])
  useFrame(() => {
    if (!dot.current) return
    const k = ez(seg(0.255, 0.29))
    dot.current.position.set(-0.35 + k * 0.72, -0.3 + k * 0.65, 0.02)
  })
  return (
    <group>
      <lineSegments geometry={axes} material={mats.greyLine} />
      {[
        [-0.3, 0.3],
        [0.25, -0.25],
        [-0.25, -0.35],
      ].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0]} material={mats.grey}>
          <sphereGeometry args={[0.05, 12, 10]} />
        </mesh>
      ))}
      <mesh ref={dot} material={mats.gold}>
        <sphereGeometry args={[0.08, 16, 12]} />
      </mesh>
      <Label text="BUSINESS POSITIONING" width={1.5} position={[0, -0.85, 0]} />
    </group>
  )
}

function Station3() {
  return (
    <Station a={0.2} b={0.345} position={[0, 0, Z.research]}>
      <GridFloor z={0} />
      <Pop at={0.235} position={[-2.9, 0.4, 0.3]}>
        <CompetitorBars />
      </Pop>
      <Pop at={0.245} position={[2.9, 1.9, -0.8]}>
        <Billboard>
          <AudienceRings />
        </Billboard>
      </Pop>
      <Pop at={0.24} position={[0, 0.35, -1.6]}>
        <MarketCloud />
      </Pop>
      <Pop at={0.255} position={[-2.4, 2.4, -1.2]}>
        <Billboard>
          <Radar />
        </Billboard>
      </Pop>
      <Pop at={0.262} position={[2.4, 0.8, 1.4]}>
        <Billboard>
          <Positioning />
        </Billboard>
      </Pop>
      <pointLight position={[0, 4, 3]} intensity={18} color="#fff6e5" distance={14} />
    </Station>
  )
}

/* ─────────────────────── 04 STRATEGY & PLANNING ─────────────────────── */

function Station4() {
  const ideas = useMemo(() => Array.from({ length: 6 }, (_, i) => tx.ideaCard(i)), [])
  useEffect(() => () => ideas.forEach((t) => t.dispose()), [ideas])
  const cells = useRef<THREE.Group>(null)
  const ideaRefs = useRef<THREE.Mesh[]>([])
  const gold = useMemo(() => new Set([2, 5, 8, 10, 13, 16, 19, 22, 24, 27, 30, 33]), [])
  useFrame(() => {
    ideaRefs.current.forEach((m, i) => {
      if (!m) return
      const k = eo(seg(0.325 + i * 0.008, 0.34 + i * 0.008))
      m.position.x = -4.6 + (1 - k) * -1.2
      ;(m.material as THREE.MeshBasicMaterial).opacity = k
    })
    cells.current?.children.forEach((c, i) => {
      const k = eo(seg(0.35 + i * 0.0011, 0.36 + i * 0.0011))
      c.scale.setScalar(Math.max(0.001, k))
    })
  })
  const cols = 7
  const rows = 5
  const cw = 0.62
  return (
    <Station a={0.29} b={0.45} position={[0, 0, Z.board]}>
      <GridFloor z={0} size={20} color="#151515" />
      {/* board */}
      <mesh position={[0, 1.6, -0.06]}>
        <planeGeometry args={[10.5, 4.8]} />
        <meshStandardMaterial color="#121212" roughness={0.8} />
      </mesh>
      <lineSegments position={[0, 1.6, -0.04]}>
        <edgesGeometry args={[new THREE.PlaneGeometry(10.5, 4.8)]} />
        <lineBasicMaterial color="#D6AD3D" transparent opacity={0.45} />
      </lineSegments>
      <Label text="CONTENT STRATEGY" width={2.2} position={[-3.7, 3.75, 0]} sub="Monthly plan" />
      {ideas.map((t, i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) ideaRefs.current[i] = m
          }}
          position={[-4.6, 3.0 - i * 0.6, 0.02]}
        >
          <planeGeometry args={[1.6, 0.625]} />
          <meshBasicMaterial map={t} transparent opacity={0} toneMapped={false} />
        </mesh>
      ))}
      <Label text="MONTH 01" width={1.1} position={[-0.75, 3.75, 0]} color="#D6AD3D" />
      <group ref={cells} position={[-0.95, 3.25, 0.02]}>
        {Array.from({ length: cols * rows }, (_, i) => {
          const x = (i % cols) * (cw + 0.06)
          const y = -Math.floor(i / cols) * (cw * 0.8 + 0.06)
          const on = gold.has(i)
          return (
            <group key={i} position={[x + cw / 2, y - cw * 0.4, 0]}>
              <mesh>
                <planeGeometry args={[cw, cw * 0.8]} />
                <meshBasicMaterial color={on ? '#2a220e' : '#1c1c1c'} />
              </mesh>
              {on && (
                <mesh position={[0, 0, 0.01]}>
                  <circleGeometry args={[0.06, 16]} />
                  <meshBasicMaterial color="#D6AD3D" toneMapped={false} />
                </mesh>
              )}
            </group>
          )
        })}
      </group>
      <pointLight position={[0, 4, 4]} intensity={14} color="#ffffff" distance={14} />
    </Station>
  )
}

/* ─────────────────────── 05 SCRIPT ─────────────────────── */

function Station5() {
  const doc = useMemo(() => tx.scriptDoc(), [])
  useEffect(() => () => doc.tex.dispose(), [doc])
  const chars = useRef(-1)
  const paper = useRef<THREE.Group>(null)
  const thread = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.2, 0.5, Z.script + 0.2),
      new THREE.Vector3(2.6, 0.9, Z.script - 5),
      new THREE.Vector3(1.4, 1.3, Z.shoot + 6),
      new THREE.Vector3(0, 1.35, Z.shoot + 2.5),
    ])
    return new THREE.TubeGeometry(curve, 160, 0.012, 6, false)
  }, [])
  useEffect(() => () => thread.dispose(), [thread])
  useFrame(() => {
    const c = Math.floor(ez(seg(0.43, 0.485)) * tx.SCRIPT_CHARS)
    if (c !== chars.current) {
      chars.current = c
      doc.draw(c)
    }
    if (paper.current) {
      const k = eo(seg(0.4, 0.43))
      paper.current.scale.setScalar(Math.max(0.001, k))
      paper.current.rotation.y = (1 - k) * 0.8 - 0.06
    }
    thread.setDrawRange(0, Math.floor(seg(0.48, 0.53) * (thread.index?.count ?? 0) / 6) * 6)
  })
  return (
    <>
      <Station a={0.37} b={0.56} position={[0, 0, Z.script]}>
        <group ref={paper} position={[0, 1.45, 0]}>
          <mesh>
            <planeGeometry args={[2.55, 3.4]} />
            <meshStandardMaterial map={doc.tex} roughness={0.9} emissive="#ffffff" emissiveMap={doc.tex} emissiveIntensity={0.35} />
          </mesh>
        </group>
        <Spot position={[0, 5, 3]} angle={0.5} penumbra={1} intensity={40} color="#fff4e0" distance={14} target={[0, 1.4, Z.script]} />
      </Station>
      <Station a={0.46} b={0.545}>
        <mesh geometry={thread}>
          <meshBasicMaterial color="#D6AD3D" toneMapped={false} />
        </mesh>
      </Station>
    </>
  )
}

/* ─────────────────────── 06 SHOOT ─────────────────────── */

function CinemaCamera({ monitor }: { monitor: THREE.Texture }) {
  return (
    <group>
      {/* tripod */}
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 0.32, 0.62, Math.sin(a) * 0.32]} rotation={[Math.sin(a) * 0.32, 0, -Math.cos(a) * 0.32]} material={mats.dark}>
            <cylinderGeometry args={[0.025, 0.02, 1.3, 8]} />
          </mesh>
        )
      })}
      <mesh position={[0, 1.3, 0]} material={mats.body}>
        <cylinderGeometry args={[0.09, 0.12, 0.12, 16]} />
      </mesh>
      {/* body */}
      <mesh position={[0, 1.55, 0]} material={mats.body}>
        <boxGeometry args={[0.32, 0.34, 0.55]} />
      </mesh>
      <mesh position={[0, 1.76, 0.05]} material={mats.dark}>
        <boxGeometry args={[0.06, 0.06, 0.4]} />
      </mesh>
      {/* lens (points to -z, toward subject) */}
      <mesh position={[0, 1.55, -0.42]} rotation-x={Math.PI / 2} material={mats.body}>
        <cylinderGeometry args={[0.11, 0.1, 0.36, 24]} />
      </mesh>
      <mesh position={[0, 1.55, -0.6]} rotation-x={Math.PI / 2} material={mats.gold}>
        <torusGeometry args={[0.112, 0.012, 8, 32]} />
      </mesh>
      <mesh position={[0, 1.55, -0.66]}>
        <boxGeometry args={[0.36, 0.28, 0.04]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.6} />
      </mesh>
      {/* monitor faces the viewer (+z) */}
      <group position={[0.28, 1.82, 0.12]} rotation-y={0.35}>
        <mesh material={mats.body}>
          <boxGeometry args={[0.44, 0.29, 0.03]} />
        </mesh>
        <mesh position={[0, 0, 0.017]}>
          <planeGeometry args={[0.4, 0.25]} />
          <meshBasicMaterial map={monitor} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

function Softbox({ position, rotY, power }: { position: V3; rotY: number; power: React.RefObject<number> }) {
  const face = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(() => {
    if (face.current) face.current.color.setScalar(0.12 + (power.current ?? 0) * 0.78)
  })
  return (
    <group position={position} rotation-y={rotY}>
      <mesh position={[0, -1.1, 0]} material={mats.dark}>
        <cylinderGeometry args={[0.02, 0.02, 2.2, 8]} />
      </mesh>
      <mesh material={mats.body}>
        <boxGeometry args={[0.9, 1.2, 0.35]} />
      </mesh>
      <mesh position={[0, 0, 0.18]}>
        <planeGeometry args={[0.82, 1.12]} />
        <meshBasicMaterial ref={face} color="#ffffff" toneMapped={false} />
      </mesh>
    </group>
  )
}

function Station6() {
  const monitor = useMemo(() => tx.monitorView(), [])
  useEffect(() => () => monitor.dispose(), [monitor])
  const power = useRef(0)
  const key = useRef<THREE.SpotLight>(null)
  const fill = useRef<THREE.SpotLight>(null)
  const rim = useRef<THREE.PointLight>(null)
  useFrame(() => {
    power.current = eo(seg(0.51, 0.535))
    if (key.current) key.current.intensity = power.current * 55
    if (fill.current) fill.current.intensity = power.current * 25
    if (rim.current) rim.current.intensity = power.current * 10
  })
  const subject: V3 = [0, 0, -2.6]
  return (
    <Station a={0.47} b={0.67} position={[0, 0, Z.shoot]}>
      <Ground z={0} />
      {/* backdrop */}
      <mesh position={[0, 2.2, -4.2]}>
        <planeGeometry args={[9, 4.6]} />
        <meshStandardMaterial color="#0e0e0e" roughness={1} />
      </mesh>
      {/* subject behind a counter with the product */}
      <Person position={subject} rotation={0} />
      <mesh position={[0, 0.5, -2.0]} material={mats.body}>
        <boxGeometry args={[1.8, 1.0, 0.6]} />
      </mesh>
      <mesh position={[0.45, 1.13, -1.95]} material={mats.gold}>
        <cylinderGeometry args={[0.07, 0.08, 0.26, 20]} />
      </mesh>
      <mesh position={[0.45, 1.3, -1.95]} material={mats.dark}>
        <cylinderGeometry args={[0.035, 0.035, 0.08, 12]} />
      </mesh>
      <group position={[0.95, 0, 1.2]} rotation-y={0.24}>
        <CinemaCamera monitor={monitor} />
      </group>
      <Softbox position={[-2.1, 2.2, -0.9]} rotY={0.75} power={power} />
      <Softbox position={[2.2, 2.0, -0.6]} rotY={-0.8} power={power} />
      <Spot lightRef={key} position={[-2.1, 2.4, -0.6]} angle={0.55} penumbra={0.8} intensity={0} color="#fff3df" distance={10} target={[subject[0], 1.2, Z.shoot + subject[2]]} />
      <Spot lightRef={fill} position={[2.2, 2.2, -0.4]} angle={0.6} penumbra={1} intensity={0} color="#ffffff" distance={10} target={[subject[0], 1.1, Z.shoot + subject[2]]} />
      <pointLight ref={rim} position={[0.6, 2.4, -3.6]} intensity={0} color="#D6AD3D" distance={5} />
    </Station>
  )
}

/* ─────────────────────── 07 EDIT ─────────────────────── */

function Station7() {
  const raw = useMemo(() => tx.videoFrame(false), [])
  const graded = useMemo(() => tx.videoFrame(true), [])
  useEffect(
    () => () => {
      raw.dispose()
      graded.dispose()
    },
    [raw, graded],
  )
  const gradedMat = useRef<THREE.MeshBasicMaterial>(null)
  const playhead = useRef<THREE.Mesh>(null)
  const clips = useRef<THREE.Group>(null)
  const wave = useRef<THREE.InstancedMesh>(null)
  const flyer = useRef<THREE.Mesh>(null)

  const tracks = useMemo(() => {
    const r = rng(9)
    const rows: { y: number; kind: 'v' | 'c' | 'a'; clips: [number, number][] }[] = []
    const kinds: ('v' | 'c' | 'a')[] = ['v', 'v', 'c', 'a', 'a']
    kinds.forEach((k, ri) => {
      const list: [number, number][] = []
      let x = ri === 1 ? 0.3 : 0
      while (x < 5.4) {
        const w = k === 'c' ? 0.45 + r() * 0.3 : 0.7 + r() * 0.9
        list.push([x, Math.min(w, 5.6 - x)])
        x += w + (k === 'c' ? 0.18 : 0.06)
      }
      rows.push({ y: -ri * 0.27, kind: k, clips: list })
    })
    return rows
  }, [])

  const waveCount = 120
  useEffect(() => {
    const m = wave.current
    if (!m) return
    const o = new THREE.Object3D()
    const r = rng(3)
    for (let i = 0; i < waveCount; i++) {
      const row = i < waveCount / 2 ? 3 : 4
      const x = ((i % (waveCount / 2)) / (waveCount / 2)) * 5.5
      const h = 0.03 + Math.abs(Math.sin(i * 0.45)) * 0.12 * (0.5 + r() * 0.5)
      o.position.set(x + 0.02, -row * 0.27, 0.03)
      o.scale.set(1, h / 0.1, 1)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  }, [])

  useFrame(() => {
    const inK = seg(0.615, 0.66)
    clips.current?.children.forEach((c, i) => {
      const k = eo(clamp(inK * 2.2 - (i % 9) * 0.1))
      c.position.x = (c.userData.x as number) + (1 - k) * 3
      c.scale.x = Math.max(0.001, k)
    })
    if (playhead.current) playhead.current.position.x = -2.9 + ez(seg(0.65, 0.7)) * 5.6
    if (gradedMat.current) gradedMat.current.opacity = ez(seg(0.665, 0.685))
    if (flyer.current) {
      // the finished vertical video travels to the phone
      const k = ez(seg(0.695, 0.735))
      flyer.current.visible = k > 0 && k < 1
      flyer.current.position.set(-2.55 * (1 - k), 2.2 + (1.4 - 2.2) * k, Z.edit + 0.05 + (Z.phone + 0.1 - Z.edit) * k)
      flyer.current.scale.setScalar(1 + k * 0.45)
    }
  })

  return (
    <>
      <Station a={0.585} b={0.74} position={[0, 0, Z.edit]}>
        <mesh position={[0, 1.45, -0.05]}>
          <planeGeometry args={[7.4, 4.2]} />
          <meshStandardMaterial color="#0a0a0a" roughness={0.9} />
        </mesh>
        <Label text="EDIT · REEL 01" width={1.5} position={[-2.75, 3.35, 0]} />
        {/* 9:16 preview, raw → graded */}
        <group position={[-2.55, 2.2, 0.01]}>
          <mesh>
            <planeGeometry args={[0.9, 1.6]} />
            <meshBasicMaterial map={raw} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0, 0.005]}>
            <planeGeometry args={[0.9, 1.6]} />
            <meshBasicMaterial ref={gradedMat} map={graded} transparent opacity={0} toneMapped={false} />
          </mesh>
        </group>
        {/* colour wheels */}
        {[0, 1, 2].map((i) => (
          <group key={i} position={[1.2 + i * 0.85, 2.45, 0.01]}>
            <mesh>
              <ringGeometry args={[0.28, 0.3, 48]} />
              <meshBasicMaterial color="#555" />
            </mesh>
            <mesh position={[i === 1 ? 0.06 : -0.04, i === 2 ? 0.08 : 0.03, 0.01]}>
              <circleGeometry args={[0.035, 16]} />
              <meshBasicMaterial color="#D6AD3D" toneMapped={false} />
            </mesh>
          </group>
        ))}
        <Label text="COLOUR" width={0.8} position={[2.05, 1.95, 0.01]} color="#8a8a8a" />
        {/* timeline */}
        <group position={[-2.9, 0.95, 0.01]}>
          {tracks.map((t, ri) => (
            <mesh key={`bg${ri}`} position={[2.8, t.y, 0]}>
              <planeGeometry args={[5.8, 0.22]} />
              <meshBasicMaterial color="#121212" />
            </mesh>
          ))}
          <group ref={clips}>
            {tracks.flatMap((t, ri) =>
              t.clips.map(([x, w], ci) => (
                <mesh key={`${ri}-${ci}`} position={[x + w / 2, t.y, 0.01]} userData={{ x: x + w / 2 }}>
                  <planeGeometry args={[w - 0.02, 0.18]} />
                  <meshBasicMaterial
                    color={t.kind === 'c' ? '#D6AD3D' : t.kind === 'a' ? '#1d2a22' : ri === 0 ? '#5a5a5a' : '#8f8f8f'}
                    toneMapped={false}
                  />
                </mesh>
              )),
            )}
          </group>
          <instancedMesh ref={wave} args={[undefined, undefined, waveCount]}>
            <planeGeometry args={[0.025, 0.1]} />
            <meshBasicMaterial color="#9fd3b4" toneMapped={false} />
          </instancedMesh>
        </group>
        <mesh ref={playhead} position={[-2.9, 0.42, 0.05]}>
          <planeGeometry args={[0.012, 1.5]} />
          <meshBasicMaterial color="#D6AD3D" toneMapped={false} />
        </mesh>
        <pointLight position={[0, 3, 4]} intensity={10} distance={12} />
      </Station>
      <Station a={0.69} b={0.74}>
        <mesh ref={flyer}>
          <planeGeometry args={[0.9, 1.6]} />
          <meshBasicMaterial map={graded} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      </Station>
    </>
  )
}

/* ─────────────────────── 08 PUBLISH + 09 ANALYTICS ─────────────────────── */

const METRICS = ['REACH', 'ENGAGEMENT', 'SHARES', 'WATCH TIME', 'AUDIENCE RESPONSE']

function Station8and9() {
  const reel = useMemo(() => tx.reelScreen(), [])
  useEffect(() => () => reel.tex.dispose(), [reel])
  const phone = useRef<THREE.Group>(null)
  const state = useRef('')
  const lines = useRef<THREE.Mesh[]>([])
  const cols = useRef<THREE.Group>(null)

  const curves = useMemo(
    () =>
      METRICS.map((_, i) => {
        const r = rng(20 + i)
        const pts = Array.from({ length: 9 }, (_, k) => new THREE.Vector3(k * 0.16, 0.05 + Math.pow(k / 8, 1.4) * (0.9 + i * 0.08) + (r() - 0.5) * 0.06, 0))
        return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.012, 6, false)
      }),
    [],
  )
  useEffect(() => () => curves.forEach((c) => c.dispose()), [curves])

  useFrame(() => {
    // publishing UI states
    const pub = seg(0.745, 0.79)
    const st = pub < 0.25 ? 0 : pub < 0.8 ? 1 : 2
    const pct = Math.round(clamp((pub - 0.25) / 0.55) * 30) / 30
    const key = `${st}|${pct}`
    if (key !== state.current) {
      state.current = key
      reel.draw(st, pct)
    }
    const g = phone.current
    if (g) {
      const out = ez(seg(0.8, 0.83))
      g.visible = T.p > 0.7 && T.p < 0.84
      g.scale.setScalar(Math.max(0.001, 1 - out * 0.7))
      g.rotation.y = out * 1.2
      g.position.y = 1.4 + out * 0.6
    }
    const show = eo(seg(0.81, 0.84))
    if (cols.current) {
      cols.current.visible = T.p > 0.8 && T.p < 0.9
      cols.current.scale.setScalar(Math.max(0.001, 0.6 + show * 0.4))
    }
    lines.current.forEach((m, i) => {
      const geo = m.geometry as THREE.TubeGeometry
      const k = ez(seg(0.825 + i * 0.006, 0.86 + i * 0.006))
      geo.setDrawRange(0, Math.floor((geo.index!.count / 6) * k) * 6)
    })
  })

  return (
    <group position={[0, 0, Z.phone]}>
      <group ref={phone} position={[0, 1.4, 0]}>
        <Phone screen={reel.tex} />
      </group>
      <group ref={cols} position={[0, 0, 0]}>
        {METRICS.map((m, i) => {
          const a = (i - 2) * 0.12
          return (
            <group key={m} position={[(i - 2) * 1.72 - 0.64, 0.75, Math.abs(i - 2) * 0.35]} rotation-y={-a}>
              <mesh position={[0.64, 0.55, -0.02]}>
                <planeGeometry args={[1.62, 1.6]} />
                <meshBasicMaterial color="#101010" />
              </mesh>
              <mesh position={[0.64, 0.05, -0.01]}>
                <planeGeometry args={[1.5, 0.006]} />
                <meshBasicMaterial color="#3a3a3a" />
              </mesh>
              <mesh
                ref={(el) => {
                  if (el) lines.current[i] = el
                }}
                geometry={curves[i]}
              >
                <meshBasicMaterial color={i === 0 ? '#D6AD3D' : '#ffffff'} toneMapped={false} />
              </mesh>
              <Label text={m} width={Math.min(1.3, 0.09 * m.length + 0.2)} position={[0.64, -0.14, 0]} />
            </group>
          )
        })}
      </group>
      <Ground z={0} />
      <pointLight position={[0, 3.5, 3]} intensity={12} distance={12} />
    </group>
  )
}

/* ─────────────────────── 10 THE BRAND ─────────────────────── */

function GrowthLine3D() {
  const geo = useMemo(() => {
    const pts = Array.from({ length: 14 }, (_, i) => {
      const x = i / 13
      return new THREE.Vector3(-9 + x * 18, -0.4 + Math.pow(x, 1.5) * 8.5 + Math.sin(i * 1.7) * 0.18, -4.5)
    })
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 220, 0.035, 8, false)
  }, [])
  useEffect(() => () => geo.dispose(), [geo])
  useFrame(() => {
    const k = ez(seg(0.94, 0.985))
    geo.setDrawRange(0, Math.floor((geo.index!.count / 6) * k) * 6)
  })
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial color="#D6AD3D" toneMapped={false} />
    </mesh>
  )
}

function Station10() {
  const people = useRef<THREE.Group>(null)
  const warm = useRef<THREE.PointLight>(null)
  const store = useRef<THREE.Group>(null)
  useFrame(() => {
    const k = eo(seg(0.88, 0.92))
    if (store.current) {
      store.current.scale.setScalar(0.7 + k * 0.3)
      store.current.position.y = (1 - k) * -0.5
    }
    if (warm.current) warm.current.intensity = 30 * eo(seg(0.89, 0.93))
    if (people.current && !motion.reduced) {
      people.current.children.forEach((c, i) => {
        if (i < 2) c.position.x = (c.userData.x as number) + Math.sin(T.time * 0.25 + i * 2) * 0.6
      })
    }
  })
  const lampPos: V3[] = [
    [-3.6, 0, 1.6],
    [3.6, 0, 1.6],
  ]
  return (
    <Station a={0.875} b={1.01} position={[0, 0, Z.brand]}>
      <Ground z={0} warm={1} />
      <group ref={store}>
        <Storefront branded />
      </group>
      {/* neighbouring buildings */}
      {[-7.2, -5.2, 5.2, 7.4].map((x, i) => (
        <mesh key={x} position={[x, (2.6 + (i % 2) * 1.4) / 2, -1.2]}>
          <boxGeometry args={[1.8, 2.6 + (i % 2) * 1.4, 2]} />
          <meshStandardMaterial color="#0c0c0c" roughness={0.9} />
        </mesh>
      ))}
      {/* street lamps */}
      {lampPos.map((p, i) => (
        <group key={i} position={p}>
          <mesh position={[0, 1.4, 0]} material={mats.body}>
            <cylinderGeometry args={[0.03, 0.04, 2.8, 8]} />
          </mesh>
          <mesh position={[0, 2.85, 0]}>
            <sphereGeometry args={[0.09, 12, 10]} />
            <meshBasicMaterial color="#ffe2a3" toneMapped={false} />
          </mesh>
        </group>
      ))}
      <group ref={people}>
        <group userData={{ x: -1.9 }} position={[-1.9, 0, 2.1]}>
          <Person position={[0, 0, 0]} rotation={0.4} scale={0.95} holdPhone />
        </group>
        <group userData={{ x: 2.6 }} position={[2.6, 0, 2.6]}>
          <Person position={[0, 0, 0]} rotation={-0.6} />
        </group>
        <Person position={[-1.2, 0, 0.85]} rotation={Math.PI} scale={0.92} />
        <Person position={[1.15, 0, 0.9]} rotation={Math.PI - 0.2} />
        <Person position={[0.25, 0, 1.6]} rotation={Math.PI + 0.3} scale={0.9} holdPhone />
      </group>
      <GrowthLine3D />
      <pointLight ref={warm} position={[0, 2.4, 2.4]} intensity={0} color="#ffcf7a" distance={12} />
      <pointLight position={[-3.6, 2.8, 1.6]} intensity={6} color="#ffd590" distance={6} />
      <pointLight position={[3.6, 2.8, 1.6]} intensity={6} color="#ffd590" distance={6} />
    </Station>
  )
}

/* ─────────────────────── film ─────────────────────── */

function Film() {
  return (
    <>
      <CameraRig />
      <ambientLight intensity={0.22} />
      <directionalLight position={[4, 8, 6]} intensity={0.5} />
      <Station1 />
      <Station2 />
      <Station3 />
      <Station4 />
      <Station5 />
      <Station6 />
      <Station7 />
      <Station8and9 />
      <Station10 />
    </>
  )
}

export default function TransformationScene({ active }: { active: boolean }) {
  const dpr = motion.tier === 'high' ? 1.75 : motion.tier === 'mid' ? 1.4 : 1.15
  return (
    <Canvas
      dpr={[1, dpr]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 1.8, 24], fov: 36, near: 0.05, far: 200 }}
      gl={{ antialias: motion.tier !== 'low', powerPreference: 'high-performance', alpha: false, stencil: false }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
        scene.fog = new THREE.Fog('#000000', 9, 30)
        if (process.env.NODE_ENV !== 'production') Object.assign(window, { __scene: scene, __gl: gl })
      }}
    >
      <color attach="background" args={['#000000']} />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={1.4} color="#fff4dc" position={[0, 8, 0]} rotation-x={Math.PI / 2} scale={[20, 20, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#D6AD3D" position={[-8, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 14, 1]} />
        <Lightformer form="rect" intensity={0.9} color="#ffffff" position={[8, 1, 3]} rotation-y={-Math.PI / 2} scale={[2.5, 14, 1]} />
      </Environment>
      <Film />
    </Canvas>
  )
}
