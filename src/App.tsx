import { Component, Suspense, lazy, type ReactNode } from 'react'
import { Hero } from './sections/Hero'
import { Rules } from './sections/Rules'
import { Toys } from './sections/Toys'
import { DC } from './sections/DC'
import { Bears } from './sections/Bears'
import { Shinchan } from './sections/Shinchan'
import { Picks } from './sections/Picks'
import { Truths } from './sections/Truths'
import { Bye } from './sections/Bye'
import { Guide } from './guide/Guide'
import { Nav } from './guide/Nav'
import ClickSpark from './components/ClickSpark/ClickSpark'
import CurvedLoop from './components/CurvedLoop'
import { marquee } from './content'
import { reducedMotion } from './motion'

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

const Loop = ({ text, dir }: { text: string; dir: 'left' | 'right' }) => (
  <div className="loop" aria-hidden>
    <CurvedLoop marqueeText={text} speed={reducedMotion ? 0 : 1.2} curveAmount={40} fontSize={34} direction={dir} interactive={!reducedMotion} />
  </div>
)

export default function App() {
  return (
    <ClickSpark sparkColor={['#8e9cff', '#ffd66b', '#7fd8b4', '#ff8f7a']} sparkCount={9} sparkRadius={22} disabled={reducedMotion}>
      <Nav />
      <main>
        <Hero />
        <Rules />
        <Toys />
        <Loop text={marquee.a} dir="left" />
        <DC />
        <Bears />
        <Shinchan />
        <Loop text={marquee.b} dir="right" />
        <Picks />
        <Truths />
        <Bye />
      </main>
      <Quiet3D>
        <Guide />
        <Suspense fallback={null}>
          <Stage />
        </Suspense>
      </Quiet3D>
    </ClickSpark>
  )
}
