import type { CSSProperties } from 'react'

/** Inline custom properties, e.g. vars({ d: 1 }) for style="--d: 1". */
export function vars(values: Record<string, string | number>): CSSProperties {
  return Object.fromEntries(
    Object.entries(values).map(([name, value]) => [`--${name}`, value]),
  ) as CSSProperties
}
