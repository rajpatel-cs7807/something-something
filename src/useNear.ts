import { useEffect, useState, type RefObject } from 'react'

/** True while the element is on screen or close to it. Used to pause physics and clips. */
export function useNear(ref: RefObject<HTMLElement | null>, margin = '200px') {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin])
  return near
}
