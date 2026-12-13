import { ChevronRight } from 'lucide-react'
import { useMemo } from 'react'
import { useLocale } from '../../i18n/LocaleContext'
import { useVirtualList } from '../../hooks/useVirtualList'
import type { StudentReportRow } from '../../lib/attendanceStats'
import { StudentAvatar } from '../students/StudentAvatar'

function PercentBar({ percent }: { percent: number }) {
  const tone =
    percent >= 90 ? 'bg-present' : percent >= 75 ? 'bg-leave' : 'bg-absent'
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
      <div
        className={`h-full rounded-full ${tone}`}
        style={{ width: `${Math.min(100, percent)}%` }}
      />
    </div>
  )
}

export function ReportStudentList({
  rows,
  resetKey,
  onSelect,
}: {
  rows: StudentReportRow[]
  resetKey: string
  onSelect: (row: StudentReportRow) => void
}) {
  const { t } = useLocale()
  const rowHeight = 68
  const { parentRef, totalHeight, virtualItems, onScroll } = useVirtualList(
    rows,
    rowHeight,
    10,
    resetKey,
  )

  if (!rows.length) {
    return (
      <div className="px-4 py-10 text-center text-sm text-ink-muted">
        {t('report.noMatchSearch')}
      </div>
    )
  }

  return (
    <div
      ref={parentRef}
      onScroll={onScroll}
      className="max-h-[min(560px,58dvh)] touch-pan-y overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]"
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        {virtualItems.map(({ item: row, offset }) => (
          <button
            key={row.id}
            type="button"
            className="absolute left-0 right-0 flex w-full items-center gap-2.5 border-b border-line px-3 text-left transition hover:bg-page/70 active:bg-page sm:gap-3"
            style={{ top: offset, height: rowHeight }}
            onClick={() => onSelect(row)}
          >
            <StudentAvatar name={row.name} photoUrl={row.photoUrl} size="md" preview />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold text-ink">{row.name}</p>
                <span
                  className={`shrink-0 text-sm font-bold tabular-nums ${
                    row.percent >= 90
                      ? 'text-present'
                      : row.percent >= 75
                        ? 'text-leave'
                        : 'text-absent'
                  }`}
                >
                  {row.percent}%
                </span>
              </div>
              <p className="truncate text-[0.7rem] text-ink-muted">
                {[
                  row.standard
                    ? t('students.cardStd', { standard: row.standard })
                    : null,
                  row.roomNo ? t('students.cardRm', { room: row.roomNo }) : null,
                  `${row.present}${t('status.presentShort')}`,
                  `${row.absent}${t('status.absentShort')}`,
                  `${row.leave}${t('status.leaveShort')}`,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
              <div className="mt-1.5">
                <PercentBar percent={row.percent} />
              </div>
            </div>
            <ChevronRight className="hidden h-4 w-4 shrink-0 text-ink-muted/50 sm:block" />
          </button>
        ))}
      </div>
    </div>
  )
}

export type ReportSort = 'name' | 'percent' | 'absent'

export function sortReportRows(rows: StudentReportRow[], sort: ReportSort) {
  const next = [...rows]
  if (sort === 'percent') {
    next.sort((a, b) => b.percent - a.percent || a.name.localeCompare(b.name))
  } else if (sort === 'absent') {
    next.sort((a, b) => b.absent - a.absent || a.name.localeCompare(b.name))
  } else {
    next.sort((a, b) => a.name.localeCompare(b.name))
  }
  return next
}

export function useSortedReportRows(rows: StudentReportRow[], sort: ReportSort) {
  return useMemo(() => sortReportRows(rows, sort), [rows, sort])
}
