import { useCallback, useState } from 'react'

export type Theme = 'light' | 'dark'

// The site opens dark unless the visitor has picked light here before.
// index.html applies the saved choice before the first paint.
export const THEME_KEY = 'portfolio-theme'

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
  )

  const toggle = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', next === 'dark' ? '#07080b' : '#f6f7f2')
    try {
      localStorage.setItem(THEME_KEY, next)
    } catch {
      // Private windows can refuse storage; the switch still works for this visit.
    }
    setTheme(next)
  }, [theme])

  return { theme, toggle }
}
