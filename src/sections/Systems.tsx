import { useEffect, useRef } from 'react'
import { vars } from '../css'
import { initSystems } from '../effects/systems'

const tiles = Array.from({ length: 30 }, (_, i) => i)
const jobs = Array.from({ length: 60 }, (_, i) => i)

// The markup is static: effects/systems.ts drives the four simulations directly.
export function Systems() {
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    initSystems()
  }, [])

  return (
    <section className="section" id="systems">
      <div className="wrap">
        <p className="eyebrow" data-reveal><span>01</span> systems</p>
        <h2 className="title" data-reveal>Things I built,<br /><em>running right here.</em></h2>
        <p className="lede" data-reveal>
          Four pieces of production infrastructure from WinZO, rebuilt as live simulations. They play on their own —
          or take the controls and try to break them.
        </p>

        <div className="sims">
          <article className="sim" data-sim="breaker" data-reveal data-spot>
            <header>
              <h3>Circuit breaker</h3>
              <span className="badge" data-state>closed</span>
            </header>
            <p>
              A library that stops a failing downstream API from taking its callers down with it. After three
              failures it trips open and fails fast, then probes for recovery.
            </p>
            <div className="stage">
              <svg className="wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <line x1="10" y1="50" x2="48" y2="50" />
                <line className="guarded" x1="48" y1="50" x2="88" y2="50" />
              </svg>
              <div className="node" style={vars({ x: 10, y: 50 })}>client</div>
              <div className="node key" data-node="breaker" style={vars({ x: 48, y: 50 })}>breaker</div>
              <div className="node" data-node="service" style={vars({ x: 88, y: 50 })}>api</div>
            </div>
            <footer>
              <button type="button" className="ctl danger">Kill the downstream service</button>
              <dl className="readout">
                <div><dt>ok</dt><dd data-ok>0</dd></div>
                <div><dt>timed out</dt><dd className="bad" data-fail>0</dd></div>
                <div><dt>failed fast</dt><dd className="warn" data-fast>0</dd></div>
              </dl>
            </footer>
            <p className="outcome"><strong>−70%</strong> cascading failures · uptime <strong>98.5% → 99.8%</strong></p>
          </article>

          <article className="sim" data-sim="cache" data-reveal data-spot style={vars({ d: 1 })}>
            <header>
              <h3>Distributed config cache</h3>
              <span className="badge" data-version>v41</span>
            </header>
            <p>
              Configuration lives in S3, changes are announced over Kafka, and every service updates the exact key
              that changed in its local cache. Nothing restarts.
            </p>
            <div className="stage">
              <svg className="wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <line x1="9" y1="50" x2="30" y2="22" />
                <line x1="9" y1="50" x2="30" y2="78" />
                <line x1="30" y1="78" x2="52" y2="50" />
              </svg>
              <div className="node" style={vars({ x: 9, y: 50 })}>change</div>
              <div className="node" data-node="s3" style={vars({ x: 30, y: 22 })}>S3</div>
              <div className="node key" data-node="kafka" style={vars({ x: 30, y: 78 })}>Kafka</div>
              <div className="tiles" aria-hidden="true">{tiles.map((i) => <i key={i} className="tile" />)}</div>
            </div>
            <footer>
              <button type="button" className="ctl">Push a config change</button>
              <dl className="readout">
                <div><dt>in sync</dt><dd data-sync>30/30</dd></div>
                <div><dt>restarts</dt><dd>0</dd></div>
              </dl>
            </footer>
            <p className="outcome"><strong>30+</strong> microservices consistent · <strong>zero-downtime</strong> changes</p>
          </article>

          <article className="sim" data-sim="redis" data-reveal data-spot>
            <header>
              <h3>Multi-cluster Redis resolver</h3>
              <span className="badge" data-active>cluster-a</span>
            </header>
            <p>
              Services ask a client resolver for a connection instead of hardcoding a host, so traffic can move to
              another cluster at runtime without dropping a request.
            </p>
            <div className="stage">
              <svg className="wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <line x1="10" y1="18" x2="47" y2="50" />
                <line x1="10" y1="50" x2="47" y2="50" />
                <line x1="10" y1="82" x2="47" y2="50" />
                <line className="to-a" x1="47" y1="50" x2="88" y2="24" />
                <line className="to-b" x1="47" y1="50" x2="88" y2="76" />
              </svg>
              <div className="node small" style={vars({ x: 10, y: 18 })}>svc</div>
              <div className="node small" style={vars({ x: 10, y: 50 })}>svc</div>
              <div className="node small" style={vars({ x: 10, y: 82 })}>svc</div>
              <div className="node key" data-node="resolver" style={vars({ x: 47, y: 50 })}>resolver</div>
              <div className="node" data-node="cluster-a" style={vars({ x: 88, y: 24 })}>redis a</div>
              <div className="node" data-node="cluster-b" style={vars({ x: 88, y: 76 })}>redis b</div>
            </div>
            <footer>
              <button type="button" className="ctl">Switch to cluster-b</button>
              <dl className="readout">
                <div><dt>served</dt><dd data-served>0</dd></div>
                <div><dt>dropped</dt><dd>0</dd></div>
              </dl>
            </footer>
            <p className="outcome">Services <strong>decoupled</strong> from hosts · <strong>zero-downtime</strong> cluster switches</p>
          </article>

          <article className="sim" data-sim="scheduler" data-reveal data-spot style={vars({ d: 1 })}>
            <header>
              <h3>Runtime-configurable scheduler</h3>
              <span className="badge mono" data-cron>*/4 * * * * *</span>
            </header>
            <p>
              Cron schedules that change while the system is running, with a live view of every job. Pick a new
              cadence and watch it apply instantly — no deploy.
            </p>
            <div className="stage jobs" aria-hidden="true">{jobs.map((i) => <i key={i} className="job" />)}</div>
            <footer>
              <div className="chips" role="group" aria-label="Job cadence">
                <button type="button" className="ctl on" data-every="4000">every 4s</button>
                <button type="button" className="ctl" data-every="2000">every 2s</button>
                <button type="button" className="ctl" data-every="1000">every 1s</button>
              </div>
              <dl className="readout">
                <div><dt>runs</dt><dd data-fired>0</dd></div>
                <div><dt>redeploys</dt><dd>0</dd></div>
              </dl>
            </footer>
            <p className="outcome">Cron changes <strong>1 hour → 5 minutes</strong> · <strong>400+</strong> jobs</p>
          </article>
        </div>
      </div>
    </section>
  )
}
