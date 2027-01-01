# Aayush Gakhar — Portfolio

Personal portfolio for Aayush Gakhar, a backend software engineer. A single-page, statically-built React app focused on distributed systems, infrastructure and the work behind them.

## Stack

- **React 19** + **TypeScript**
- **Vite 8** (build tooling)
- Plain CSS in `src/index.css`, with dark and light palettes as custom properties
- **@wterm/react** + **just-bash** (the interactive terminal)

## Getting started

Requires Node.js 22+ (see `.nvmrc`).

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check + production build to dist/
npm run preview  # preview the production build
```

## Project structure

```
src/
  components/    reusable UI (section heading, commit graph, theme toggle)
  sections/      page sections (Hero, About, Systems, Experience, ...)
  effects/       plain DOM effects: hero canvas, system simulations, reveals
  data/          all content lives in portfolio.ts
  hooks/         useTheme, useTerminalShell
  types.ts       shared data types
```

## Editing content

Most copy, experience, skills, projects and achievements are defined in `src/data/portfolio.ts`. Update that file to change the site's content.

## Deployment

Pushes to `main` trigger `.github/workflows/deploy.yml`, which builds the site and publishes `dist/` to GitHub Pages.
