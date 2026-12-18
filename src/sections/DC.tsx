import { Suspense, lazy } from 'react'
import { dc } from '../content'

const BadgeView = lazy(() => import('../scene').then((m) => ({ default: m.BadgeView })))

export function DC() {
  return (
    <section className="dc">
      <div className="dc-copy">
        <h2>{dc.heading}</h2>
        <p className="dc-sub">{dc.sub}</p>
        <p className="dc-body">{dc.body}</p>
        <p className="dc-hint">{dc.hint}</p>
      </div>
      <Suspense fallback={<div className="badge-view" />}>
        <BadgeView className="badge-view" />
      </Suspense>
    </section>
  )
}
