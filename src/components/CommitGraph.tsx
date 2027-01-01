import type { ContributionDay } from '../types'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

type Cell = ContributionDay | null

function toWeeks(days: ContributionDay[]): Cell[][] {
  const weeks: Cell[][] = []
  let week: Cell[] = []

  days.forEach((day, index) => {
    const weekday = new Date(`${day.date}T00:00:00`).getDay()
    if (index === 0) {
      for (let pad = 0; pad < weekday; pad += 1) week.push(null)
    }
    week.push(day)
    if (weekday === 6) {
      weeks.push(week)
      week = []
    }
  })

  if (week.length > 0) {
    while (week.length < 7) week.push(null)
    weeks.push(week)
  }

  return weeks
}

function monthOf(week: Cell[]) {
  const first = week.find((cell): cell is ContributionDay => cell !== null)
  return first ? new Date(`${first.date}T00:00:00`).getMonth() : -1
}

export function CommitGraph({ days }: { days: ContributionDay[] }) {
  const weeks = toWeeks(days)

  return (
    // Starts at the newest weeks on screens too narrow for the whole year.
    <div
      className="graph-scroll"
      ref={(el) => {
        if (el) el.scrollLeft = el.scrollWidth
      }}
    >
      <div
        className="graph"
        role="img"
        aria-label={`GitHub contribution graph: ${days.length} days`}
      >
        {weeks.flatMap((week, weekIndex) => {
          const month = monthOf(week)
          const starts =
            weekIndex < weeks.length - 2 &&
            (weekIndex === 0
              ? monthOf(weeks[2] ?? []) === month
              : monthOf(weeks[weekIndex - 1]) !== month)
          return [
            <div key={`m-${weekIndex}`} className="graph-month">
              {starts ? <span>{MONTHS[month]}</span> : null}
            </div>,
            ...week.map((cell, dayIndex) =>
              cell ? (
                <i
                  key={cell.date}
                  className={`cell l${Math.min(cell.level, 4)}`}
                  title={`${cell.count} contribution${cell.count === 1 ? '' : 's'} on ${cell.date}`}
                />
              ) : (
                <i key={`${weekIndex}-${dayIndex}`} className="cell none" />
              ),
            ),
          ]
        })}
      </div>
    </div>
  )
}
