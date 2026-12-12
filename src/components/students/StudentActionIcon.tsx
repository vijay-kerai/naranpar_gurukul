import type { ReactNode } from 'react'

export function StudentActionIcon({
  label,
  tone,
  onClick,
  children,
}: {
  label: string
  tone: 'neutral' | 'brand' | 'danger'
  onClick: () => void
  children: ReactNode
}) {
  const tones = {
    neutral: 'bg-page text-ink-muted hover:bg-line',
    brand: 'bg-brand-light text-brand hover:bg-brand/20',
    danger: 'bg-absent/10 text-absent hover:bg-absent/20',
  }
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition ${tones[tone]}`}
    >
      {children}
    </button>
  )
}
