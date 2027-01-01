import { Heading } from '../components/Heading'
import { vars } from '../css'
import { skillGroups } from '../data/portfolio'

const all = skillGroups.flatMap((group) => group.items)
const reversed = [...all].reverse()

// Two identical tracks side by side make the loop seamless.
function Row({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  return (
    <div className={reverse ? 'marquee-row reverse' : 'marquee-row'}>
      {[0, 1].map((copy) => (
        <div key={copy} className="marquee-track">
          {items.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      ))}
    </div>
  )
}

export function Skills() {
  return (
    <section className="section stack" id="skills">
      <div className="wrap">
        <Heading number="03" label="stack">
          Tools I reach <em>for.</em>
        </Heading>
      </div>

      <div className="marquee" aria-hidden="true">
        <Row items={all} />
        <Row items={reversed} reverse />
      </div>

      <div className="wrap skill-grid">
        {skillGroups.map((group, i) => (
          <div key={group.category} className="skill" data-reveal data-spot style={vars({ d: i })}>
            <h3>{group.category}</h3>
            <ul>
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
