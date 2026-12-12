export function MiniBars({
  values,
  labels,
}: {
  values: number[]
  labels: string[]
}) {
  if (!values.length) {
    return (
      <div className="flex h-32 items-center justify-center rounded-xl bg-page text-sm text-ink-muted">
        No trend data yet
      </div>
    )
  }

  const max = Math.max(...values, 1)

  return (
    <div className="flex h-36 items-end gap-2 rounded-xl bg-page/70 px-2 pb-2 pt-4">
      {values.map((v, i) => {
        const height = Math.max(10, Math.round((v / max) * 100))
        return (
          <div key={labels[i] ?? i} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
            <span className="text-[0.6rem] font-semibold tabular-nums text-ink-muted">{v}%</span>
            <div className="flex h-24 w-full items-end justify-center">
              <div
                className="w-full max-w-8 rounded-t-lg bg-gradient-to-t from-brand to-brand-secondary/90 shadow-sm"
                style={{ height: `${height}%` }}
                title={`${labels[i]}: ${v}%`}
              />
            </div>
            <span className="truncate text-[0.65rem] font-medium text-ink-muted">
              {labels[i]}
            </span>
          </div>
        )
      })}
    </div>
  )
}
