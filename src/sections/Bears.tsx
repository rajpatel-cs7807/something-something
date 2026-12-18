import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { bears } from '../content'
import { Clip } from '../components/Clip'
import { reducedMotion } from '../motion'
import { say, useIntro } from '../store'

/**
 * Bubu & Dudu's room: a chunky little TV that tilts toward the pointer. She
 * picks a mood, the bears act it out, and the caption answers her.
 */
export function Bears() {
  const root = useRef<HTMLElement>(null)
  const tv = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const picks = useRef(0)
  const mood = bears.moods[i]
  useIntro(root, bears.guideLine, 'joy')

  useGSAP(
    () => {
      if (reducedMotion) return
      const rx = gsap.quickTo(tv.current, 'rotationX', { duration: 0.6, ease: 'power3' })
      const ry = gsap.quickTo(tv.current, 'rotationY', { duration: 0.6, ease: 'power3' })
      const move = (e: PointerEvent) => {
        const b = root.current!.getBoundingClientRect()
        ry(((e.clientX - b.left) / b.width - 0.5) * 16)
        rx(-((e.clientY - b.top) / b.height - 0.5) * 12)
      }
      root.current!.addEventListener('pointermove', move)
      return () => root.current?.removeEventListener('pointermove', move)
    },
    { scope: root },
  )

  const choose = (n: number) => {
    setI(n)
    picks.current++
    if (picks.current % 3 === 0) say(bears.guideReact[(picks.current / 3 - 1) % bears.guideReact.length], 'joy')
    if (!reducedMotion) gsap.fromTo(tv.current, { scale: 0.94 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.45)' })
  }

  return (
    <section ref={root} id="bears" className="bears">
      <div className="bears-head">
        <h2>{bears.heading}</h2>
        <p>{bears.sub}</p>
      </div>
      <div className="bears-stage">
        <div className="tv-wrap">
          <div ref={tv} className="tv">
            <div className="tv-screen">
              <Clip clip={mood.clip} />
            </div>
            <div className="tv-knobs" aria-hidden>
              <span />
              <span />
            </div>
          </div>
          <p className="tv-caption" aria-live="polite" key={i}>
            {mood.line}
          </p>
        </div>
        <div className="moods" role="group" aria-label="Pick a mood">
          {bears.moods.map((m, n) => (
            <button key={m.label} type="button" className={`mood ${n === i ? 'on' : ''}`} aria-pressed={n === i} onClick={() => choose(n)}>
              {m.label}
            </button>
          ))}
        </div>
      </div>
      <div className="peek-bubu" aria-hidden>
        <Clip clip={bears.peek} />
      </div>
    </section>
  )
}
