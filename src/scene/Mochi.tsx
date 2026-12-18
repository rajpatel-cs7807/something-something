import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { reducedMotion } from '../motion'
import type { Mood } from '../store'

const uniforms = { uTime: { value: 0 }, uWobble: { value: 0.35 } }

/**
 * Glossy squishy body. The vertex shader adds a slow jelly wobble along the
 * normal; `uWobble` is kicked up on each poke and eases back down.
 */
function bodyMaterial(color: string, sheen: string) {
  const m = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.16,
    sheen: 1,
    sheenColor: new THREE.Color(sheen),
    sheenRoughness: 0.45,
    // A touch of self-light keeps the milky body from reading grey in shadow.
    emissive: new THREE.Color('#fff1ea'),
    emissiveIntensity: 0.22,
  })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms)
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uWobble;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float w = sin(position.y * 5.0 + uTime * 2.2) * 0.5 + sin(position.x * 4.0 - uTime * 1.7) * 0.5;
        transformed += normal * w * 0.035 * uWobble;`,
      )
  }
  return m
}

const black = new THREE.MeshPhysicalMaterial({ color: '#1d1430', roughness: 0.15, clearcoat: 1 })
const white = new THREE.MeshBasicMaterial({ color: '#ffffff' })
const leaf = new THREE.MeshPhysicalMaterial({ color: '#6fd3ad', roughness: 0.35, clearcoat: 0.8, sheen: 1, sheenColor: new THREE.Color('#d9fff0') })

/** Soft radial blush, drawn once to a tiny canvas. */
const blushMap = (() => {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,128,120,0.95)')
  grad.addColorStop(1, 'rgba(255,128,120,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
})()

// One guide on screen at a time, so the blush can be shared and tweened directly.
const blush = new THREE.MeshBasicMaterial({ map: blushMap, transparent: true, depthWrite: false, opacity: 0.35 })

const arc = new THREE.TorusGeometry(1, 0.26, 8, 20, Math.PI)
const ring = new THREE.TorusGeometry(1, 0.3, 8, 24)

/** Per-mood face targets: open-eye scale, which eyes are ^ arcs, mouth shape, blush, head tilt. */
const faces: Record<Mood, { eye: number; arcs: [boolean, boolean]; mouth: 'smile' | 'o' | 'flat'; blush: number; look: number }> = {
  happy: { eye: 1, arcs: [false, false], mouth: 'smile', blush: 0.35, look: 0 },
  joy: { eye: 1, arcs: [true, true], mouth: 'smile', blush: 0.8, look: 0 },
  smug: { eye: 1, arcs: [true, false], mouth: 'smile', blush: 0.45, look: 0 },
  shock: { eye: 1.4, arcs: [false, false], mouth: 'o', blush: 0.2, look: 0.05 },
  shy: { eye: 0.9, arcs: [false, false], mouth: 'smile', blush: 1, look: -0.15 },
  sleepy: { eye: 0.12, arcs: [false, false], mouth: 'flat', blush: 0.3, look: -0.05 },
  dizzy: { eye: 1, arcs: [false, false], mouth: 'o', blush: 0.5, look: 0 },
}

type Props = { color?: string; sheen?: string; mood?: Mood; onPoke?: () => void } & React.ComponentProps<'group'>

/**
 * Sisis as a mochi: a glossy blob with a leaf sprout whose face follows the
 * pointer, changes with `mood`, and squishes when poked.
 */
export function Mochi({ color = '#fff7f2', sheen = '#c9c2ff', mood = 'happy', onPoke, ...props }: Props) {
  const material = useMemo(() => bodyMaterial(color, sheen), [color, sheen])
  const body = useRef<THREE.Group>(null!)
  const face = useRef<THREE.Group>(null!)
  const eyes = useRef<THREE.Group[]>([])
  const open = useRef<THREE.Object3D[]>([])
  const shut = useRef<THREE.Object3D[]>([])
  const smile = useRef<THREE.Mesh>(null!)
  const oh = useRef<THREE.Mesh>(null!)
  const sprout = useRef<THREE.Group>(null!)
  const blink = useRef(2)
  const lid = useRef(1)

  useFrame((state, dt) => {
    const f = faces[mood]
    const t = state.clock.elapsedTime
    uniforms.uTime.value += dt
    uniforms.uWobble.value = THREE.MathUtils.damp(uniforms.uWobble.value, mood === 'dizzy' ? 1.6 : 0.35, 1.5, dt)
    if (!reducedMotion) {
      body.current.position.y = Math.sin(t * 1.4) * 0.06
      body.current.rotation.z = mood === 'dizzy' ? Math.sin(t * 6) * 0.12 : THREE.MathUtils.damp(body.current.rotation.z, 0, 4, dt)
      sprout.current.rotation.z = Math.sin(t * 2.1) * 0.12
    }
    // Face turns toward the pointer (pointer is in -1..1 viewport space).
    face.current.rotation.y = THREE.MathUtils.damp(face.current.rotation.y, state.pointer.x * 0.45, 6, dt)
    face.current.rotation.x = THREE.MathUtils.damp(face.current.rotation.x, -state.pointer.y * 0.3 - f.look, 6, dt)
    blink.current -= dt
    if (blink.current < 0) {
      blink.current = 2.5 + Math.random() * 3
      lid.current = 0.1
    }
    lid.current = THREE.MathUtils.damp(lid.current, 1, 14, dt)
    eyes.current.forEach((g, i) => {
      g.scale.x = THREE.MathUtils.damp(g.scale.x, Math.max(f.eye, 0.9), 12, dt)
      g.scale.y = THREE.MathUtils.damp(g.scale.y, f.eye * lid.current, 12, dt)
      g.rotation.z = mood === 'dizzy' ? t * (i ? 9 : -9) : 0
      open.current[i].visible = !f.arcs[i]
      shut.current[i].visible = f.arcs[i]
    })
    smile.current.visible = f.mouth !== 'o'
    smile.current.scale.set(f.mouth === 'flat' ? 0.05 : 0.07, f.mouth === 'flat' ? 0.012 : 0.07, 0.07)
    oh.current.visible = f.mouth === 'o'
    blush.opacity = THREE.MathUtils.damp(blush.opacity, f.blush, 3, dt)
  })

  const poke = () => {
    uniforms.uWobble.value = 3
    gsap.fromTo(body.current.scale, { x: 1.18, y: 0.78, z: 1.18 }, { x: 1, y: 1, z: 1, duration: 1.1, ease: 'elastic.out(1, 0.35)' })
    blush.opacity = 1
    onPoke?.()
  }

  return (
    <group {...props}>
      <group
        ref={body}
        onClick={(e) => {
          e.stopPropagation()
          poke()
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        {/* Squashed sphere: flatter base, round top, like a real mochi. */}
        <mesh material={material} scale={[1.25, 1, 1.15]} position={[0, 0.95, 0]}>
          <sphereGeometry args={[1, 96, 64]} />
        </mesh>
        <group ref={sprout} position={[0, 1.88, 0]}>
          <mesh material={leaf} position={[0, 0.1, 0]} scale={[0.035, 0.2, 0.035]}>
            <cylinderGeometry args={[1, 1, 1, 8]} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} material={leaf} position={[0.15 * s, 0.24, 0]} rotation-z={-0.6 * s} scale={[0.18, 0.075, 0.1]}>
              <sphereGeometry args={[1, 20, 12]} />
            </mesh>
          ))}
        </group>
        <group ref={face} position={[0, 1.05, 0]}>
          {[-1, 1].map((s, i) => (
            <group key={s} position={[0.36 * s, 0.12, 1.05]} ref={(g) => void (g && (eyes.current[i] = g))}>
              <group ref={(g) => void (g && (open.current[i] = g))}>
                <mesh material={black} scale={[0.1, 0.14, 0.06]}>
                  <sphereGeometry args={[1, 24, 16]} />
                </mesh>
                <mesh material={white} position={[0.03, 0.05, 0.05]} scale={0.032}>
                  <sphereGeometry args={[1, 12, 8]} />
                </mesh>
              </group>
              {/* Closed happy eye: an upside-down U, like ^ */}
              <mesh ref={(m) => void (m && (shut.current[i] = m))} geometry={arc} material={black} scale={0.085} visible={false} />
            </group>
          ))}
          <mesh ref={smile} geometry={arc} material={black} position={[0, -0.04, 1.13]} rotation-z={Math.PI} scale={0.07} />
          <mesh ref={oh} geometry={ring} material={black} position={[0, -0.08, 1.12]} scale={0.05} visible={false} />
          {[-1, 1].map((s) => (
            <mesh key={s} material={blush} position={[0.62 * s, -0.08, 0.98]} rotation-y={0.55 * s} scale={0.32}>
              <planeGeometry />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  )
}
