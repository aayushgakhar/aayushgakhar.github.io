import { useEffect, useState } from 'react'
import { CommitGraph } from '../components/CommitGraph'
import { Heading } from '../components/Heading'
import { githubActivity } from '../data/portfolio'
import type { ContributionDay, ContributionsResponse } from '../types'

function computeStats(days: ContributionDay[]) {
  let activeDays = 0
  let longestStreak = 0
  let run = 0
  let bestDay = 0

  for (const day of days) {
    if (day.count > 0) {
      activeDays += 1
      run += 1
      if (run > longestStreak) longestStreak = run
    } else {
      run = 0
    }
    if (day.count > bestDay) bestDay = day.count
  }

  return { activeDays, longestStreak, bestDay }
}

function ReadyContent({ days, total }: { days: ContributionDay[]; total: number }) {
  const { activeDays, longestStreak, bestDay } = computeStats(days)
  const stats = [
    { value: total.toLocaleString(), label: 'contributions' },
    { value: String(activeDays), label: 'active days' },
    { value: String(longestStreak), label: 'longest streak' },
    { value: String(bestDay), label: 'best day' },
  ]

  return (
    <>
      <dl className="activity-stats">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dt>{stat.label}</dt>
            <dd>{stat.value}</dd>
          </div>
        ))}
      </dl>

      <CommitGraph days={days} />

      <div className="activity-foot">
        <a href={githubActivity.profileUrl} target="_blank" rel="noopener">
          @{githubActivity.username} ↗
        </a>
        <span className="legend" aria-hidden="true">
          less
          {[0, 1, 2, 3, 4].map((level) => (
            <i key={level} className={`cell l${level}`} />
          ))}
          more
        </span>
      </div>
    </>
  )
}

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; days: ContributionDay[]; total: number }

export function GitHubActivity() {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    fetch(githubActivity.apiUrl, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Request failed: ${response.status}`)
        return response.json() as Promise<ContributionsResponse>
      })
      .then((data) =>
        setState({
          status: 'ready',
          days: data.contributions,
          total: data.total.lastYear ?? 0,
        }),
      )
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setState({ status: 'error' })
      })

    return () => controller.abort()
  }, [])

  return (
    <section className="section" id="activity">
      <div className="wrap">
        <Heading number="05" label="activity">
          A year of <em>commits.</em>
        </Heading>
        <p className="lede" data-reveal>
          Contributions over the last year on my work GitHub account.
        </p>

        <div className="activity">
          {state.status === 'loading' ? (
            <div className="activity-wait">loading contributions…</div>
          ) : null}

          {state.status === 'error' ? (
            <div className="activity-wait">
              <p>Couldn't load live contribution data right now.</p>
              <a className="btn" href={githubActivity.profileUrl} target="_blank" rel="noopener">
                View contributions on GitHub ↗
              </a>
            </div>
          ) : null}

          {state.status === 'ready' ? (
            <ReadyContent days={state.days} total={state.total} />
          ) : null}
        </div>
      </div>
    </section>
  )
}
