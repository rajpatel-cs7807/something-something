import { useEffect, useSyncExternalStore, type RefObject } from 'react'

/** How the guide's face looks. Each maps to eyes/mouth/blush in the 3D mochi. */
export type Mood = 'happy' | 'joy' | 'smug' | 'shock' | 'shy' | 'sleepy' | 'dizzy'

export type SecretId = 'poke' | 'name' | 'button' | 'dudu' | 'hold'

type State = {
  line: string | null
  mood: Mood
  /** Bumps on every new line so the bubble re-animates even for a repeated line. */
  seq: number
  /** 'tour': the guide introduces sections. 'free': it only reacts to what she does. */
  tour: 'tour' | 'free'
  secrets: SecretId[]
  /** The secret just found, for the little toast. */
  found: SecretId | null
  /** Whether she has poked the guide yet (hides the hint). */
  poked: boolean
}

let state: State = { line: null, mood: 'happy', seq: 0, tour: 'tour', secrets: [], found: null, poked: false }
const listeners = new Set<() => void>()
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useStore<T>(pick: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => pick(state))
}

let hideTimer = 0
let busyUntil = 0

/**
 * Make the guide talk. Reactions to what she does always play; section
 * intros (`intro: true`) only play in tour mode and never cut off a reaction.
 */
export function say(line: string, mood: Mood = 'happy', { intro = false } = {}) {
  if (intro && (state.tour === 'free' || performance.now() < busyUntil)) return
  const ms = 2400 + line.length * 55
  busyUntil = intro ? 0 : performance.now() + Math.min(ms, 2600)
  clearTimeout(hideTimer)
  set({ line, mood, seq: state.seq + 1 })
  hideTimer = window.setTimeout(() => set({ line: null, mood: state.mood === 'dizzy' ? 'happy' : state.mood }), ms)
}

export const hush = () => {
  clearTimeout(hideTimer)
  set({ line: null })
}

export const notePoke = () => !state.poked && set({ poked: true })
export const setTour = (tour: State['tour']) => set({ tour })

export function findSecret(id: SecretId) {
  if (state.secrets.includes(id)) return false
  set({ secrets: [...state.secrets, id], found: id })
  window.setTimeout(() => state.found === id && set({ found: null }), 3200)
  return true
}

/** Plays a section's intro line the first time it is mostly on screen. */
export function useIntro(ref: RefObject<HTMLElement | null>, line: string, mood: Mood = 'happy') {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        say(line, mood, { intro: true })
        io.disconnect()
      },
      // Fires when the section reaches the middle band of the screen, whatever its height.
      { rootMargin: '-45% 0px -45% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, line, mood])
}
