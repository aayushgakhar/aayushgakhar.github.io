import { Heading, Tags } from '../components/Heading'
import { experience } from '../data/portfolio'

export function Experience() {
  return (
    <section className="section" id="experience">
      <div className="wrap">
        <Heading number="02" label="experience">
          Where I've <em>shipped.</em>
        </Heading>

        <ol className="timeline">
          {experience.map((job) => (
            <li key={job.company} className="job-entry" data-reveal>
              <div className="job-meta">
                <p className="job-period">{job.period}</p>
                <p className="job-location">{job.location}</p>
              </div>
              <div className="job-body">
                <h3>
                  {job.company}
                  <span>{job.role}</span>
                </h3>
                <p className="job-summary">{job.summary}</p>
                <ul>
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <Tags items={job.tech} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
