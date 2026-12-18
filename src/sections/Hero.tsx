import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { arrival, guide, hero, secretsUi, site } from '../content'
import { reducedMotion } from '../motion'
import { findSecret, say, useStore } from '../store'

const Word = ({ text, className }: { text: string; className: string }) => (
  <span className={`hero-word ${className}`} aria-hidden>
    {[...text].map((ch, i) => (
      <span key={i} className="ch">
        {ch}
      </span>
    ))}
  </span>
)

/**
 * Arrival curtain, then the hero. The curtain waits for the fonts (so the big
 * type never swaps) but never longer than a moment, then lifts away.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null)
  const [arrived, setArrived] = useState(false)
  const holding = useRef<ReturnType<typeof setTimeout>>(undefined)
  const poked = useStore((s) => s.poked)

  useEffect(() => {
    const wait = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))])
    const min = new Promise((r) => setTimeout(r, reducedMotion ? 0 : 900))
    Promise.all([wait, min]).then(() => setArrived(true))
  }, [])

  useGSAP(
    () => {
      if (!arrived) return
      const tl = gsap.timeline({
        onComplete: () => {
          say(guide.welcome[0], 'joy')
          setTimeout(() => say(guide.welcome[1], 'happy', { intro: true }), 3600)
        },
      })
      if (reducedMotion) {
        gsap.set('.curtain', { autoAlpha: 0 })
        return
      }
      tl.to('.curtain-line', { y: -20, opacity: 0, duration: 0.35, ease: 'power2.in' })
        .to('.curtain', { yPercent: -100, duration: 0.9, ease: 'expo.inOut' })
        .set('.curtain', { autoAlpha: 0 })
        .from('.ch', { yPercent: 115, rotate: 8, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.035 }, '-=0.45')
        .from('.hero-foot > *, .hero-hint', { y: 16, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1 }, '-=0.6')
    },
    { scope: root, dependencies: [arrived] },
  )

  // Holding the title is a secret: the letters do a wave when she lets go.
  const startHold = () => {
    holding.current = setTimeout(() => {
      if (findSecret('hold')) say(secretsUi.holdLine, 'joy')
      if (!reducedMotion) gsap.fromTo(root.current!.querySelectorAll('.ch'), { y: 0 }, { y: -40, duration: 0.3, yoyo: true, repeat: 1, ease: 'power2.out', stagger: 0.03 })
    }, 1400)
  }
  const stopHold = () => clearTimeout(holding.current)

  return (
    <section ref={root} id="hello" className="hero">
      <div className="curtain" aria-hidden>
        <p className="curtain-line">
          <span className="curtain-dot" />
          {arrival.line}
        </p>
      </div>
      <h1 className="hero-title" onPointerDown={startHold} onPointerUp={stopHold} onPointerLeave={stopHold}>
        <span className="sr-only">{site.title}</span>
        <Word text="something" className="w1" />
        {/* The guide sits here at the top of the page, then flies to the corner. */}
        <span id="guide-home" className="guide-home" aria-hidden />
        <Word text="something" className="w2" />
      </h1>
      <p className={`hero-hint ${poked ? 'gone' : ''}`}>{hero.hint}</p>
      <div className="hero-foot">
        <p>{site.byline}</p>
        <p className="scroll-cue">{hero.scroll}</p>
      </div>
    </section>
  )
}
