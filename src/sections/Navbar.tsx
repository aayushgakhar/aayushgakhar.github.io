import { useState } from 'react'
import { ThemeToggle } from '../components/ThemeToggle'
import { profile } from '../data/portfolio'

const NAV = [
  { id: 'systems', label: 'systems' },
  { id: 'experience', label: 'experience' },
  { id: 'skills', label: 'stack' },
  { id: 'projects', label: 'projects' },
  { id: 'activity', label: 'activity' },
  { id: 'contact', label: 'contact' },
]

export function Navbar() {
  const [open, setOpen] = useState(false)

  // effects/fx.ts toggles the "scrolled" and "active" classes here, so the
  // class names React renders must stay constant.
  return (
    <header className="nav" data-open={open || undefined}>
      <a className="brand" href="#top" aria-label="Back to top">
        AG<span>.</span>
      </a>
      <nav className="nav-links" id="nav-links" aria-label="Sections">
        {NAV.map((item) => (
          <a key={item.id} href={`#${item.id}`} onClick={() => setOpen(false)}>
            {item.label}
          </a>
        ))}
      </nav>
      <div className="nav-actions">
        <ThemeToggle />
        <a className="nav-cta" href={profile.resumeUrl} target="_blank" rel="noopener">
          resume ↗
        </a>
        <button
          type="button"
          className="nav-icon nav-menu"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle navigation"
          aria-controls="nav-links"
          aria-expanded={open}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={open ? 'M6 6l12 12M18 6 6 18' : 'M4 8h16M4 16h16'} />
          </svg>
        </button>
      </div>
    </header>
  )
}
