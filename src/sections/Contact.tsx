import { profile, socials } from '../data/portfolio'

const FORM_URL =
  'https://docs.google.com/forms/d/1miRnSpRNnlKC-rnb3h0iiq2ZcmPp3H-58U1IZkZ2mQo/formResponse'

export function Contact() {
  return (
    <footer className="contact" id="contact">
      <div className="wrap">
        <p className="eyebrow" data-reveal>
          <span>07</span> contact
        </p>
        <h2 className="contact-title" data-reveal>
          Let's build something
          <br />
          that <em>doesn't fall over.</em>
        </h2>

        <div className="contact-grid">
          <div>
            <a className="contact-mail" href={`mailto:${profile.email}`} data-reveal data-magnetic>
              {profile.email} <span aria-hidden="true">→</span>
            </a>
            <ul className="socials" data-reveal>
              {socials
                .filter((s) => s.href.startsWith('http'))
                .map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener">
                      {s.label} ↗
                    </a>
                  </li>
                ))}
            </ul>
          </div>

          <form className="form" action={FORM_URL} method="POST" target="_blank" data-reveal>
            <label>
              Name
              <input
                type="text"
                name="entry.2005620554"
                autoComplete="name"
                placeholder="Ada Lovelace"
                required
              />
            </label>
            <label>
              Email
              <input
                type="email"
                name="entry.1045781291"
                autoComplete="email"
                placeholder="ada@example.com"
                required
              />
            </label>
            <label>
              Message
              <textarea
                name="entry.839337160"
                rows={5}
                placeholder="Tell me about the role or the problem..."
                required
              />
            </label>
            <button type="submit" className="btn primary">
              Send message <span aria-hidden="true">→</span>
            </button>
          </form>
        </div>

        <p className="colophon">
          © {new Date().getFullYear()} {profile.name} · Built with React & Vite.
        </p>
      </div>
    </footer>
  )
}
