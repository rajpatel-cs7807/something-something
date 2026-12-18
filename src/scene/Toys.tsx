import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { BallCollider, CuboidCollider, Physics, RigidBody, type RapierRigidBody } from '@react-three/rapier'

const WORD = 'SOMEONE'
const COLORS = ['#8e9cff', '#ffd66b', '#7fd8b4', '#ff8f7a', '#c8a6ff', '#7fc4ff', '#ffb0c8']
const PLANE = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
const tmp = new THREE.Vector3()

/** One letter face, drawn to a canvas so no font file has to be fetched by three.js. */
function letterTexture(ch: string, bg: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  const draw = () => {
    const g = c.getContext('2d')!
    g.fillStyle = bg
    g.fillRect(0, 0, 256, 256)
    g.fillStyle = '#2a1d3a'
    g.font = '700 190px "Fraunces Variable"'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(ch, 128, 140)
    t.needsUpdate = true
  }
  draw()
  document.fonts.ready.then(draw)
  return t
}

type ToyProps = {
  position: [number, number, number]
  onThrow: () => void
  onBody?: (b: RapierRigidBody) => void
  children: React.ReactNode
  collider: React.ReactNode
}

/**
 * A draggable physics toy. While held, its velocity is steered toward the
 * pointer, so letting go mid-swing throws it. A quick tap makes it hop.
 */
function Toy({ position, onThrow, onBody, children, collider }: ToyProps) {
  const body = useRef<RapierRigidBody>(null!)
  const target = useRef<THREE.Vector3 | null>(null)
  const down = useRef({ t: 0, x: 0, y: 0 })

  useFrame(() => {
    const b = body.current
    if (!b || !target.current) return
    const p = b.translation()
    tmp.set(target.current.x - p.x, target.current.y - p.y, -p.z).multiplyScalar(14)
    b.setLinvel(tmp, true)
  })

  const grab = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    ;(e.target as Element).setPointerCapture(e.pointerId)
    down.current = { t: performance.now(), x: e.clientX, y: e.clientY }
    target.current = e.point.clone()
    document.body.style.cursor = 'grabbing'
  }
  const move = (e: ThreeEvent<PointerEvent>) => {
    if (target.current) e.ray.intersectPlane(PLANE, target.current)
  }
  const release = (e: ThreeEvent<PointerEvent>) => {
    ;(e.target as Element).releasePointerCapture(e.pointerId)
    target.current = null
    document.body.style.cursor = ''
    const d = down.current
    const tap = performance.now() - d.t < 250 && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8
    if (tap) {
      body.current.applyImpulse({ x: (Math.random() - 0.5) * 2, y: 9, z: 0 }, true)
      body.current.applyTorqueImpulse({ x: Math.random() - 0.5, y: Math.random() - 0.5, z: Math.random() - 0.5 }, true)
    } else onThrow()
  }

  return (
    <RigidBody
      ref={(b) => {
        if (!b) return
        body.current = b
        onBody?.(b)
      }}
      position={position} colliders={false} restitution={0.45} friction={0.7} linearDamping={0.2} angularDamping={0.4}>
      {collider}
      <group
        onPointerDown={grab}
        onPointerMove={move}
        onPointerUp={release}
        onPointerOver={() => !target.current && (document.body.style.cursor = 'grab')}
        onPointerOut={() => !target.current && (document.body.style.cursor = '')}
      >
        {children}
      </group>
    </RigidBody>
  )
}

function Box({ onThrow, shake }: { onThrow: () => void; shake: number }) {
  const { width } = useThree((s) => s.viewport)
  const half = Math.max(width / 2 - 0.2, 2)
  const letters = useMemo(
    () =>
      WORD.split('').map((ch, i) => {
        const color = COLORS[i % COLORS.length]
        return { ch, color, map: letterTexture(ch, color), x: (i - 3) * Math.min(1.15, (half * 1.7) / 7) }
      }),
    [half],
  )
  const bodies = useRef<RapierRigidBody[]>([])

  useEffect(() => {
    if (!shake) return
    bodies.current.forEach((b) => {
      b?.applyImpulse({ x: (Math.random() - 0.5) * 8, y: 8 + Math.random() * 6, z: 0 }, true)
      b?.applyTorqueImpulse({ x: Math.random() - 0.5, y: Math.random() - 0.5, z: Math.random() - 0.5 }, true)
    })
  }, [shake])

  return (
    <group>
      {/* Floor, side walls and a front/back pair to keep toys in a shallow tray. */}
      <CuboidCollider position={[0, -1.55, 0]} args={[half + 2, 0.5, 3]} />
      <CuboidCollider position={[-half - 0.5, 4, 0]} args={[0.5, 10, 3]} />
      <CuboidCollider position={[half + 0.5, 4, 0]} args={[0.5, 10, 3]} />
      <CuboidCollider position={[0, 4, -1.1]} args={[half + 2, 10, 0.5]} />
      <CuboidCollider position={[0, 4, 1.1]} args={[half + 2, 10, 0.5]} />
      {letters.map((l, i) => (
        <Toy
          key={i}
          position={[l.x, 2 + i * 0.9, 0]}
          onThrow={onThrow}
          onBody={(b) => (bodies.current[i] = b)}
          collider={<CuboidCollider args={[0.45, 0.45, 0.45]} />}
        >
              <RoundedBox args={[0.9, 0.9, 0.9]} radius={0.16} smoothness={4}>
                <meshPhysicalMaterial color={l.color} roughness={0.35} clearcoat={1} clearcoatRoughness={0.2} sheen={0.6} />
              </RoundedBox>
              {[1, -1].map((s) => (
                <mesh key={s} position={[0, 0, 0.452 * s]} rotation-y={s < 0 ? Math.PI : 0}>
                  <planeGeometry args={[0.66, 0.66]} />
                  <meshPhysicalMaterial map={l.map} roughness={0.4} clearcoat={1} />
                </mesh>
              ))}
        </Toy>
      ))}
      {[-1.6, 0.4, 2.1].map((x, i) => (
        <Toy key={`b${i}`} position={[x, 9 + i, 0]} onThrow={onThrow} onBody={(b) => (bodies.current[7 + i] = b)} collider={<BallCollider args={[0.38]} />}>
          <mesh>
            <sphereGeometry args={[0.38, 32, 24]} />
            <meshPhysicalMaterial color={['#ffffff', '#ffd66b', '#8e9cff'][i]} roughness={0.15} clearcoat={1} transmission={i === 0 ? 0.6 : 0} thickness={0.5} />
          </mesh>
        </Toy>
      ))}
    </group>
  )
}

export function Toys({ active, shake, onThrow }: { active: boolean; shake: number; onThrow: () => void }) {
  return (
    <Physics gravity={[0, -18, 0]} timeStep={1 / 60} paused={!active}>
      <Box shake={shake} onThrow={onThrow} />
    </Physics>
  )
}
