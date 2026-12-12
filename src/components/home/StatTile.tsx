import type { ReactNode } from 'react'

export function StatTile({
  label,
  value,
  tone = 'neutral',
  icon,
}: {
  label: string
  value: string | number
  tone?: 'present' | 'absent' | 'leave' | 'neutral' | 'brand' | 'pending' | 'sky'
  icon?: ReactNode
}) {
  const tones = {
    present: 'border-present/25 bg-present/10',
    absent: 'border-absent/25 bg-absent/10',
    leave: 'border-leave/25 bg-leave/10',
    brand: 'border-brand/25 bg-brand-light',
    pending: 'border-ink/15 bg-white ring-1 ring-ink/10',
    sky: 'border-[#BAE6FD] bg-[#E0F2FE]',
    neutral: 'border-line bg-white',
  }

  const valueTone = {
    present: 'text-present',
    absent: 'text-absent',
    leave: 'text-leave',
    brand: 'text-brand',
    pending: 'text-ink',
    sky: 'text-[#0369A1]',
    neutral: 'text-ink',
  }

  return (
    <div
      className={`flex min-h-[5.5rem] flex-col justify-between rounded-2xl border p-3.5 shadow-card sm:min-h-[5.75rem] sm:p-4 ${tones[tone]}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-ink-muted">
          {label}
        </p>
        {icon ? <span className={`shrink-0 ${valueTone[tone]}`}>{icon}</span> : null}
      </div>
      <p className={`mt-2 text-2xl font-bold tabular-nums leading-none ${valueTone[tone]}`}>
        {value}
      </p>
    </div>
  )
}
