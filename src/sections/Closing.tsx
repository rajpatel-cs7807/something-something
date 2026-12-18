import { Suspense, lazy } from 'react'
import { closing } from '../content'

const MochiView = lazy(() => import('../scene').then((m) => ({ default: m.MochiView })))

export function Closing() {
  return (
    <footer className="closing">
      <Suspense fallback={<div className="closing-mochi" />}>
        <MochiView className="closing-mochi" scale={0.8} />
      </Suspense>
      <p className="closing-line">{closing.line}</p>
      <p className="closing-note">{closing.note}</p>
      <p className="signature">{closing.signature}</p>
      <button className="again" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        {closing.again}
      </button>
    </footer>
  )
}
