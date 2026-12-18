import { Suspense, lazy, useEffect, useRef } from 'react'
import { bye, guide, secretsUi } from '../content'
import { findSecret, hush, notePoke, say, useStore, type Mood } from '../store'
import { reducedMotion } from '../motion'

const GuideView = lazy(() => import('../scene').then((m) => ({ default: m.GuideView })))

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (t: number) => t * t * (3 - 2 * t)
type Box = { x: number; y: number; w: number; h: number }
const lerp = (a: Box, b: Box, t: number): Box => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t })
const boxOf = (id: string): Box | null => {
  const r = document.getElementById(id)?.getBoundingClientRect()
  return r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null
}
function dock(): Box {
  const s = innerWidth < 640 ? 92 : 128
  return { x: innerWidth - s - (innerWidth < 640 ? 6 : 20), y: innerHeight - s - (innerWidth < 640 ? 4 : 14), w: s, h: s }
}

const pokeMoods: Mood[] = ['joy', 'shy', 'smug', 'joy', 'shock', 'shy']

/**
 * Sisis, mochi edition. One fixed element that sits in the hero's slot at the
 * top, shrinks into the corner as she scrolls, and grows into the ending's
 * slot at the bottom. Its speech bubble rides along with it.
 */
export function Guide() {
  const el = useRef<HTMLDivElement>(null!)
  const pokes = useRef(0)
  const { line, mood, seq } = useStore((s) => s)
  const lastAction = useRef(0)

  useEffect(() => {
    let raf = 0
    const place = () => {
      raf = 0
      const d = dock()
      const home = boxOf('guide-home')
      const end = boxOf('guide-end')
      let b = d
      if (end && end.y < innerHeight) {
        const q = clamp((innerHeight * 0.95 - end.y) / (innerHeight * 0.55))
        b = lerp(d, end, reducedMotion ? Math.round(q) : smooth(q))
      } else if (home) {
        const p = clamp(scrollY / (innerHeight * 0.6))
        b = lerp(home, d, reducedMotion ? Math.round(p) : smooth(p))
      }
      const s = el.current.style
      s.transform = `translate3d(${b.x}px, ${b.y}px, 0)`
      s.width = `${b.w}px`
      s.height = `${b.h}px`
      el.current.classList.toggle('is-big', b.w > 220)
    }
    const queue = () => (raf ||= requestAnimationFrame(place))
    place()
    addEventListener('scroll', queue, { passive: true })
    addEventListener('resize', queue)
    // Layout shifts (fonts, lazy content) move the slots without a scroll event.
    const ro = new ResizeObserver(queue)
    ro.observe(document.body)
    return () => {
      removeEventListener('scroll', queue)
      removeEventListener('resize', queue)
      ro.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])

  // Typing her name anywhere is a secret; any input also resets the idle nudge.
  useEffect(() => {
    let typed = ''
    lastAction.current = performance.now()
    const key = (e: KeyboardEvent) => {
      lastAction.current = performance.now()
      if (e.key.length !== 1) return
      typed = (typed + e.key.toLowerCase()).slice(-7)
      if (typed === 'someone' && findSecret('name')) say(secretsUi.nameLine, 'joy')
    }
    const act = () => (lastAction.current = performance.now())
    const idle = setInterval(() => {
      if (performance.now() - lastAction.current > 40000 && scrollY < innerHeight * 2) {
        say(guide.idle, 'sleepy', { intro: true })
        lastAction.current = performance.now()
      }
    }, 5000)
    addEventListener('keydown', key)
    addEventListener('pointerdown', act)
    addEventListener('scroll', act, { passive: true })
    return () => {
      removeEventListener('keydown', key)
      removeEventListener('pointerdown', act)
      removeEventListener('scroll', act)
      clearInterval(idle)
    }
  }, [])

  const poke = () => {
    const n = ++pokes.current
    notePoke()
    const end = document.getElementById('guide-end')?.getBoundingClientRect()
    if (end && end.top < innerHeight * 0.6) return say(bye.goodbye, 'joy')
    if (n === 7 && findSecret('poke')) return say(guide.dizzy, 'dizzy')
    say(guide.pokes[(n - 1) % guide.pokes.length], pokeMoods[(n - 1) % pokeMoods.length])
  }

  return (
    <div ref={el} className="guide">
      <Suspense fallback={<div className="guide-view guide-fallback" />}>
        <GuideView className="guide-view" mood={mood} onPoke={poke} />
      </Suspense>
      <button type="button" className="sr-only" onClick={poke}>
        Poke {guide.name}
      </button>
      <div className="bubble-anchor" aria-live="polite">
        {line && (
          <p key={seq} className="bubble">
            <span>{line}</span>
            <button type="button" className="bubble-x" aria-label={guide.bubbleClose} onClick={hush}>
              ×
            </button>
          </p>
        )}
      </div>
    </div>
  )
}
