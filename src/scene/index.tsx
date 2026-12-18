// Everything WebGL lives here and is lazy-loaded, so the page paints before three.js arrives.
import { Suspense, lazy } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, PerspectiveCamera, View } from '@react-three/drei'
import { Mochi } from './Mochi'
import type { Mood } from '../store'

// Physics (Rapier WASM) is the heaviest dependency; it loads only when a physics section is near.
const Badge = lazy(() => import('./Badge').then((m) => ({ default: m.Badge })))
const Toys = lazy(() => import('./Toys').then((m) => ({ default: m.Toys })))

/** Soft studio lighting with procedural reflections (no HDR download). */
function Studio() {
  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} color="#fffaf2" />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 3]} scale={[8, 2, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={2} position={[-5, 1, 2]} scale={[2, 6, 1]} color="#ffd9a8" />
        <Lightformer form="rect" intensity={2} position={[5, 1, 2]} scale={[2, 6, 1]} color="#bfe9ff" />
        <Lightformer form="circle" intensity={1.5} position={[0, -3, 4]} scale={4} color="#d8c8ff" />
      </Environment>
    </>
  )
}

/** One shared WebGL canvas over the page; each <View> draws into its own DOM box. */
export function Stage() {
  return (
    <Canvas className="stage" eventSource={document.getElementById('root')!} eventPrefix="client" dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
      <View.Port />
    </Canvas>
  )
}

/** Pulls the camera back on narrow (portrait) boxes so the mochi always fits. */
function MochiCamera() {
  const { width, height } = useThree((s) => s.size)
  return <PerspectiveCamera makeDefault position={[0, 1.2, Math.max(5.4, (6.4 * height) / width)]} fov={32} />
}

export function GuideView({ className, mood, onPoke }: { className: string; mood: Mood; onPoke: () => void }) {
  return (
    <View className={className}>
      <MochiCamera />
      <Studio />
      <Mochi mood={mood} onPoke={onPoke} position={[0, -0.25, 0]} />
      <ContactShadows position={[0, -0.25, 0]} opacity={0.3} scale={6} blur={2.6} far={2} resolution={128} color="#4b3a7a" />
    </View>
  )
}

export function ToysView({ className, active, shake, onThrow }: { className: string; active: boolean; shake: number; onThrow: () => void }) {
  return (
    <View className={className}>
      <PerspectiveCamera makeDefault position={[0, 1.4, 10]} fov={30} />
      <Studio />
      <Suspense fallback={null}>
        <Toys active={active} shake={shake} onThrow={onThrow} />
      </Suspense>
    </View>
  )
}

export function BadgeView({ className, active }: { className: string; active: boolean }) {
  return (
    <View className={className}>
      <PerspectiveCamera makeDefault position={[0, 0, 11]} fov={25} />
      <Studio />
      <Suspense fallback={null}>
        <Badge active={active} />
      </Suspense>
    </View>
  )
}
