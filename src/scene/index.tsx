// Everything WebGL lives here and is lazy-loaded, so the page paints before three.js arrives.
import { Suspense, lazy } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, PerspectiveCamera, View } from '@react-three/drei'
import { Mochi } from './Mochi'

// Physics (Rapier WASM) is the heaviest dependency; it loads only for the badge.
const Badge = lazy(() => import('./Badge').then((m) => ({ default: m.Badge })))

/** Soft studio lighting with procedural reflections (no HDR download). */
function Studio() {
  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} color="#fff4fa" />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 3]} scale={[8, 2, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={2} position={[-5, 1, 2]} scale={[2, 6, 1]} color="#ffc2dd" />
        <Lightformer form="rect" intensity={2} position={[5, 1, 2]} scale={[2, 6, 1]} color="#c6f0e4" />
        <Lightformer form="circle" intensity={1.5} position={[0, -3, 4]} scale={4} color="#d8c8ff" />
      </Environment>
    </>
  )
}

/** One shared WebGL canvas behind the page; each <View> draws into its DOM box. */
export function Stage() {
  return (
    <Canvas className="stage" eventSource={document.getElementById('root')!} eventPrefix="client" dpr={[1, 1.75]} gl={{ alpha: true, antialias: true }}>
      <View.Port />
    </Canvas>
  )
}

/** Pulls the camera back on narrow (portrait) boxes so the mochi always fits. */
function MochiCamera() {
  const { width, height } = useThree((s) => s.size)
  return <PerspectiveCamera makeDefault position={[0, 1.2, Math.max(5.4, (6.4 * height) / width)]} fov={32} />
}

export function MochiView({ className, onPoke, scale = 1 }: { className: string; onPoke?: () => void; scale?: number }) {
  return (
    <View className={className}>
      <MochiCamera />
      <Studio />
      <Mochi onPoke={onPoke} scale={scale} position={[0, -0.25, 0]} />
      <ContactShadows position={[0, -0.25, 0]} opacity={0.35} scale={6} blur={2.6} far={2} resolution={256} color="#6b3d7a" />
    </View>
  )
}

export function BadgeView({ className }: { className: string }) {
  return (
    <View className={className}>
      <PerspectiveCamera makeDefault position={[0, 0, 11]} fov={25} />
      <Studio />
      <Suspense fallback={null}>
        <Badge />
      </Suspense>
    </View>
  )
}
