import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { guide, rules } from '../content'
import { reducedMotion } from '../motion'
import { say, setTour, useIntro, useStore } from '../store'
import Magnet from '../components/Magnet/Magnet'

/** House rules: big type, a scribbled circle per rule, and the tour/free-roam choice. */
export function Rules() {
  const root = useRef<HTMLElement>(null)
  const tour = useStore((s) => s.tour)
  useIntro(root, rules.guideLine, 'smug')

  useGSAP(
    () => {
      if (reducedMotion) return
      gsap.from('.rule', {
        scrollTrigger: { trigger: '.rule-list', start: 'top 75%' },
        x: -60,
        opacity: 0,
        duration: 0.9,
        ease: 'expo.out',
        stagger: 0.12,
      })
    },
    { scope: root },
  )

  const pick = (mode: 'tour' | 'free') => {
    setTour(mode)
    say(mode === 'tour' ? guide.tourOn : guide.tourOff, mode === 'tour' ? 'joy' : 'smug')
  }

  return (
    <section ref={root} id="rules" className="rules">
      <div className="rules-head">
        <h2>{rules.heading}</h2>
        <p>{rules.intro}</p>
      </div>
      <ol className="rule-list">
        {rules.list.map((r, i) => (
          <li key={i} className="rule">
            <span className="rule-n" aria-hidden>
              {i + 1}
            </span>
            <span className="rule-text">
              {r.text}
              <svg className="scribble" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden>
                <path d="M4 12 C 40 4, 70 18, 110 10 S 180 4, 220 12 S 280 16, 296 8" />
              </svg>
            </span>
            <span className="rule-note">{r.note}</span>
          </li>
        ))}
      </ol>
      <div className="choose">
        <p>{rules.choose}</p>
        <div className="choose-row">
          <Magnet padding={40} magnetStrength={4}>
            <button type="button" className={`btn ${tour === 'tour' ? 'on' : ''}`} aria-pressed={tour === 'tour'} onClick={() => pick('tour')}>
              {rules.tour}
            </button>
          </Magnet>
          <Magnet padding={40} magnetStrength={4}>
            <button type="button" className={`btn ghost ${tour === 'free' ? 'on' : ''}`} aria-pressed={tour === 'free'} onClick={() => pick('free')}>
              {rules.free}
            </button>
          </Magnet>
        </div>
      </div>
    </section>
  )
}
