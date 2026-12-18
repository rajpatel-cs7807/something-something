import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { reducedMotion } from '../motion'

const uniforms = { uTime: { value: 0 }, uWobble: { value: 0.35 } }

/**
 * Glossy squishy body. The vertex shader adds a slow jelly wobble along the
 * normal; `uWobble` is kicked up on each poke and eases back down.
 */
function bodyMaterial(color: string) {
  const m = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.32,
    clearcoat: 1,
    clearcoatRoughness: 0.18,
    sheen: 1,
    sheenColor: new THREE.Color('#ff9cc6'),
    sheenRoughness: 0.5,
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

const black = new THREE.MeshPhysicalMaterial({ color: '#1b1024', roughness: 0.15, clearcoat: 1 })
const white = new THREE.MeshBasicMaterial({ color: '#ffffff' })

/** Soft radial blush, drawn once to a tiny canvas. */
const blushMap = (() => {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,110,160,0.9)')
  grad.addColorStop(1, 'rgba(255,110,160,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
})()

/** A cute glossy mochi whose face follows the pointer and squishes when poked. */
export function Mochi({ color = '#ffdcea', onPoke, ...props }: { color?: string; onPoke?: () => void } & React.ComponentProps<'group'>) {
  const material = useMemo(() => bodyMaterial(color), [color])
  const body = useRef<THREE.Group>(null!)
  const face = useRef<THREE.Group>(null!)
  const eyes = useRef<THREE.Group>(null!)
  const blush = useMemo(() => new THREE.MeshBasicMaterial({ map: blushMap, transparent: true, depthWrite: false, opacity: 0.35 }), [])
  const blink = useRef(2)

  useFrame((state, dt) => {
    uniforms.uTime.value += dt
    uniforms.uWobble.value = THREE.MathUtils.damp(uniforms.uWobble.value, 0.35, 1.5, dt)
    if (!reducedMotion) body.current.position.y = Math.sin(state.clock.elapsedTime * 1.4) * 0.06
    // Face turns toward the pointer (pointer is in -1..1 viewport space).
    face.current.rotation.y = THREE.MathUtils.damp(face.current.rotation.y, state.pointer.x * 0.45, 6, dt)
    face.current.rotation.x = THREE.MathUtils.damp(face.current.rotation.x, -state.pointer.y * 0.3, 6, dt)
    blink.current -= dt
    if (blink.current < 0) {
      blink.current = 2.5 + Math.random() * 3
      gsap.fromTo(eyes.current.scale, { y: 0.1 }, { y: 1, duration: 0.18, ease: 'power1.out' })
    }
  })

  const poke = () => {
    uniforms.uWobble.value = 3
    gsap.fromTo(body.current.scale, { x: 1.18, y: 0.78, z: 1.18 }, { x: 1, y: 1, z: 1, duration: 1.1, ease: 'elastic.out(1, 0.35)' })
    gsap.fromTo(blush, { opacity: 0.95 }, { opacity: 0.35, duration: 2.5, ease: 'power2.in' })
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
        <group ref={face} position={[0, 1.05, 0]}>
          <group ref={eyes}>
            {[-1, 1].map((s) => (
              <group key={s} position={[0.36 * s, 0.12, 1.05]}>
                <mesh material={black} scale={[0.1, 0.14, 0.06]}>
                  <sphereGeometry args={[1, 24, 16]} />
                </mesh>
                <mesh material={white} position={[0.03, 0.05, 0.05]} scale={0.032}>
                  <sphereGeometry args={[1, 12, 8]} />
                </mesh>
              </group>
            ))}
          </group>
          <mesh material={black} position={[0, -0.04, 1.13]} rotation-z={Math.PI} scale={0.07}>
            <torusGeometry args={[1, 0.28, 8, 20, Math.PI]} />
          </mesh>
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
