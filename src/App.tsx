import { useEffect, useRef } from 'react'
import { initFx } from './effects/fx'
import { About } from './sections/About'
import { Achievements } from './sections/Achievements'
import { Contact } from './sections/Contact'
import { Experience } from './sections/Experience'
import { GitHubActivity } from './sections/GitHubActivity'
import { Hero } from './sections/Hero'
import { Navbar } from './sections/Navbar'
import { Projects } from './sections/Projects'
import { Skills } from './sections/Skills'
import { Systems } from './sections/Systems'

function App() {
  const started = useRef(false)

  // Page-wide effects attach once to the rendered markup. The ref keeps
  // StrictMode's second run in development from attaching them twice.
  useEffect(() => {
    if (started.current) return
    started.current = true
    initFx()
  }, [])

  return (
    <>
      <div className="progress" aria-hidden="true" />
      <div className="cursor-glow" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <Navbar />
      <Hero />
      <main>
        <About />
        <Systems />
        <Experience />
        <Skills />
        <Projects />
        <GitHubActivity />
        <Achievements />
      </main>
      <Contact />
    </>
  )
}

export default App
