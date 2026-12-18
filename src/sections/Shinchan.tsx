import { useRef, useState } from 'react'
import gsap from 'gsap'
import { shinchan, type Clip as ClipData } from '../content'
import { Clip } from '../components/Clip'
import { reducedMotion } from '../motion'
import { findSecret, say, useIntro, type Mood } from '../store'

type Panel = { clip: ClipData; line: string; react: string; mood: Mood }

/**
 * A button she is told not to press. Each press escalates Shinchan; on the
 * third, the button starts running away until it gets tired and can be caught.
 */
export function Shinchan() {
  const root = useRef<HTMLElement>(null)
  const arena = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const [panel, setPanel] = useState<Panel | null>(null)
  const presses = useRef(0)
  const dodges = useRef(-1) // -1: not running away yet
  useIntro(root, shinchan.guideLine, 'shock')

  const show = (p: Panel) => {
    setPanel(p)
    say(p.react, p.mood)
  }

  const dodge = () => {
    const a = arena.current!.getBoundingClientRect()
    const b = btn.current!.getBoundingClientRect()
    const x = (Math.random() - 0.5) * (a.width - b.width) * 0.9
    const y = (Math.random() - 0.5) * (a.height - b.height) * 0.8
    gsap.to(btn.current, { x, y, rotate: (Math.random() - 0.5) * 30, duration: reducedMotion ? 0 : 0.35, ease: 'back.out(2)' })
    dodges.current++
  }
  const running = () => dodges.current >= 0 && dodges.current < 4

  const press = () => {
    if (running()) return dodge()
    if (dodges.current >= 4) {
      dodges.current = -2 // caught; never runs again
      gsap.to(btn.current, { x: 0, y: 0, rotate: 0, duration: 0.5, ease: 'back.out(2)' })
      if (findSecret('button')) return show(shinchan.caught)
    }
    const n = presses.current++
    if (n === 2 && dodges.current === -1) {
      dodges.current = 0
      say(shinchan.runaway, 'smug')
      return dodge()
    }
    show(shinchan.steps[n % shinchan.steps.length])
    if (!reducedMotion) gsap.fromTo(btn.current, { scale: 0.85 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' })
  }

  return (
    <section ref={root} id="shinchan" className="shin">
      <div className="shin-head">
        <h2>{shinchan.heading}</h2>
        <p>{shinchan.sub}</p>
      </div>
      <div className="shin-grid">
        <div className="panel">
          <Clip clip={panel?.clip ?? shinchan.poster} />
          {panel && (
            <p className="panel-say" key={panel.line}>
              {panel.line}
            </p>
          )}
        </div>
        <div ref={arena} className="arena">
          <button
            ref={btn}
            type="button"
            className="big-red"
            onPointerEnter={(e) => e.pointerType === 'mouse' && running() && dodge()}
            onClick={press}
          >
            <span>{panel ? shinchan.pressed : shinchan.button}</span>
          </button>
        </div>
      </div>
    </section>
  )
}
