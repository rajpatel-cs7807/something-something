import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Line, RoundedBox } from '@react-three/drei'
import { BallCollider, CuboidCollider, Physics, RigidBody, useRopeJoint, useSphericalJoint, type RapierRigidBody } from '@react-three/rapier'
import { dc, site } from '../content'

const W = 1.6
const H = 2.25

/** Draws the badge face (name, role, details) onto a canvas once fonts are ready. */
function useCardTexture() {
  const texture = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 800
    c.height = 1125
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [])
  useEffect(() => {
    let live = true
    document.fonts.ready.then(() => {
      if (!live) return
      const c = texture.image as HTMLCanvasElement
      const g = c.getContext('2d')!
      const { width: w, height: h } = c
      const bg = g.createLinearGradient(0, 0, w, h)
      bg.addColorStop(0, '#ffe3a3')
      bg.addColorStop(0.55, '#e3dcff')
      bg.addColorStop(1, '#bfeedd')
      g.fillStyle = bg
      g.fillRect(0, 0, w, h)
      // Photo-less avatar: a soft disc with an initial.
      g.fillStyle = '#8e9cff'
      g.beginPath()
      g.arc(w / 2, 330, 150, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#fff7fb'
      g.font = '600 170px "Fraunces Variable"'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText('S', w / 2, 340)
      g.fillStyle = '#2a1d3a'
      g.font = '500 30px "Bricolage Grotesque Variable"'
      g.fillText(site.title, w / 2, 90)
      g.font = '600 104px "Fraunces Variable"'
      g.fillText(dc.card.name, w / 2, 590)
      g.font = '500 44px "Bricolage Grotesque Variable"'
      g.fillText(dc.card.role, w / 2, 680)
      g.globalAlpha = 0.65
      g.font = '400 34px "Bricolage Grotesque Variable"'
      g.fillText(dc.card.org, w / 2, 735)
      g.globalAlpha = 1
      dc.card.rows.forEach(([k, v], i) => {
        const y = 830 + i * 70
        g.textAlign = 'left'
        g.globalAlpha = 0.6
        g.font = '400 32px "Bricolage Grotesque Variable"'
        g.fillText(k, 90, y)
        g.globalAlpha = 1
        g.textAlign = 'right'
        g.font = '600 32px "Bricolage Grotesque Variable"'
        g.fillText(v, w - 90, y)
      })
      texture.needsUpdate = true
    })
    return () => {
      live = false
    }
  }, [texture])
  return texture
}

const tmp = { vec: new THREE.Vector3(), ang: new THREE.Vector3(), rot: new THREE.Vector3() }
/** The vertical plane the card hangs in; drag positions are projected onto it. */
const PLANE = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)

/**
 * Lanyard badge on a rope: three rope joints from a fixed anchor, then a
 * spherical joint to the card. While dragged the card becomes kinematic and
 * follows the pointer; on release physics takes over and it swings.
 */
function Lanyard() {
  const fixed = useRef<RapierRigidBody>(null!)
  const j1 = useRef<RapierRigidBody>(null!)
  const j2 = useRef<RapierRigidBody>(null!)
  const j3 = useRef<RapierRigidBody>(null!)
  const card = useRef<RapierRigidBody>(null!)
  const band = useRef<React.ComponentRef<typeof Line>>(null!)
  const [dragged, setDragged] = useState<THREE.Vector3 | null>(null)
  const target = useRef<THREE.Vector3 | null>(null)
  const texture = useCardTexture()
  // On wide screens the view spans the whole section; hang the badge in the right half.
  const { width, height } = useThree((s) => s.size)
  const x = width > 760 ? 2.44 * (width / height) * 0.5 : 0
  const curve = useMemo(() => new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], false, 'chordal'), [])
  const body = { type: 'dynamic' as const, canSleep: true, colliders: false as const, angularDamping: 2, linearDamping: 2 }

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 0.9])
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 0.9])
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 0.9])
  useSphericalJoint(j3, card, [[0, 0, 0], [0, H / 2 + 0.2, 0]])

  useFrame(() => {
    if (dragged && target.current) {
      ;[card, j1, j2, j3, fixed].forEach((r) => r.current?.wakeUp())
      const t = target.current
      card.current.setNextKinematicTranslation({ x: t.x - dragged.x, y: t.y - dragged.y, z: t.z - dragged.z })
    }
    if (!fixed.current || !card.current) return
    curve.points[0].copy(j3.current.translation())
    curve.points[1].copy(j2.current.translation())
    curve.points[2].copy(j1.current.translation())
    curve.points[3].copy(fixed.current.translation())
    band.current.geometry.setPositions(curve.getPoints(24).flatMap((p) => [p.x, p.y, p.z]))
    // Gently turn the card back to face the viewer.
    tmp.ang.copy(card.current.angvel())
    tmp.rot.copy(card.current.rotation())
    card.current.setAngvel({ x: tmp.ang.x, y: tmp.ang.y - tmp.rot.y * 0.25, z: tmp.ang.z }, false)
  })

  const grab = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    ;(e.target as Element).setPointerCapture(e.pointerId)
    target.current = e.point.clone()
    setDragged(new THREE.Vector3().copy(e.point).sub(tmp.vec.copy(card.current.translation())))
    document.body.style.cursor = 'grabbing'
  }
  // Captured pointer moves keep arriving off the card; e.ray is already in this View's camera space.
  const move = (e: ThreeEvent<PointerEvent>) => {
    if (dragged) e.ray.intersectPlane(PLANE, (target.current ??= new THREE.Vector3()))
  }
  const release = (e: ThreeEvent<PointerEvent>) => {
    ;(e.target as Element).releasePointerCapture(e.pointerId)
    setDragged(null)
    document.body.style.cursor = ''
  }

  return (
    <>
      <group position={[x, 3.6, 0]}>
        <RigidBody ref={fixed} {...body} type="fixed" />
        <RigidBody ref={j1} position={[0.5, 0, 0]} {...body}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody ref={j2} position={[1, 0, 0]} {...body}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody ref={j3} position={[1.5, 0, 0]} {...body}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody ref={card} position={[2, 0, 0]} {...body} type={dragged ? 'kinematicPosition' : 'dynamic'}>
          <CuboidCollider args={[W / 2, H / 2, 0.02]} />
          <group
            onPointerDown={grab}
            onPointerMove={move}
            onPointerUp={release}
            onPointerOver={() => !dragged && (document.body.style.cursor = 'grab')}
            onPointerOut={() => !dragged && (document.body.style.cursor = '')}
          >
            <RoundedBox args={[W + 0.06, H + 0.06, 0.03]} radius={0.06} smoothness={4}>
              <meshPhysicalMaterial color="#ffffff" roughness={0.25} clearcoat={1} iridescence={0.6} iridescenceIOR={1.4} />
            </RoundedBox>
            <mesh position={[0, 0, 0.017]}>
              <planeGeometry args={[W, H]} />
              <meshPhysicalMaterial map={texture} roughness={0.5} clearcoat={0.6} clearcoatRoughness={0.25} envMapIntensity={0.4} />
            </mesh>
            {/* Clip */}
            <mesh position={[0, H / 2 + 0.12, 0]}>
              <boxGeometry args={[0.3, 0.22, 0.06]} />
              <meshStandardMaterial color="#c9cfff" metalness={0.9} roughness={0.3} />
            </mesh>
          </group>
        </RigidBody>
      </group>
      <Line ref={band} points={[[0, 0, 0], [0, 1, 0]]} color="#8e9cff" lineWidth={7} />
    </>
  )
}

export function Badge({ active }: { active: boolean }) {
  return (
    <Physics gravity={[0, -40, 0]} timeStep={1 / 60} interpolate paused={!active}>
      <Lanyard />
    </Physics>
  )
}
