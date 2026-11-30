'use client'
import { Environment, Lightformer } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { clamp, damp, rng } from '@/lib/math'
import { motion } from '@/lib/scroll'

/**
 * Landing background: a dark "growth city". Glossy black columns rise from
 * the front-left toward the back-right like a bar chart turning into a
 * skyline; a few tops glow gold. Rises once on load, then breathes very
 * slightly; the camera follows the pointer and drifts back on scroll.
 */
function City({ cols, rows }: { cols: number; rows: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const caps = useRef<THREE.InstancedMesh>(null)
  const start = useRef<number | null>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const cells = useMemo(() => {
    const r = rng(7)
    const out: { x: number; z: number; h: number; delay: number; gold: boolean; phase: number }[] = []
    const gap = 0.62
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const u = i / (cols - 1) // left → right
        const v = j / (rows - 1) // front → back
        // growth: taller toward back-right, with an open "street" through the middle-front
        const trend = Math.pow(u * 0.55 + v * 0.45, 2.2)
        const street = Math.abs(u - 0.5) < 0.06 && v < 0.55 ? 0.15 : 1
        const h = (0.25 + trend * 7.5 + r() * (0.5 + trend * 2.4)) * street
        out.push({
          x: (i - (cols - 1) / 2) * gap,
          z: -j * gap,
          h,
          delay: (u + v) * 1.1 + r() * 0.25,
          gold: trend > 0.35 && r() > 0.9,
          phase: r() * Math.PI * 2,
        })
      }
    }
    return out
  }, [cols, rows])

  const goldTops = useMemo(() => cells.filter((c) => c.gold), [cells])

  useEffect(() => {
    if (!caps.current) return
    caps.current.count = goldTops.length
  }, [goldTops])

  useFrame((s) => {
    const m = mesh.current
    const cm = caps.current
    if (!m) return
    if (start.current === null) start.current = s.clock.elapsedTime
    const t = s.clock.elapsedTime - start.current
    let g = 0
    cells.forEach((c, i) => {
      const k = motion.reduced ? 1 : clamp((t - 1.9 - c.delay) / 1.6)
      const e = 1 - Math.pow(1 - k, 4)
      const breathe = motion.reduced ? 0 : Math.sin(t * 0.6 + c.phase) * 0.04 * c.h * e
      const h = Math.max(0.001, c.h * e + breathe)
      dummy.position.set(c.x, h / 2, c.z)
      dummy.scale.set(1, h, 1)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
      if (c.gold && cm) {
        dummy.position.set(c.x, h + 0.012, c.z)
        dummy.scale.set(1, 1, 1)
        dummy.updateMatrix()
        cm.setMatrixAt(g++, dummy.matrix)
      }
    })
    m.instanceMatrix.needsUpdate = true
    if (cm) cm.instanceMatrix.needsUpdate = true
  })

  return (
    <group position={[0, -1.9, 2]}>
      <instancedMesh ref={mesh} args={[undefined, undefined, cells.length]} frustumCulled={false}>
        <boxGeometry args={[0.44, 1, 0.44]} />
        <meshStandardMaterial color="#0d0d0e" metalness={0.8} roughness={0.42} />
      </instancedMesh>
      <instancedMesh ref={caps} args={[undefined, undefined, Math.max(1, goldTops.length)]} frustumCulled={false}>
        <boxGeometry args={[0.44, 0.025, 0.44]} />
        <meshBasicMaterial color="#E2BB4E" toneMapped={false} />
      </instancedMesh>
      {/* reflective ground */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -8]}>
        <planeGeometry args={[80, 60]} />
        <meshStandardMaterial color="#050505" metalness={0.9} roughness={0.45} />
      </mesh>
    </group>
  )
}

function Rig() {
  const camera = useThree((s) => s.camera)
  const look = useMemo(() => new THREE.Vector3(1.6, 1.4, -10), [])
  useFrame((s, dt) => {
    const sc = clamp(window.scrollY / Math.max(1, window.innerHeight))
    const px = motion.reduced ? 0 : s.pointer.x
    const py = motion.reduced ? 0 : s.pointer.y
    camera.position.x = damp(camera.position.x, -3.2 + px * 0.9, 2.5, dt)
    camera.position.y = damp(camera.position.y, 0.35 + py * 0.25 + sc * 1.4, 2.5, dt)
    camera.position.z = damp(camera.position.z, 8 + sc * 2.5, 2.5, dt)
    camera.lookAt(look)
  })
  return null
}

export default function HeroScene({ running }: { running: boolean }) {
  const small = typeof window !== 'undefined' && window.innerWidth < 768
  return (
    <Canvas
      dpr={[1, small ? 1.3 : 1.6]}
      frameloop={running ? 'always' : 'never'}
      camera={{ position: [-3.2, 0.35, 8], fov: small ? 60 : 44 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.0
        scene.fog = new THREE.Fog('#000000', 8, 30)
      }}
    >
      <color attach="background" args={['#000000']} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={0.35} color="#ffffff" position={[0, 6, -4]} rotation-x={Math.PI / 2} scale={[20, 6, 1]} />
        <Lightformer form="rect" intensity={3} color="#D6AD3D" position={[12, 1.5, -8]} rotation-y={-Math.PI / 2} scale={[4, 6, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#ffffff" position={[-10, 3, 2]} rotation-y={Math.PI / 2} scale={[3, 8, 1]} />
      </Environment>
      <pointLight position={[6, 6, -10]} intensity={60} color="#D6AD3D" distance={30} />
      <Rig />
      <City cols={small ? 16 : 26} rows={small ? 16 : 22} />
    </Canvas>
  )
}
