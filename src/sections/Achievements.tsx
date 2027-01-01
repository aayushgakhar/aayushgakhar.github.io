import { Heading } from '../components/Heading'
import { vars } from '../css'
import { achievements, education } from '../data/portfolio'

export function Achievements() {
  return (
    <section className="section" id="achievements">
      <div className="wrap">
        <Heading number="06" label="highlights">
          Sharp <em>fundamentals.</em>
        </Heading>

        <div className="highlights">
          {achievements.map((a, i) => (
            <div key={a.label} className="highlight" data-reveal data-spot style={vars({ d: i })}>
              <p className="highlight-label">{a.label}</p>
              <p className="highlight-value">{a.value}</p>
              <p className="highlight-detail">{a.detail}</p>
            </div>
          ))}
        </div>

        <div className="education">
          {education.map((e, i) => (
            <div key={e.school} className="school" data-reveal style={vars({ d: i })}>
              <p className="school-period">{e.period}</p>
              <div>
                <h3>{e.school}</h3>
                <p>
                  {e.degree} · {e.location}
                </p>
              </div>
              <p className="school-score">{e.score}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
