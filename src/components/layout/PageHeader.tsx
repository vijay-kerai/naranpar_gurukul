import type { ReactNode } from 'react'
import { LanguageSwitcher } from './LanguageSwitcher'

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string
  subtitle?: string
  actions?: ReactNode
}) {
  return (
    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 sm:mb-4 sm:items-start sm:gap-3">
      <div className="flex min-w-0 flex-1 items-baseline gap-2 sm:block">
        <h1 className="text-base font-bold tracking-tight text-ink sm:text-2xl">{title}</h1>
        {subtitle ? (
          <p className="truncate text-xs text-ink-muted sm:mt-0.5 sm:text-sm">{subtitle}</p>
        ) : null}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:gap-2">
        <LanguageSwitcher compact />
        {actions}
      </div>
    </div>
  )
}
