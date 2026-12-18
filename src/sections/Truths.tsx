import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { truths } from '../content'
import { reducedMotion } from '../motion'

const TINTS = ['#f6f0ff', '#ffe3ef', '#fff1c7', '#dcf6ec', '#efe3ff']

/** Pinned while scrolling: one big line at a time, the backdrop shifting colour with each. */
export function Truths() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (reducedMotion) return
      const lines = gsap.utils.toArray<HTMLElement>('.truth')
      gsap.set(lines.slice(1), { autoAlpha: 0, yPercent: 40 })
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top top', end: `+=${lines.length * 70}%`, pin: true, scrub: 0.6 },
      })
      lines.forEach((line, i) => {
        if (i === 0) return
        tl.to(lines[i - 1], { autoAlpha: 0, yPercent: -40, duration: 1 })
          .to(root.current, { backgroundColor: TINTS[i % TINTS.length], duration: 1 }, '<')
          .to(line, { autoAlpha: 1, yPercent: 0, duration: 1 }, '<0.3')
      })
      tl.to({}, { duration: 0.6 }) // brief hold on the last line
    },
    { scope: root },
  )

  return (
    <section ref={root} className={`truths ${reducedMotion ? 'static' : ''}`} aria-label="The short version">
      <p className="truths-label">The short version</p>
      <div className="truth-stack">
        {truths.map((t) => (
          <p key={t} className="truth">
            {t}
          </p>
        ))}
      </div>
    </section>
  )
}
