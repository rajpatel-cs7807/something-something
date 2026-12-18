import { Suspense, lazy, useRef, useState } from 'react'
import { toys } from '../content'
import { say, useIntro } from '../store'
import { useNear } from '../useNear'

const ToysView = lazy(() => import('../scene').then((m) => ({ default: m.ToysView })))

/** Her name as a pile of jelly blocks in a tray. The physics only runs while it's on screen. */
export function Toys() {
  const root = useRef<HTMLElement>(null)
  const near = useNear(root, '0px')
  const [shake, setShake] = useState(0)
  const thrown = useRef(false)
  useIntro(root, toys.guideLine, 'joy')

  const onThrow = () => {
    if (thrown.current) return
    thrown.current = true
    say(toys.firstThrow, 'shock')
  }

  return (
    <section ref={root} id="toys" className="toys">
      <div className="toys-copy">
        <h2>{toys.heading}</h2>
        <p>{toys.sub}</p>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setShake((n) => n + 1)
            if (shake === 0) say(toys.shaken, 'joy')
          }}
        >
          {toys.shake}
        </button>
      </div>
      <div className="tray" aria-hidden>
        {near && (
          <Suspense fallback={null}>
            <ToysView className="toys-view" active={near} shake={shake} onThrow={onThrow} />
          </Suspense>
        )}
      </div>
    </section>
  )
}
