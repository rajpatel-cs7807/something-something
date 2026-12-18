import { useRef, useState } from 'react'
import gsap from 'gsap'
import { truths } from '../content'
import { Clip } from '../components/Clip'
import { reducedMotion } from '../motion'
import { findSecret, say, useIntro } from '../store'

const TILTS = [-4, 3, -2, 5, -5, 2, -3]

/** A stack of paper notes. Fling the top one away and it slides to the back. */
export function Truths() {
  const root = useRef<HTMLElement>(null)
  const top = useRef<HTMLLIElement>(null)
  const [order, setOrder] = useState(() => truths.lines.map((_, i) => i))
  const drag = useRef<{ x: number; y: number } | null>(null)
  const [dudu, setDudu] = useState(false)
  useIntro(root, truths.guideLine, 'shy')

  const next = (dir = 1) => {
    const el = top.current
    const done = () => {
      setOrder((o) => [...o.slice(1), o[0]])
      gsap.set(el, { clearProps: 'transform,opacity' })
    }
    if (reducedMotion || !el) return done()
    gsap.to(el, { x: dir * innerWidth * 0.6, rotate: dir * 24, opacity: 0, duration: 0.45, ease: 'power2.in', onComplete: done })
  }

  const down = (e: React.PointerEvent<HTMLLIElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY }
  }
  const move = (e: React.PointerEvent<HTMLLIElement>) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    gsap.set(e.currentTarget, { x: dx, y: (e.clientY - drag.current.y) * 0.3, rotate: dx / 14 })
  }
  const up = (e: React.PointerEvent<HTMLLIElement>) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    drag.current = null
    if (Math.abs(dx) > 90) next(Math.sign(dx))
    else gsap.to(e.currentTarget, { x: 0, y: 0, rotate: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)' })
  }

  const findDudu = () => {
    setDudu(true)
    if (findSecret('dudu')) say(truths.duduLine, 'joy')
  }

  return (
    <section ref={root} id="truths" className="truths">
      <div className="truths-head">
        <h2>{truths.heading}</h2>
        <p>{truths.sub}</p>
      </div>
      <ol className="notes" aria-live="polite">
        {order.slice(0, 4).map((n, depth) => (
          <li
            key={n}
            ref={depth === 0 ? top : undefined}
            className={`note tone-${n % 4}`}
            style={{ '--d': depth, '--tilt': `${TILTS[n % TILTS.length]}deg` } as React.CSSProperties}
            aria-hidden={depth > 0}
            onPointerDown={depth === 0 ? down : undefined}
            onPointerMove={depth === 0 ? move : undefined}
            onPointerUp={depth === 0 ? up : undefined}
            onPointerCancel={depth === 0 ? up : undefined}
          >
            <p>{truths.lines[n]}</p>
          </li>
        ))}
      </ol>
      <button type="button" className="btn light" onClick={() => next(1)}>
        {truths.next}
      </button>
      <button type="button" className={`peek-dudu ${dudu ? 'out' : ''}`} onClick={findDudu} aria-label={dudu ? truths.dudu.alt : 'Something is peeking here'}>
        <Clip clip={truths.dudu} />
      </button>
    </section>
  )
}
