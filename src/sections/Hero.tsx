import { useEffect, useRef } from 'react'
import { vars } from '../css'
import { profile } from '../data/portfolio'
import { initNetwork } from '../effects/network'

const [first, last] = profile.name.toUpperCase().split(' ')

function Letters({ word, offset = 0 }: { word: string; offset?: number }) {
  return [...word].map((ch, i) => (
    <span key={i} className="ch" style={vars({ i: i + offset })}>
      {ch}
    </span>
  ))
}

export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const started = useRef(false)

  useEffect(() => {
    if (!canvas.current || started.current) return
    started.current = true
    initNetwork(canvas.current)
  }, [])

  return (
    <section className="hero" id="top">
      <canvas ref={canvas} className="hero-canvas" aria-hidden="true" />
      <div className="hero-fade" aria-hidden="true" />

      <div className="wrap hero-inner">
        <p className="hud">
          <span className="live" />
          <span data-scramble>{profile.current}</span>
        </p>

        <h1 className="hero-name" aria-label={profile.name}>
          <span className="line" aria-hidden="true">
            <Letters word={first} />
          </span>
          <span className="line outline" aria-hidden="true">
            <Letters word={last} offset={first.length} />
          </span>
        </h1>

        <div className="hero-foot">
          <p className="hero-tag">{profile.tagline}</p>
          <div className="hero-actions">
            <a className="btn primary" href="#systems" data-magnetic>
              See the systems <span aria-hidden="true">↓</span>
            </a>
            <a className="btn" href={`mailto:${profile.email}`} data-magnetic>
              Get in touch
            </a>
          </div>
        </div>
      </div>

      <dl className="hero-strip wrap">
        <div>
          <dt>role</dt>
          <dd>{profile.role}</dd>
        </div>
        <div>
          <dt>focus</dt>
          <dd>{profile.focus}</dd>
        </div>
        <div>
          <dt>stack</dt>
          <dd>{profile.stack}</dd>
        </div>
        <div>
          <dt>{profile.location}</dt>
          <dd data-clock>— IST</dd>
        </div>
      </dl>
    </section>
  )
}
