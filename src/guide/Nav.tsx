import { useEffect, useRef, useState } from 'react'
import { guide, secrets, secretsUi, sections, site } from '../content'
import { say, setTour, useStore, type SecretId } from '../store'
import { reducedMotion } from '../motion'

const ids = Object.keys(secrets) as SecretId[]
const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })

/** Top bar: wordmark, the map of sections, tour/free-roam switch and found secrets. */
export function Nav() {
  const tour = useStore((s) => s.tour)
  const found = useStore((s) => s.secrets)
  const toast = useStore((s) => s.found)
  const [open, setOpen] = useState<'map' | 'secrets' | null>(null)
  const [here, setHere] = useState('hello')
  const bar = useRef<HTMLElement>(null!)

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setHere(e.target.id)),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    sections.forEach((s) => {
      const el = document.getElementById(s.id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !bar.current.contains(e.target as Node)) setOpen(null)
    }
    addEventListener('pointerdown', close)
    addEventListener('keydown', close)
    return () => {
      removeEventListener('pointerdown', close)
      removeEventListener('keydown', close)
    }
  }, [open])

  const toggleTour = () => {
    const next = tour === 'tour' ? 'free' : 'tour'
    setTour(next)
    say(next === 'tour' ? guide.tourOn : guide.tourOff, next === 'tour' ? 'joy' : 'smug')
  }

  return (
    <header ref={bar} className="nav">
      <button type="button" className="nav-mark" onClick={() => go('hello')}>
        {site.title}
      </button>
      <nav className="nav-right" aria-label="Site">
        <button type="button" className="nav-pill" aria-expanded={open === 'secrets'} onClick={() => setOpen(open === 'secrets' ? null : 'secrets')}>
          <span className="spark" aria-hidden>
            ✦
          </span>
          {found.length}/{ids.length}
          <span className="sr-only"> {secretsUi.label}</span>
        </button>
        <button type="button" className="nav-pill switch" role="switch" aria-checked={tour === 'tour'} onClick={toggleTour}>
          <span className="knob" aria-hidden />
          {tour === 'tour' ? 'Tour' : 'Free roam'}
        </button>
        <button type="button" className="nav-pill" aria-expanded={open === 'map'} onClick={() => setOpen(open === 'map' ? null : 'map')}>
          Map
        </button>
        {open === 'map' && (
          <ol className="pop map">
            {sections.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  aria-current={here === s.id ? 'true' : undefined}
                  onClick={() => {
                    go(s.id)
                    setOpen(null)
                  }}
                >
                  {s.label}
                </button>
              </li>
            ))}
          </ol>
        )}
        {open === 'secrets' && (
          <ul className="pop secrets">
            {ids.map((id) => (
              <li key={id} className={found.includes(id) ? 'got' : ''}>
                <strong>{found.includes(id) ? secrets[id].title : '???'}</strong>
                <span>{secrets[id].hint}</span>
              </li>
            ))}
          </ul>
        )}
      </nav>
      {toast && (
        <p className="toast" role="status">
          <span aria-hidden>✦</span> {secretsUi.found}: {secrets[toast].title}
        </p>
      )}
    </header>
  )
}
