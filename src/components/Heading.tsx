import type { ReactNode } from 'react'

interface HeadingProps {
  number: string
  label: string
  children: ReactNode
}

/** Numbered eyebrow and large title that open every section. */
export function Heading({ number, label, children }: HeadingProps) {
  return (
    <>
      <p className="eyebrow" data-reveal>
        <span>{number}</span> {label}
      </p>
      <h2 className="title" data-reveal>
        {children}
      </h2>
    </>
  )
}

export function Tags({ items }: { items: string[] }) {
  return (
    <p className="tags">
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </p>
  )
}
