'use client'
import { Environment, Lightformer, RoundedBox } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import type { CategoryId } from '@/config/site'
import { damp } from '@/lib/math'
import { motion } from '@/lib/scroll'

/**
 * Business-type props. Each category is a small still life of the tools of
 * that trade (salon → scissors, comb, spray; jewellery → ring, necklace…),
 * floating over a gold pedestal. Switching category swaps sets with a
 * scale/spin transition.
 */

const M = {
  gold: new THREE.MeshStandardMaterial({ color: '#D6AD3D', metalness: 1, roughness: 0.22 }),
  chrome: new THREE.MeshStandardMaterial({ color: '#e6e6e6', metalness: 1, roughness: 0.12 }),
  black: new THREE.MeshStandardMaterial({ color: '#141414', metalness: 0.45, roughness: 0.35 }),
  matte: new THREE.MeshStandardMaterial({ color: '#1d1d1d', metalness: 0.1, roughness: 0.8 }),
  white: new THREE.MeshStandardMaterial({ color: '#f1efe9', metalness: 0, roughness: 0.35 }),
  cream: new THREE.MeshStandardMaterial({ color: '#d9cfbc', metalness: 0, roughness: 0.6 }),
  pearl: new THREE.MeshStandardMaterial({ color: '#f4efe6', metalness: 0.2, roughness: 0.15 }),
  gem: new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0, roughness: 0, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.8, envMapIntensity: 3 }),
  glow: new THREE.MeshBasicMaterial({ color: '#F1D27A', toneMapped: false }),
  red: new THREE.MeshStandardMaterial({ color: '#8a1d1d', metalness: 0.2, roughness: 0.4 }),
  green: new THREE.MeshStandardMaterial({ color: '#2d3b2a', roughness: 0.8 }),
}

type V3 = [number, number, number]

/** Gentle bob + spin for a single prop. */
function Float({ children, position, rotation = [0, 0, 0], speed = 1, seed = 0 }: { children: ReactNode; position: V3; rotation?: V3; speed?: number; seed?: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((s) => {
    if (!ref.current || motion.reduced) return
    const t = s.clock.elapsedTime * speed + seed
    ref.current.position.y = position[1] + Math.sin(t * 0.9) * 0.06
    ref.current.rotation.y = rotation[1] + Math.sin(t * 0.4) * 0.35
  })
  return (
    <group ref={ref} position={position} rotation={rotation}>
      {children}
    </group>
  )
}

/* ───────────── props ───────────── */

function Scissors() {
  const a = useRef<THREE.Group>(null)
  const b = useRef<THREE.Group>(null)
  const blade = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(0, -0.05)
    s.lineTo(1.25, -0.01)
    s.lineTo(1.3, 0.02)
    s.lineTo(0, 0.07)
    s.closePath()
    return new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 })
  }, [])
  useFrame((s) => {
    const open = motion.reduced ? 0.22 : 0.08 + (Math.sin(s.clock.elapsedTime * 2.4) * 0.5 + 0.5) * 0.28
    if (a.current) a.current.rotation.z = open
    if (b.current) b.current.rotation.z = -open
  })
  const half = (ref: React.RefObject<THREE.Group | null>, z: number) => (
    <group ref={ref} position={[0, 0, z]}>
      <mesh geometry={blade} material={M.chrome} />
      <mesh position={[-0.42, 0, 0.012]} material={M.gold}>
        <boxGeometry args={[0.5, 0.06, 0.04]} />
      </mesh>
      <mesh position={[-0.82, 0, 0.012]} material={M.gold}>
        <torusGeometry args={[0.2, 0.035, 14, 40]} />
      </mesh>
    </group>
  )
  return (
    <group rotation={[0.3, 0, 0.5]}>
      {half(a, 0)}
      {half(b, 0.035)}
      <mesh position={[0, 0, 0.06]} rotation-x={Math.PI / 2} material={M.gold}>
        <cylinderGeometry args={[0.035, 0.035, 0.03, 20]} />
      </mesh>
    </group>
  )
}

function Comb() {
  return (
    <group>
      <RoundedBox args={[1.3, 0.14, 0.05]} radius={0.02} material={M.black} />
      {Array.from({ length: 22 }, (_, i) => (
        <mesh key={i} position={[-0.6 + i * 0.057, -0.15, 0]} material={M.black}>
          <boxGeometry args={[0.025, 0.2, 0.04]} />
        </mesh>
      ))}
    </group>
  )
}

function SprayBottle() {
  return (
    <group>
      <mesh position={[0, 0.35, 0]} material={M.black}>
        <cylinderGeometry args={[0.2, 0.22, 0.7, 32]} />
      </mesh>
      <mesh position={[0, 0.74, 0]} material={M.gold}>
        <cylinderGeometry args={[0.09, 0.12, 0.12, 24]} />
      </mesh>
      <mesh position={[0.04, 0.86, 0]} material={M.white}>
        <boxGeometry args={[0.24, 0.1, 0.1]} />
      </mesh>
      <mesh position={[0.1, 0.8, 0]} rotation-z={-0.4} material={M.white}>
        <boxGeometry args={[0.04, 0.16, 0.06]} />
      </mesh>
    </group>
  )
}

function Cloche() {
  const dome = useRef<THREE.Group>(null)
  useFrame((s) => {
    if (dome.current && !motion.reduced) dome.current.position.y = 0.08 + (Math.sin(s.clock.elapsedTime * 1.2) * 0.5 + 0.5) * 0.35
  })
  return (
    <group>
      <mesh material={M.white}>
        <cylinderGeometry args={[0.85, 0.7, 0.05, 48]} />
      </mesh>
      <mesh position={[0, 0.07, 0]} material={M.cream}>
        <sphereGeometry args={[0.32, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <group ref={dome} position={[0, 0.08, 0]}>
        <mesh material={M.chrome}>
          <sphereGeometry args={[0.62, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <mesh position={[0, 0.66, 0]} material={M.gold}>
          <sphereGeometry args={[0.07, 16, 12]} />
        </mesh>
      </group>
    </group>
  )
}

function Cutlery() {
  return (
    <group>
      <mesh position={[0, 0, 0]} material={M.chrome}>
        <boxGeometry args={[0.06, 1.1, 0.02]} />
      </mesh>
      {[-0.06, -0.02, 0.02, 0.06].map((x) => (
        <mesh key={x} position={[x, 0.68, 0]} material={M.chrome}>
          <boxGeometry args={[0.022, 0.3, 0.02]} />
        </mesh>
      ))}
      <mesh position={[0.4, 0.1, 0]} material={M.chrome}>
        <boxGeometry args={[0.12, 1.3, 0.02]} />
      </mesh>
      <mesh position={[0.4, -0.45, 0.005]} material={M.gold}>
        <boxGeometry args={[0.13, 0.4, 0.03]} />
      </mesh>
    </group>
  )
}

function Cup() {
  return (
    <group>
      <mesh position={[0, 0.25, 0]} material={M.white}>
        <cylinderGeometry args={[0.28, 0.22, 0.5, 32, 1, true]} />
      </mesh>
      <mesh position={[0, 0.02, 0]} material={M.white}>
        <cylinderGeometry args={[0.22, 0.22, 0.04, 32]} />
      </mesh>
      <mesh position={[0, 0.42, 0]} material={new THREE.MeshStandardMaterial({ color: '#3b2310', roughness: 0.3 })}>
        <circleGeometry args={[0.26, 32]} />
      </mesh>
      <mesh position={[0.32, 0.26, 0]} material={M.white}>
        <torusGeometry args={[0.11, 0.03, 10, 24]} />
      </mesh>
      <mesh position={[0, -0.02, 0]} material={M.gold}>
        <cylinderGeometry args={[0.42, 0.42, 0.03, 40]} />
      </mesh>
    </group>
  )
}

function Dumbbell() {
  return (
    <group rotation={[0, 0, 0.15]}>
      <mesh rotation-z={Math.PI / 2} material={M.chrome}>
        <cylinderGeometry args={[0.05, 0.05, 1.5, 20]} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.5, 0, 0]} rotation-z={Math.PI / 2} material={M.black}>
            <cylinderGeometry args={[0.32, 0.32, 0.14, 40]} />
          </mesh>
          <mesh position={[s * 0.64, 0, 0]} rotation-z={Math.PI / 2} material={M.black}>
            <cylinderGeometry args={[0.26, 0.26, 0.12, 40]} />
          </mesh>
          <mesh position={[s * 0.43, 0, 0]} rotation-y={Math.PI / 2} material={M.gold}>
            <torusGeometry args={[0.32, 0.015, 8, 40]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Kettlebell() {
  return (
    <group>
      <mesh material={M.black}>
        <sphereGeometry args={[0.42, 40, 30]} />
      </mesh>
      <mesh position={[0, 0.42, 0]} material={M.black}>
        <torusGeometry args={[0.24, 0.06, 14, 32, Math.PI]} />
      </mesh>
      <mesh position={[0, -0.38, 0]} material={M.gold}>
        <cylinderGeometry args={[0.2, 0.22, 0.06, 32]} />
      </mesh>
    </group>
  )
}

function Hanger() {
  const geo = useMemo(() => {
    const c = new THREE.CatmullRomCurve3(
      [new THREE.Vector3(-0.9, -0.4, 0), new THREE.Vector3(0, 0.15, 0), new THREE.Vector3(0.9, -0.4, 0), new THREE.Vector3(0, -0.42, 0), new THREE.Vector3(-0.9, -0.4, 0)],
      true,
      'catmullrom',
      0.05,
    )
    return new THREE.TubeGeometry(c, 120, 0.025, 8, true)
  }, [])
  return (
    <group>
      <mesh geometry={geo} material={M.gold} />
      <mesh position={[0, 0.33, 0]} rotation-z={Math.PI * 0.15} material={M.gold}>
        <torusGeometry args={[0.13, 0.022, 10, 30, Math.PI * 1.4]} />
      </mesh>
      <mesh position={[0, 0.17, 0]} material={M.gold}>
        <cylinderGeometry args={[0.02, 0.02, 0.1, 10]} />
      </mesh>
    </group>
  )
}

function ShoppingBag({ color = M.black }: { color?: THREE.Material }) {
  return (
    <group>
      <RoundedBox args={[0.9, 1.0, 0.36]} radius={0.02} position={[0, 0.5, 0]} material={color} />
      {[-0.18, 0.18].map((x) => (
        <mesh key={x} position={[x * 0.01, 1.0, x]} rotation-y={Math.PI / 2} material={M.gold}>
          <torusGeometry args={[0.18, 0.015, 8, 24, Math.PI]} />
        </mesh>
      ))}
      <mesh position={[0, 0.55, 0.182]} material={M.gold}>
        <boxGeometry args={[0.3, 0.3, 0.005]} />
      </mesh>
    </group>
  )
}

function ClothStack() {
  const cols = [M.cream, M.black, M.white, M.gold]
  return (
    <group>
      {cols.map((m, i) => (
        <RoundedBox key={i} args={[1.0, 0.14, 0.7]} radius={0.05} position={[i % 2 ? 0.03 : -0.03, i * 0.15, 0]} material={m} />
      ))}
    </group>
  )
}

function Ring() {
  return (
    <group rotation={[0.25, 0, 0]}>
      <mesh rotation-x={Math.PI / 2} material={M.gold}>
        <torusGeometry args={[0.4, 0.06, 24, 64]} />
      </mesh>
      <mesh position={[0, 0.5, 0]} material={M.gold}>
        <cylinderGeometry args={[0.1, 0.06, 0.1, 6]} />
      </mesh>
      <mesh position={[0, 0.66, 0]} scale={[1, 1.15, 1]} material={M.gem}>
        <octahedronGeometry args={[0.17, 0]} />
      </mesh>
    </group>
  )
}

function Necklace() {
  const inst = useMemo(() => {
    const geo = new THREE.SphereGeometry(0.06, 16, 12)
    const m = new THREE.InstancedMesh(geo, M.pearl, 34)
    const o = new THREE.Object3D()
    for (let i = 0; i < 34; i++) {
      const a = Math.PI * 0.1 + (i / 33) * Math.PI * 0.8
      o.position.set(Math.cos(a) * 0.85, -Math.sin(a) * 0.85, 0)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    }
    return m
  }, [])
  return (
    <group position={[0, 0.5, 0]}>
      <primitive object={inst} />
      <mesh position={[0, -0.98, 0]} rotation-z={Math.PI / 4} material={M.gold}>
        <boxGeometry args={[0.16, 0.16, 0.05]} />
      </mesh>
      <mesh position={[0, -1.0, 0.04]} material={M.gem}>
        <octahedronGeometry args={[0.07, 0]} />
      </mesh>
    </group>
  )
}

function GiftBox() {
  return (
    <group>
      <RoundedBox args={[0.7, 0.55, 0.7]} radius={0.02} position={[0, 0.27, 0]} material={M.black} />
      <mesh position={[0, 0.27, 0]} material={M.gold}>
        <boxGeometry args={[0.72, 0.56, 0.1]} />
      </mesh>
      <mesh position={[0, 0.27, 0]} material={M.gold}>
        <boxGeometry args={[0.1, 0.56, 0.72]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.12, 0.6, 0]} rotation={[0, 0, s * 0.6]} material={M.gold}>
          <torusGeometry args={[0.1, 0.025, 8, 20]} />
        </mesh>
      ))}
    </group>
  )
}

function PriceTag() {
  return (
    <group>
      <mesh material={M.white}>
        <boxGeometry args={[0.5, 0.75, 0.02]} />
      </mesh>
      <mesh position={[0, 0.28, 0.015]} material={M.black}>
        <cylinderGeometry args={[0.05, 0.05, 0.01, 16]} />
      </mesh>
      <mesh position={[0, -0.05, 0.012]} material={M.gold}>
        <boxGeometry args={[0.3, 0.08, 0.005]} />
      </mesh>
    </group>
  )
}

function Stethoscope() {
  const tube = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.45, 0.9, 0),
      new THREE.Vector3(-0.35, 0.2, 0.1),
      new THREE.Vector3(0, -0.05, 0.15),
      new THREE.Vector3(0.35, 0.2, 0.1),
      new THREE.Vector3(0.45, 0.9, 0),
    ])
    const c2 = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.05, 0.15), new THREE.Vector3(0.15, -0.5, 0.2), new THREE.Vector3(0.5, -0.75, 0.1), new THREE.Vector3(0.55, -0.45, 0)])
    return [new THREE.TubeGeometry(c, 80, 0.035, 10), new THREE.TubeGeometry(c2, 60, 0.035, 10)]
  }, [])
  return (
    <group>
      <mesh geometry={tube[0]} material={M.black} />
      <mesh geometry={tube[1]} material={M.black} />
      {[-0.45, 0.45].map((x) => (
        <mesh key={x} position={[x, 0.95, 0]} material={M.chrome}>
          <sphereGeometry args={[0.06, 14, 10]} />
        </mesh>
      ))}
      <mesh position={[0.55, -0.42, 0]} rotation-x={Math.PI / 2} material={M.chrome}>
        <cylinderGeometry args={[0.2, 0.2, 0.08, 32]} />
      </mesh>
      <mesh position={[0.55, -0.42, 0.045]} rotation-x={Math.PI / 2} material={M.gold}>
        <torusGeometry args={[0.2, 0.012, 8, 32]} />
      </mesh>
    </group>
  )
}

function MedCross() {
  return (
    <group>
      <RoundedBox args={[0.8, 0.26, 0.2]} radius={0.04} material={M.white} />
      <RoundedBox args={[0.26, 0.8, 0.2]} radius={0.04} material={M.white} />
      <mesh position={[0, 0, 0.105]} material={M.gold}>
        <circleGeometry args={[0.07, 24]} />
      </mesh>
    </group>
  )
}

function Pill() {
  return (
    <group rotation-z={0.8}>
      <mesh position={[0, 0.14, 0]} material={M.gold}>
        <capsuleGeometry args={[0.13, 0.28, 8, 20]} />
      </mesh>
      <mesh position={[0, -0.14, 0]} material={M.white}>
        <capsuleGeometry args={[0.13, 0.28, 8, 20]} />
      </mesh>
    </group>
  )
}

function Books() {
  const covers = [M.black, M.red, M.cream]
  return (
    <group>
      {covers.map((m, i) => (
        <group key={i} position={[(i - 1) * 0.04, i * 0.2, 0]} rotation-y={(i - 1) * 0.12}>
          <mesh material={m}>
            <boxGeometry args={[1.1, 0.18, 0.75]} />
          </mesh>
          <mesh position={[0.02, 0, 0]} material={M.white}>
            <boxGeometry args={[1.08, 0.14, 0.72]} />
          </mesh>
          <mesh position={[-0.551, 0, 0]} material={M.gold}>
            <boxGeometry args={[0.005, 0.06, 0.6]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function GradCap() {
  return (
    <group>
      <mesh position={[0, 0.35, 0]} rotation-y={Math.PI / 4} material={M.black}>
        <boxGeometry args={[1.0, 0.04, 1.0]} />
      </mesh>
      <mesh position={[0, 0.18, 0]} material={M.black}>
        <cylinderGeometry args={[0.34, 0.36, 0.32, 32]} />
      </mesh>
      <mesh position={[0, 0.38, 0]} material={M.gold}>
        <cylinderGeometry args={[0.04, 0.04, 0.03, 12]} />
      </mesh>
      <mesh position={[0.4, 0.2, 0.25]} material={M.gold}>
        <cylinderGeometry args={[0.015, 0.03, 0.34, 8]} />
      </mesh>
    </group>
  )
}

function House() {
  const roof = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-0.65, 0)
    s.lineTo(0, 0.5)
    s.lineTo(0.65, 0)
    s.closePath()
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: false })
    g.translate(0, 0, -0.45)
    return g
  }, [])
  return (
    <group>
      <mesh position={[0, 0.35, 0]} material={M.white}>
        <boxGeometry args={[1.1, 0.7, 0.8]} />
      </mesh>
      <mesh position={[0, 0.7, 0]} geometry={roof} material={M.black} />
      <mesh position={[0, 0.25, 0.401]} material={M.black}>
        <planeGeometry args={[0.24, 0.5]} />
      </mesh>
      {[-0.33, 0.33].map((x) => (
        <mesh key={x} position={[x, 0.42, 0.401]} material={M.glow}>
          <planeGeometry args={[0.2, 0.2]} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0]} material={M.gold}>
        <boxGeometry args={[1.3, 0.04, 1.0]} />
      </mesh>
    </group>
  )
}

function Key() {
  return (
    <group rotation-z={-0.5}>
      <mesh material={M.gold}>
        <torusGeometry args={[0.2, 0.06, 14, 32]} />
      </mesh>
      <mesh position={[0.6, 0, 0]} material={M.gold}>
        <boxGeometry args={[0.8, 0.08, 0.05]} />
      </mesh>
      {[0.75, 0.92].map((x) => (
        <mesh key={x} position={[x, -0.09, 0]} material={M.gold}>
          <boxGeometry args={[0.07, 0.14, 0.05]} />
        </mesh>
      ))}
    </group>
  )
}

function ServiceBell() {
  const btn = useRef<THREE.Mesh>(null)
  useFrame((s) => {
    if (btn.current && !motion.reduced) btn.current.position.y = 0.62 - Math.max(0, Math.sin(s.clock.elapsedTime * 2.2)) * 0.05
  })
  return (
    <group>
      <mesh material={M.black}>
        <cylinderGeometry args={[0.6, 0.65, 0.1, 48]} />
      </mesh>
      <mesh position={[0, 0.05, 0]} material={M.gold}>
        <sphereGeometry args={[0.5, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh position={[0, 0.56, 0]} material={M.gold}>
        <cylinderGeometry args={[0.03, 0.03, 0.08, 12]} />
      </mesh>
      <mesh ref={btn} position={[0, 0.62, 0]} material={M.chrome}>
        <sphereGeometry args={[0.07, 16, 12]} />
      </mesh>
    </group>
  )
}

function Briefcase() {
  return (
    <group>
      <RoundedBox args={[1.2, 0.85, 0.32]} radius={0.06} position={[0, 0.42, 0]} material={M.black} />
      <mesh position={[0, 0.92, 0]} material={M.gold}>
        <torusGeometry args={[0.17, 0.035, 10, 24, Math.PI]} />
      </mesh>
      {[-0.35, 0.35].map((x) => (
        <mesh key={x} position={[x, 0.72, 0.165]} material={M.gold}>
          <boxGeometry args={[0.12, 0.08, 0.02]} />
        </mesh>
      ))}
      <mesh position={[0, 0.6, 0.162]} material={M.gold}>
        <boxGeometry args={[1.18, 0.02, 0.01]} />
      </mesh>
    </group>
  )
}

function Laptop() {
  return (
    <group>
      <mesh position={[0, 0.02, 0]} material={M.chrome}>
        <boxGeometry args={[1.1, 0.04, 0.75]} />
      </mesh>
      <group position={[0, 0.04, -0.37]} rotation-x={-0.28}>
        <mesh position={[0, 0.36, 0]} material={M.chrome}>
          <boxGeometry args={[1.1, 0.72, 0.03]} />
        </mesh>
        <mesh position={[0, 0.36, 0.017]}>
          <planeGeometry args={[1.0, 0.62]} />
          <meshBasicMaterial color="#0d0b06" toneMapped={false} />
        </mesh>
        {[0.15, 0.05, -0.05].map((y, i) => (
          <mesh key={y} position={[-0.1 + i * 0.05, 0.36 + y, 0.02]} material={i === 0 ? M.glow : M.white}>
            <planeGeometry args={[0.6 - i * 0.15, 0.04]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Car() {
  return (
    <group>
      <RoundedBox args={[1.7, 0.36, 0.8]} radius={0.12} position={[0, 0.34, 0]} material={M.black} />
      <RoundedBox args={[0.95, 0.32, 0.7]} radius={0.12} position={[-0.1, 0.62, 0]} material={M.black} />
      <mesh position={[-0.1, 0.62, 0.352]}>
        <planeGeometry args={[0.8, 0.2]} />
        <meshStandardMaterial color="#20242a" metalness={1} roughness={0.05} />
      </mesh>
      {[
        [-0.55, 0.42],
        [0.55, 0.42],
        [-0.55, -0.42],
        [0.55, -0.42],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0.18, z]}>
          <mesh rotation-x={Math.PI / 2} material={M.matte}>
            <cylinderGeometry args={[0.18, 0.18, 0.12, 28]} />
          </mesh>
          <mesh rotation-x={Math.PI / 2} position={[0, 0, z > 0 ? 0.062 : -0.062]} material={M.gold}>
            <cylinderGeometry args={[0.09, 0.09, 0.01, 20]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0.86, 0.38, 0.25]} material={M.glow}>
        <boxGeometry args={[0.02, 0.06, 0.16]} />
      </mesh>
      <mesh position={[0.86, 0.38, -0.25]} material={M.glow}>
        <boxGeometry args={[0.02, 0.06, 0.16]} />
      </mesh>
    </group>
  )
}

function SteeringWheel() {
  return (
    <group>
      <mesh material={M.black}>
        <torusGeometry args={[0.5, 0.06, 16, 48]} />
      </mesh>
      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a) => (
        <mesh key={a} position={[Math.sin(a) * 0.25, -Math.cos(a) * 0.25, 0]} rotation-z={a} material={M.chrome}>
          <boxGeometry args={[0.06, 0.5, 0.04]} />
        </mesh>
      ))}
      <mesh rotation-x={Math.PI / 2} material={M.gold}>
        <cylinderGeometry args={[0.13, 0.13, 0.08, 24]} />
      </mesh>
    </group>
  )
}

function MiniStore() {
  return (
    <group>
      <mesh position={[0, 0.45, 0]} material={M.black}>
        <boxGeometry args={[1.2, 0.9, 0.6]} />
      </mesh>
      <mesh position={[0, 0.78, 0.31]} material={M.gold}>
        <boxGeometry args={[1.1, 0.16, 0.02]} />
      </mesh>
      <mesh position={[0, 0.66, 0.45]} rotation-x={0.5} material={M.gold}>
        <boxGeometry args={[1.15, 0.02, 0.3]} />
      </mesh>
      <mesh position={[0, 0.3, 0.301]} material={M.glow}>
        <planeGeometry args={[0.9, 0.45]} />
      </mesh>
    </group>
  )
}

function Arrow() {
  const shape = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(0, 0)
    s.lineTo(0.12, 0)
    s.lineTo(0.12, 0.7)
    s.lineTo(0.3, 0.7)
    s.lineTo(0.06, 1.0)
    s.lineTo(-0.18, 0.7)
    s.lineTo(0, 0.7)
    s.closePath()
    return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 })
  }, [])
  return <mesh geometry={shape} rotation-z={-0.5} material={M.gold} />
}

const SETS: Record<CategoryId, () => ReactNode> = {
  salon: () => (
    <>
      <Float position={[0, 1.25, 0.3]} seed={0}>
        <Scissors />
      </Float>
      <Float position={[-1.05, 0.55, -0.2]} rotation={[0, 0.4, 0.2]} seed={1}>
        <Comb />
      </Float>
      <Float position={[1.15, 0.1, -0.1]} seed={2}>
        <SprayBottle />
      </Float>
    </>
  ),
  restaurant: () => (
    <>
      <Float position={[0, 0.45, 0]} speed={0.6}>
        <Cloche />
      </Float>
      <Float position={[-1.3, 0.9, -0.2]} rotation={[0, 0, 0.25]} seed={1}>
        <Cutlery />
      </Float>
      <Float position={[1.3, 0.3, 0.1]} seed={2}>
        <Cup />
      </Float>
    </>
  ),
  gym: () => (
    <>
      <Float position={[0, 1.2, 0.2]}>
        <Dumbbell />
      </Float>
      <Float position={[-0.9, 0.45, -0.3]} seed={1}>
        <Kettlebell />
      </Float>
      <Float position={[1.0, 0.45, -0.2]} seed={2}>
        <group scale={0.75}>
          <Kettlebell />
        </group>
      </Float>
    </>
  ),
  fashion: () => (
    <>
      <Float position={[0, 1.5, 0]}>
        <Hanger />
      </Float>
      <Float position={[-1.0, 0.25, 0]} seed={1}>
        <ClothStack />
      </Float>
      <Float position={[1.1, 0.15, -0.1]} seed={2}>
        <ShoppingBag />
      </Float>
    </>
  ),
  jewellery: () => (
    <>
      <Float position={[0, 1.4, 0]} speed={0.7}>
        <Necklace />
      </Float>
      <Float position={[-0.95, 0.4, 0.4]} seed={1}>
        <Ring />
      </Float>
      <Float position={[1.0, 0.45, 0.2]} seed={2}>
        <group scale={0.7} rotation-y={1}>
          <Ring />
        </group>
      </Float>
    </>
  ),
  retail: () => (
    <>
      <Float position={[-0.75, 0.2, 0]}>
        <ShoppingBag />
      </Float>
      <Float position={[0.85, 0.25, 0.1]} seed={1}>
        <GiftBox />
      </Float>
      <Float position={[0.1, 1.55, -0.2]} rotation={[0, 0, -0.3]} seed={2}>
        <PriceTag />
      </Float>
    </>
  ),
  clinic: () => (
    <>
      <Float position={[0, 1.0, 0.1]}>
        <Stethoscope />
      </Float>
      <Float position={[-1.2, 0.5, -0.3]} seed={1}>
        <MedCross />
      </Float>
      <Float position={[1.2, 0.5, 0]} seed={2}>
        <Pill />
      </Float>
    </>
  ),
  education: () => (
    <>
      <Float position={[0, 0.2, 0]} speed={0.6}>
        <Books />
      </Float>
      <Float position={[0.1, 1.3, 0]} rotation={[0.15, 0, 0.1]} seed={1}>
        <GradCap />
      </Float>
    </>
  ),
  realestate: () => (
    <>
      <Float position={[0, 0.3, 0]} speed={0.6}>
        <House />
      </Float>
      <Float position={[0.7, 1.55, 0.3]} seed={1}>
        <Key />
      </Float>
    </>
  ),
  hotel: () => (
    <>
      <Float position={[-0.4, 0.3, 0]} speed={0.6}>
        <ServiceBell />
      </Float>
      <Float position={[0.9, 1.3, 0.2]} seed={1}>
        <Key />
      </Float>
    </>
  ),
  professional: () => (
    <>
      <Float position={[-0.6, 0.15, 0]}>
        <Briefcase />
      </Float>
      <Float position={[0.8, 0.9, 0.2]} rotation={[0.2, -0.4, 0]} seed={1}>
        <Laptop />
      </Float>
    </>
  ),
  auto: () => (
    <>
      <Float position={[0, 0.25, 0.2]} speed={0.5}>
        <Car />
      </Float>
      <Float position={[0.9, 1.45, -0.4]} rotation={[0.3, -0.4, 0]} seed={1}>
        <SteeringWheel />
      </Float>
    </>
  ),
  other: () => (
    <>
      <Float position={[-0.3, 0.2, 0]} speed={0.6}>
        <MiniStore />
      </Float>
      <Float position={[0.9, 0.9, 0.2]} seed={1}>
        <Arrow />
      </Float>
    </>
  ),
}

/** One category's set; scales in when active, out when not (then unmounts its work). */
function SetSlot({ id, active }: { id: CategoryId; active: boolean }) {
  const ref = useRef<THREE.Group>(null)
  const k = useRef(0)
  useFrame((_, dt) => {
    const g = ref.current
    if (!g) return
    k.current = motion.reduced ? (active ? 1 : 0) : damp(k.current, active ? 1 : 0, active ? 7 : 10, Math.min(dt, 0.05))
    const v = k.current
    g.visible = v > 0.01
    g.scale.setScalar(0.001 + v)
    g.rotation.y = (1 - v) * (active ? -1.4 : 1.4)
    g.position.y = (1 - v) * -0.6
  })
  return <group ref={ref}>{SETS[id]()}</group>
}

function Stage({ active, shown }: { active: CategoryId; shown: CategoryId[] }) {
  const rig = useRef<THREE.Group>(null)
  useFrame((s, dt) => {
    if (!rig.current || motion.reduced) return
    rig.current.rotation.y = damp(rig.current.rotation.y, s.pointer.x * 0.35, 3, dt)
    rig.current.rotation.x = damp(rig.current.rotation.x, -s.pointer.y * 0.08, 3, dt)
  })
  return (
    <group ref={rig}>
      {shown.map((id) => (
        <SetSlot key={id} id={id} active={id === active} />
      ))}
      {/* pedestal */}
      <mesh position={[0, -0.32, 0]} material={M.black}>
        <cylinderGeometry args={[1.75, 1.85, 0.12, 64]} />
      </mesh>
      <mesh position={[0, -0.255, 0]} rotation-x={-Math.PI / 2} material={M.gold}>
        <ringGeometry args={[1.66, 1.69, 96]} />
      </mesh>
    </group>
  )
}

export default function PropsScene({ active, shown, running }: { active: CategoryId; shown: CategoryId[]; running: boolean }) {
  const dpr = motion.tier === 'high' ? 1.75 : 1.3
  return (
    <Canvas
      dpr={[1, dpr]}
      frameloop={running ? 'always' : 'never'}
      camera={{ position: [0, 2.3, 7.4], fov: 36 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl, camera }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.1
        camera.lookAt(0, 0.85, 0)
      }}
    >
      <ambientLight intensity={0.25} />
      <spotLight position={[3, 6, 4]} angle={0.5} penumbra={0.8} intensity={60} color="#fff3df" />
      <pointLight position={[-3, 2, -2]} intensity={14} color="#D6AD3D" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2} color="#fff4dc" position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#D6AD3D" position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[3, 8, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#ffffff" position={[6, 2, 3]} rotation-y={-Math.PI / 2} scale={[2, 8, 1]} />
        <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[0, 2, 6]} scale={3} />
      </Environment>
      <Stage active={active} shown={shown} />
    </Canvas>
  )
}
