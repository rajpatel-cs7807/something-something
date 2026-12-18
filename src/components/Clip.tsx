import { useEffect, useRef } from 'react'
import type { Clip as ClipData } from '../content'
import { reducedMotion } from '../motion'

/**
 * A short looping character clip. Uses a small muted MP4 instead of a GIF,
 * only plays while on screen, and stays a still poster under reduced motion.
 */
export function Clip({ clip, className = '' }: { clip: ClipData; className?: string }) {
  const v = useRef<HTMLVideoElement>(null!)

  useEffect(() => {
    const video = v.current
    if (reducedMotion) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) video.play().catch(() => {})
      else video.pause()
    })
    io.observe(video)
    return () => io.disconnect()
  }, [clip.src])

  return (
    <video
      ref={v}
      key={clip.src}
      className={`clip ${className}`}
      src={`${clip.src}.mp4`}
      poster={`${clip.src}.webp`}
      aria-label={clip.alt}
      role="img"
      muted
      loop
      playsInline
      preload="metadata"
    />
  )
}
