import { useRef, useState } from 'react'
import gsap from 'gsap'
import { meter } from '../content'
import { say } from '../store'

const CX = 200
const CY = 210
const R = 165
const REST = 72 // degrees; the needle's honest opinion (far right = Someone)

const polar = (deg: number, r = R) => {
  const a = ((deg - 90) * Math.PI) / 180
  return [CX + Math.cos(a) * r, CY + Math.sin(a) * r]
}
const ARC = `M ${polar(-90).join(' ')} A ${R} ${R} 0 0 1 ${polar(90).join(' ')}`

/** A dial that always springs back to Someone, however hard you drag it. */
export function Meter() {
  const needle = useRef<SVGGElement>(null)
  const angle = useRef({ v: REST })
  const dragging = useRef(false)
  const [attempts, setAttempts] = useState(0)

  const draw = () => needle.current?.setAttribute('transform', `rotate(${angle.current.v} ${CX} ${CY})`)
  const springBack = (tested: boolean) => {
    gsap.to(angle.current, { v: REST, duration: 1.4, ease: 'elastic.out(1.1, 0.35)', onUpdate: draw })
    if (!tested) return
    setAttempts(attempts + 1)
    say(meter.verdicts[attempts % meter.verdicts.length], attempts % 2 ? 'smug' : 'joy')
  }
  const fromPointer = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width) * 400 - CX
    const y = ((e.clientY - box.top) / box.height) * 240 - CY
    gsap.killTweensOf(angle.current)
    angle.current.v = Math.max(-90, Math.min(90, (Math.atan2(x, -y) * 180) / Math.PI))
    draw()
  }

  return (
    <div className="meter">
      <h3>{meter.heading}</h3>
      <p className="meter-sub">{meter.sub}</p>
      <svg
        className="dial"
        viewBox="0 0 400 240"
        role="slider"
        tabIndex={0}
        aria-label={meter.heading}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={98}
        aria-valuetext={meter.right}
        onPointerDown={(e) => {
          dragging.current = true
          e.currentTarget.setPointerCapture(e.pointerId)
          fromPointer(e)
        }}
        onPointerMove={(e) => dragging.current && fromPointer(e)}
        onPointerUp={() => {
          dragging.current = false
          springBack(angle.current.v < REST - 25)
        }}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowDown') return
          e.preventDefault()
          gsap.to(angle.current, { v: -60, duration: 0.35, ease: 'power2.out', onUpdate: draw, onComplete: () => springBack(true) })
        }}
      >
        <defs>
          <linearGradient id="track" x1="0" x2="1">
            <stop offset="0" stopColor="#c8a6ff" />
            <stop offset="0.6" stopColor="#ffd66b" />
            <stop offset="1" stopColor="#ff8f7a" />
          </linearGradient>
        </defs>
        <path d={ARC} fill="none" stroke="url(#track)" strokeWidth="26" strokeLinecap="round" />
        {Array.from({ length: 13 }, (_, i) => {
          const d = -90 + i * 15
          const [x1, y1] = polar(d, R - 28)
          const [x2, y2] = polar(d, R - (i % 3 ? 36 : 44))
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
        })}
        <text x={polar(-90)[0]} y={CY + 30} textAnchor="middle" className="dial-label">
          {meter.left}
        </text>
        <text x={polar(90)[0]} y={CY + 30} textAnchor="middle" className="dial-label">
          {meter.right}
        </text>
        <g ref={needle} transform={`rotate(${REST} ${CX} ${CY})`}>
          <path d={`M ${CX - 7} ${CY} L ${CX} ${CY - R + 46} L ${CX + 7} ${CY} Z`} fill="#2a1d3a" />
          <circle cx={CX} cy={CY} r="13" fill="#2a1d3a" />
          <circle cx={CX} cy={CY} r="5" fill="#ffd66b" />
        </g>
      </svg>
      <p className="verdict" role="status" key={attempts}>
        {attempts ? meter.verdicts[(attempts - 1) % meter.verdicts.length] : ' '}
      </p>
      {attempts > 1 && <p className="attempts">{meter.attempts} {attempts}</p>}
    </div>
  )
}
