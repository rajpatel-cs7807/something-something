import { Suspense, lazy, useRef } from 'react'
import { dc } from '../content'
import { useIntro } from '../store'
import { useNear } from '../useNear'

const BadgeView = lazy(() => import('../scene').then((m) => ({ default: m.BadgeView })))

export function DC() {
  const root = useRef<HTMLElement>(null)
  const near = useNear(root)
  useIntro(root, dc.guideLine, 'smug')
  return (
    <section ref={root} id="dc" className="dc">
      <div className="dc-copy">
        <h2>{dc.heading}</h2>
        <p className="dc-sub">{dc.sub}</p>
        <p className="dc-body">{dc.body}</p>
        <p className="dc-hint">{dc.hint}</p>
      </div>
      <Suspense fallback={<div className="badge-view" />}>
        <BadgeView className="badge-view" active={near} />
      </Suspense>
    </section>
  )
}
