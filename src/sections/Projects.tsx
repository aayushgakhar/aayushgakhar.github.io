import { Heading, Tags } from '../components/Heading'
import { vars } from '../css'
import { projects } from '../data/portfolio'

export function Projects() {
  return (
    <section className="section" id="projects">
      <div className="wrap">
        <Heading number="04" label="projects">
          Built for the <em>fun of it.</em>
        </Heading>

        <div className="projects">
          {projects.map((project, i) => (
            <a
              key={project.name}
              className="project"
              href={project.link}
              target="_blank"
              rel="noopener"
              data-reveal
              data-tilt
              style={vars({ d: i })}
            >
              <div className="project-shot">
                <img src={project.image} alt={`${project.name} screenshot`} loading="lazy" />
              </div>
              <div className="project-body">
                <h3>
                  {project.name} <span aria-hidden="true">↗</span>
                </h3>
                <p>{project.description}</p>
                <Tags items={project.tags} />
              </div>
            </a>
          ))}
        </div>

        <a
          className="btn more"
          href="https://github.com/aayushgakhar?tab=repositories"
          target="_blank"
          rel="noopener"
        >
          More on GitHub ↗
        </a>
      </div>
    </section>
  )
}
