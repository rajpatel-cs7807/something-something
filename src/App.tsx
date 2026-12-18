import { Component, Suspense, lazy, type ReactNode } from 'react'
import { Hero } from './sections/Hero'
import { DC } from './sections/DC'
import { Meter } from './sections/Meter'
import { Truths } from './sections/Truths'
import { Closing } from './sections/Closing'

const Stage = lazy(() => import('./scene').then((m) => ({ default: m.Stage })))

/** If WebGL fails, the page still works; the 3D pieces just stay empty. */
class Quiet3D extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function App() {
  return (
    <>
      <main>
        <Hero />
        <DC />
        <Meter />
        <Truths />
        <Closing />
      </main>
      <Quiet3D>
        <Suspense fallback={null}>
          <Stage />
        </Suspense>
      </Quiet3D>
    </>
  )
}
