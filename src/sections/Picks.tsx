import { useEffect, useRef, useState } from 'react'
import { picks } from '../content'
import { say, useIntro } from '../store'
import { Meter } from './Meter'

/** Quick this-or-that pairs; every answer gets a reaction, then the smartness dial. */
export function Picks() {
  const root = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)
  const [chosen, setChosen] = useState<'a' | 'b' | null>(null)
  const done = step >= picks.pairs.length
  const pair = picks.pairs[Math.min(step, picks.pairs.length - 1)]
  useIntro(root, picks.guideLine, 'smug')

  useEffect(() => {
    if (!chosen) return
    const t = setTimeout(() => {
      setChosen(null)
      setStep((s) => s + 1)
    }, 1500)
    return () => clearTimeout(t)
  }, [chosen])

  const choose = (side: 'a' | 'b') => {
    if (chosen) return
    setChosen(side)
    say(side === 'a' ? pair.ra : pair.rb, side === 'a' ? 'joy' : 'smug')
  }

  return (
    <section ref={root} id="picks" className="picks">
      <div className="picks-play">
        <h2>{picks.heading}</h2>
        <p className="picks-sub">{picks.sub}</p>
        {!done ? (
          <div className="pair" key={step}>
            <p className="pair-count" aria-hidden>
              {step + 1} / {picks.pairs.length}
            </p>
            <div className="pair-row">
              {(['a', 'b'] as const).map((side) => (
                <button
                  key={side}
                  type="button"
                  className={`pick ${side} ${chosen === side ? 'chosen' : chosen ? 'lost' : ''}`}
                  onClick={() => choose(side)}
                  disabled={!!chosen}
                >
                  {pair[side]}
                </button>
              ))}
              <span className="or" aria-hidden>
                or
              </span>
            </div>
          </div>
        ) : (
          <div className="diagnosis" role="status">
            <p className="diag-title">{picks.result.title}</p>
            <p className="diag-line">{picks.result.line}</p>
            <button type="button" className="btn ghost" onClick={() => setStep(0)}>
              {picks.result.again}
            </button>
          </div>
        )}
      </div>
      <Meter />
    </section>
  )
}
