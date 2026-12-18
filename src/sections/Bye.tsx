import { useRef } from 'react'
import { bye, secrets, site } from '../content'
import { Clip } from '../components/Clip'
import Magnet from '../components/Magnet/Magnet'
import { useIntro, useStore } from '../store'
import { reducedMotion } from '../motion'

/** The ending: the guide grows back to full size here and says goodbye when poked. */
export function Bye() {
  const root = useRef<HTMLElement>(null)
  const found = useStore((s) => s.secrets.length)
  useIntro(root, bye.guideLine, 'shy')

  return (
    <section ref={root} id="bye" className="bye">
      <div id="guide-end" className="guide-end" aria-hidden />
      <div className="bye-copy">
        <h2>{bye.heading}</h2>
        <p className="bye-line">{bye.line}</p>
        <p className="bye-note">{bye.note}</p>
        <p className="bye-secrets">{bye.secrets(found, Object.keys(secrets).length)}</p>
        <Magnet padding={50} magnetStrength={4}>
          <button type="button" className="btn" onClick={() => scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })}>
            {bye.again}
          </button>
        </Magnet>
      </div>
      <figure className="bye-hug">
        <Clip clip={bye.hug} />
      </figure>
      <footer className="bye-foot">
        <span>{bye.signature}</span>
        <span>{site.byline}</span>
      </footer>
    </section>
  )
}
