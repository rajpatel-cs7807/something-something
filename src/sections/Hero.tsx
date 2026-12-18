import { Suspense, lazy, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { pokes, site } from '../content'
import { reducedMotion } from '../motion'

const MochiView = lazy(() => import('../scene').then((m) => ({ default: m.MochiView })))

const Word = ({ text, className }: { text: string; className: string }) => (
  <span className={`hero-word ${className}`} aria-hidden>
    {[...text].map((ch, i) => (
      <span key={i} className="ch">
        {ch}
      </span>
    ))}
  </span>
)

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const [said, setSaid] = useState<string | null>(null)
  const [poked, setPoked] = useState(false)
  const count = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  // The page's one orchestrated entrance: letters rise in, then the byline.
  useGSAP(
    () => {
      if (reducedMotion) return
      gsap
        .timeline({ delay: 0.15 })
        .from('.ch', { yPercent: 110, rotate: 8, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.035 })
        .from('.hero-foot > *', { y: 16, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1 }, '-=0.5')
    },
    { scope: root },
  )

  const onPoke = () => {
    setSaid(pokes[count.current++ % pokes.length])
    setPoked(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setSaid(null), 3800)
  }

  return (
    <header ref={root} className="hero">
      <h1 className="sr-only">{site.title}</h1>
      <Word text="something" className="w1" />
      <div className="mochi-slot">
        <Suspense fallback={null}>
          <MochiView className="mochi-view" onPoke={onPoke} />
        </Suspense>
        <p className={`bubble ${said ? 'on' : ''}`} role="status">
          {said}
        </p>
        <p className={`poke-hint ${poked ? 'gone' : ''}`}>poke it</p>
      </div>
      <Word text="something" className="w2" />
      <div className="hero-foot">
        <p>{site.byline}</p>
        <span className="scroll-cue" aria-hidden />
      </div>
    </header>
  )
}
