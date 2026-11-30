'use client'
import { Environment, Lightformer } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { clamp, damp, lerp, rng } from '@/lib/math'
import { motion } from '@/lib/scroll'
import { heroState } from './heroState'

/**
 * Landing: a village grows into a city with scroll.
 * Every grid cell holds a village element (hut or tree). As progress rises,
 * a wave travels outward from the centre: the hut/tree sinks away and a lit
 * tower rises in its place; roads and window light come up with it.
 */

const T = { p: 0 }
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)

type Cell = { x: number; z: number; dist: number; kind: 'hut' | 'tree' | 'empty'; road: boolean; h: number; rot: number; s: number; gold: boolean }

function windowTexture() {
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#060607'
  g.fillRect(0, 0, 64, 256)
  const r = rng(3)
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 4; x++) {
      const v = r()
      g.fillStyle = v > 0.86 ? '#d9a94e' : v > 0.7 ? '#3a2f19' : '#0f0f12'
      g.fillRect(6 + x * 14, 4 + y * 8, 9, 4)
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function Town({ cols, rows }: { cols: number; rows: number }) {
  const huts = useRef<THREE.InstancedMesh>(null)
  const roofs = useRef<THREE.InstancedMesh>(null)
  const trunks = useRef<THREE.InstancedMesh>(null)
  const leaves = useRef<THREE.InstancedMesh>(null)
  const towers = useRef<THREE.InstancedMesh>(null)
  const caps = useRef<THREE.InstancedMesh>(null)
  const lamps = useRef<THREE.InstancedMesh>(null)
  const ground = useRef<THREE.MeshStandardMaterial>(null)
  const roadMat = useRef<THREE.MeshBasicMaterial>(null)
  const o = useMemo(() => new THREE.Object3D(), [])
  const winTex = useMemo(() => windowTexture(), [])
  useEffect(() => () => winTex.dispose(), [winTex])

  const cells = useMemo(() => {
    const r = rng(11)
    const gap = 1.0
    const out: Cell[] = []
    const maxD = Math.hypot(cols / 2, rows / 2)
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const cx = (i - (cols - 1) / 2) * gap
        const cz = (j - (rows - 1) / 2) * gap
        const road = i % 4 === 1 || j % 4 === 1
        const dist = Math.hypot(i - (cols - 1) / 2, j - (rows - 1) / 2) / maxD
        const v = r()
        const centre = 1 - dist
        out.push({
          x: cx,
          z: cz,
          dist,
          road,
          kind: road ? 'empty' : v < 0.55 ? 'hut' : v < 0.88 ? 'tree' : 'empty',
          h: road ? 0 : 0.6 + Math.pow(centre, 2.2) * 6.5 + r() * (0.6 + centre * 2.2),
          rot: r() * Math.PI,
          s: 0.75 + r() * 0.35,
          gold: !road && centre > 0.45 && r() > 0.82,
        })
      }
    }
    return out
  }, [cols, rows])

  const counts = useMemo(
    () => ({
      hut: cells.filter((c) => c.kind === 'hut').length,
      tree: cells.filter((c) => c.kind === 'tree').length,
      tower: cells.filter((c) => !c.road).length,
      gold: cells.filter((c) => c.gold).length,
    }),
    [cells],
  )

  useFrame((s, dt) => {
    T.p = motion.reduced || dt < 0.002 ? heroState.p : damp(T.p, heroState.p, 2.4, Math.min(dt, 0.05))
    const p = T.p
    const time = s.clock.elapsedTime
    let ih = 0
    let it = 0
    let iw = 0
    let ig = 0
    cells.forEach((c) => {
      // growth wave: centre first, edges last
      const k = clamp((p * 1.5 - c.dist * 0.5) / 1.0)
      const down = ease(clamp(k * 1.3)) // village settles away
      const up = ease(clamp((k - 0.18) / 0.82)) // tower rises slowly after
      if (c.kind === 'hut' && huts.current && roofs.current) {
        const sc = c.s * Math.max(0.0001, 1 - down)
        o.position.set(c.x, 0.22 * sc - down * 0.3, c.z)
        o.rotation.set(0, c.rot, 0)
        o.scale.set(sc, sc, sc)
        o.updateMatrix()
        huts.current.setMatrixAt(ih, o.matrix)
        o.position.y = 0.44 * sc + 0.2 * sc - down * 0.3
        o.rotation.set(0, c.rot + Math.PI / 4, 0)
        o.updateMatrix()
        roofs.current.setMatrixAt(ih, o.matrix)
        if (lamps.current) {
          o.position.set(c.x + 0.28 * sc, 0.2 * sc, c.z + 0.28 * sc)
          const flick = motion.reduced ? 1 : 0.85 + Math.sin(time * 6 + c.rot * 9) * 0.15
          o.scale.setScalar(Math.max(0.0001, (1 - down) * flick))
          o.updateMatrix()
          lamps.current.setMatrixAt(ih, o.matrix)
        }
        ih++
      }
      if (c.kind === 'tree' && trunks.current && leaves.current) {
        const sc = c.s * Math.max(0.0001, 1 - down)
        const sway = motion.reduced ? 0 : Math.sin(time * 0.8 + c.rot) * 0.04
        o.position.set(c.x, 0.18 * sc, c.z)
        o.rotation.set(0, 0, sway)
        o.scale.set(sc, sc, sc)
        o.updateMatrix()
        trunks.current.setMatrixAt(it, o.matrix)
        o.position.y = 0.62 * sc
        o.updateMatrix()
        leaves.current.setMatrixAt(it, o.matrix)
        it++
      }
      if (!c.road && towers.current) {
        const h = Math.max(0.0001, c.h * up)
        o.position.set(c.x, h / 2, c.z)
        o.rotation.set(0, 0, 0)
        o.scale.set(up > 0 ? 1 : 0.0001, h, up > 0 ? 1 : 0.0001)
        o.updateMatrix()
        towers.current.setMatrixAt(iw, o.matrix)
        iw++
        if (c.gold && caps.current) {
          o.position.set(c.x, h + 0.01, c.z)
          o.scale.set(up > 0.98 ? 1 : 0.0001, 1, up > 0.98 ? 1 : 0.0001)
          o.updateMatrix()
          caps.current.setMatrixAt(ig++, o.matrix)
        }
      }
    })
    ;[huts, roofs, trunks, leaves, towers, caps, lamps].forEach((r) => r.current && (r.current.instanceMatrix.needsUpdate = true))
    if (ground.current) ground.current.color.setRGB(lerp(0.05, 0.015, p), lerp(0.038, 0.015, p), lerp(0.024, 0.017, p))
    if (roadMat.current) roadMat.current.opacity = clamp((p - 0.35) / 0.5) * 0.28
  })

  const roadGeo = useMemo(() => {
    const g: THREE.BufferGeometry[] = []
    const W = cols * 1.0
    const D = rows * 1.0
    for (let i = 0; i < cols; i++) if (i % 4 === 1) g.push(new THREE.PlaneGeometry(0.06, D).rotateX(-Math.PI / 2).translate((i - (cols - 1) / 2) * 1.0, 0.01, 0))
    for (let j = 0; j < rows; j++) if (j % 4 === 1) g.push(new THREE.PlaneGeometry(W, 0.06).rotateX(-Math.PI / 2).translate(0, 0.01, (j - (rows - 1) / 2) * 1.0))
    const merged = new THREE.BufferGeometry()
    const pos: number[] = []
    g.forEach((x) => {
      const n = x.toNonIndexed()
      pos.push(...(n.attributes.position.array as Float32Array))
      x.dispose()
      n.dispose()
    })
    merged.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    return merged
  }, [cols, rows])

  return (
    <group>
      {/* village */}
      <instancedMesh ref={huts} args={[undefined, undefined, Math.max(1, counts.hut)]} frustumCulled={false}>
        <boxGeometry args={[0.55, 0.44, 0.5]} />
        <meshStandardMaterial color="#5a4a37" roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={roofs} args={[undefined, undefined, Math.max(1, counts.hut)]} frustumCulled={false}>
        <coneGeometry args={[0.5, 0.42, 4]} />
        <meshStandardMaterial color="#3a2713" roughness={1} />
      </instancedMesh>
      <instancedMesh ref={lamps} args={[undefined, undefined, Math.max(1, counts.hut)]} frustumCulled={false}>
        <sphereGeometry args={[0.035, 8, 6]} />
        <meshBasicMaterial color="#ffc861" toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={trunks} args={[undefined, undefined, Math.max(1, counts.tree)]} frustumCulled={false}>
        <cylinderGeometry args={[0.04, 0.05, 0.36, 6]} />
        <meshStandardMaterial color="#3b2a1a" roughness={1} />
      </instancedMesh>
      <instancedMesh ref={leaves} args={[undefined, undefined, Math.max(1, counts.tree)]} frustumCulled={false}>
        <coneGeometry args={[0.28, 0.62, 7]} />
        <meshStandardMaterial color="#1c2e17" roughness={0.9} />
      </instancedMesh>

      {/* city */}
      <instancedMesh ref={towers} args={[undefined, undefined, Math.max(1, counts.tower)]} frustumCulled={false}>
        <boxGeometry args={[0.72, 1, 0.72]} />
        <meshStandardMaterial map={winTex} emissiveMap={winTex} emissive="#ffffff" emissiveIntensity={0.45} metalness={0.7} roughness={0.4} />
      </instancedMesh>
      <instancedMesh ref={caps} args={[undefined, undefined, Math.max(1, counts.gold)]} frustumCulled={false}>
        <boxGeometry args={[0.74, 0.04, 0.74]} />
        <meshBasicMaterial color="#E2BB4E" toneMapped={false} />
      </instancedMesh>

      {/* ground + roads */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]}>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial ref={ground} color="#1a130b" roughness={0.9} metalness={0.2} />
      </mesh>
      <mesh geometry={roadGeo}>
        <meshBasicMaterial ref={roadMat} color="#D6AD3D" transparent opacity={0} toneMapped={false} />
      </mesh>
    </group>
  )
}

function Rig() {
  const camera = useThree((s) => s.camera)
  const look = useMemo(() => new THREE.Vector3(), [])
  useFrame((s, dt) => {
    const p = T.p
    const px = motion.reduced ? 0 : s.pointer.x
    const py = motion.reduced ? 0 : s.pointer.y
    // village: close, high, looking down → city: wider, lower, orbiting
    const ang = lerp(-0.35, 0.25, p) + px * 0.06
    const r = lerp(8.5, 15, p)
    const y = lerp(3.6, 4.2, p) + py * 0.3
    camera.position.x = damp(camera.position.x, Math.sin(ang) * r, 1.6, dt)
    camera.position.z = damp(camera.position.z, Math.cos(ang) * r, 1.6, dt)
    camera.position.y = damp(camera.position.y, y, 1.6, dt)
    look.set(0, lerp(0.2, 1.6, p), -lerp(1.5, 0, p))
    camera.lookAt(look)
  })
  return null
}

function Sky() {
  const fogRef = useThree((s) => s.scene)
  useFrame(() => {
    const f = fogRef.fog as THREE.Fog | null
    if (f) {
      f.near = lerp(8, 12, T.p)
      f.far = lerp(20, 28, T.p)
    }
  })
  return null
}

export default function HeroScene({ running, onFail }: { running: boolean; onFail?: () => void }) {
  const small = typeof window !== 'undefined' && window.innerWidth < 768
  const lowPower = small || motion.tier === 'low'
  return (
    <Canvas
      dpr={[1, lowPower ? 1.25 : 1.6]}
      frameloop={running ? 'always' : 'never'}
      camera={{ position: [-3, 6.5, 8.5], fov: small ? 62 : 42 }}
      gl={{ antialias: !lowPower, alpha: false, powerPreference: lowPower ? 'default' : 'high-performance', failIfMajorPerformanceCaveat: false }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 0.85
        scene.fog = new THREE.Fog('#000000', 8, 22)
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault()
          onFail?.()
        })
      }}
    >
      <color attach="background" args={['#000000']} />
      {lowPower ? (
        // phones: cheap hemisphere light instead of an environment map
        <hemisphereLight args={['#8a6a40', '#120d07', 2.2]} />
      ) : (
        <Environment resolution={64} frames={1}>
          <Lightformer form="rect" intensity={0.3} color="#ffffff" position={[0, 8, 0]} rotation-x={Math.PI / 2} scale={[20, 20, 1]} />
          <Lightformer form="rect" intensity={1.4} color="#D6AD3D" position={[12, 2, -6]} rotation-y={-Math.PI / 2} scale={[5, 8, 1]} />
        </Environment>
      )}
      <ambientLight intensity={lowPower ? 0.7 : 0.16} color="#ffe7c2" />
      <directionalLight position={[-6, 10, 4]} intensity={0.45} color="#ffe2b0" />
      <pointLight position={[0, 6, 0]} intensity={12} color="#D6AD3D" distance={20} />
      <Rig />
      <Sky />
      <Town cols={small ? 12 : 22} rows={small ? 12 : 18} />
    </Canvas>
  )
}
