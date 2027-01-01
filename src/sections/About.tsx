import { Terminal } from '@wterm/react'
import { Heading } from '../components/Heading'
import { vars } from '../css'
import { metrics, profile } from '../data/portfolio'
import { useTerminalShell } from '../hooks/useTerminalShell'

export function About() {
  const { onReady, onData } = useTerminalShell()

  return (
    <section className="section about" id="about">
      <div className="wrap about-grid">
        <div>
          <Heading number="00" label="about">
            Backend systems,
            <br />
            <em>in production.</em>
          </Heading>
        </div>
        <div className="about-copy">
          {profile.summary.map((text, i) => (
            <p key={text} data-reveal style={vars({ d: i })}>
              {text}
            </p>
          ))}
        </div>
      </div>

      <div className="wrap">
        <div className="shell" data-reveal>
          <div className="shell-bar" aria-hidden="true">
            <i />
            <i />
            <i />
            <span>aayush — zsh · type help</span>
          </div>
          <div className="shell-screen">
            <Terminal
              autoResize
              cursorBlink
              aria-label="Interactive terminal. Type help and press enter."
              onData={onData}
              onReady={onReady}
            />
          </div>
        </div>

        <div className="metrics">
          {metrics.map((m, i) => (
            <div key={m.label} className="metric" data-reveal style={vars({ d: i % 3 })}>
              <p className="metric-value">
                <span data-count={m.to} data-decimals={m.decimals ?? 0}>
                  {m.to.toFixed(m.decimals ?? 0)}
                </span>
                <small>{m.suffix}</small>
              </p>
              <p className="metric-label">{m.label}</p>
              <p className="metric-detail">{m.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
