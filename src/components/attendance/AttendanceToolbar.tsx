import { Check, RotateCcw, Search } from 'lucide-react'
import { useLocale } from '../../i18n/LocaleContext'
import type { AttendanceStatus } from '../../types'
import { StatusBadge } from '../../ui/Badge'
import { Button } from '../../ui/Button'
import { CompactSelect } from '../../ui/CompactSelect'
import { Select } from '../../ui/Select'

export function AttendanceToolbar({
  dateId,
  todayId,
  query,
  standard,
  room,
  statusFilter,
  standards,
  rooms,
  live,
  unmarked,
  progress,
  canEdit,
  error,
  onDateChange,
  onQueryChange,
  onStandardChange,
  onRoomChange,
  onStatusFilterChange,
  onMarkAllPresent,
  onReset,
}: {
  dateId: string
  todayId: string
  query: string
  standard: string
  room: string
  statusFilter: 'all' | AttendanceStatus | 'U'
  standards: string[]
  rooms: string[]
  live: { present: number; absent: number; leave: number }
  unmarked: number
  progress: number
  canEdit: boolean
  error: string | null
  onDateChange: (next: string) => void
  onQueryChange: (next: string) => void
  onStandardChange: (next: string) => void
  onRoomChange: (next: string) => void
  onStatusFilterChange: (next: 'all' | AttendanceStatus | 'U') => void
  onMarkAllPresent: () => void
  onReset: () => void
}) {
  const { t } = useLocale()

  return (
    <div className="rounded-xl border border-line bg-white p-1.5 shadow-card sm:rounded-2xl sm:p-3">
      <div className="flex flex-col gap-1 sm:hidden">
        <div className="flex gap-1">
          <input
            type="date"
            aria-label={t('attendance.date')}
            className="input !w-[9.5rem] shrink-0 !rounded-lg !px-1.5 !py-1.5 !text-xs"
            value={dateId}
            max={todayId}
            onChange={(e) => onDateChange(e.target.value)}
          />
          <span className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <input
              aria-label={t('attendance.search')}
              className="input !rounded-lg !py-1.5 !pl-7 !pr-2 !text-xs"
              value={query}
              placeholder={t('attendance.searchPlaceholderMobile')}
              onChange={(e) => onQueryChange(e.target.value)}
            />
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1">
          <CompactSelect
            label={t('attendance.standard')}
            value={standard}
            onChange={(e) => onStandardChange(e.target.value)}
            options={[
              { value: 'all', label: t('attendance.filterStd') },
              ...standards.map((s) => ({ value: s, label: s })),
            ]}
          />
          <CompactSelect
            label={t('attendance.room')}
            value={room}
            onChange={(e) => onRoomChange(e.target.value)}
            options={[
              { value: 'all', label: t('attendance.filterRoom') },
              ...rooms.map((r) => ({ value: r, label: r })),
            ]}
          />
          <CompactSelect
            label={t('attendance.statusFilter')}
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value as typeof statusFilter)}
            options={[
              { value: 'all', label: t('attendance.filterStatus') },
              { value: 'P', label: t('status.present') },
              { value: 'A', label: t('status.absent') },
              { value: 'L', label: t('status.leave') },
              { value: 'U', label: t('status.unmarked') },
            ]}
          />
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!canEdit}
            onClick={onMarkAllPresent}
            className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-lg border border-brand/30 bg-brand-light/50 text-[0.7rem] font-semibold text-brand disabled:opacity-40"
          >
            <Check className="h-3.5 w-3.5" />
            {t('attendance.markAllPresentShort')}
          </button>
          <button
            type="button"
            aria-label={t('attendance.resetMarksAria')}
            disabled={!canEdit}
            onClick={onReset}
            className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-line px-2.5 text-[0.7rem] font-semibold text-ink-muted disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <div className="ml-auto flex items-center gap-0.5">
            <StatusBadge status="P" label={`${live.present}`} />
            <StatusBadge status="A" label={`${live.absent}`} />
            <StatusBadge status="L" label={`${live.leave}`} />
            <StatusBadge status="U" label={`${unmarked}`} />
            <span className="pl-1 text-[0.65rem] font-bold tabular-nums text-ink-muted">
              {progress}%
            </span>
          </div>
        </div>
      </div>

      <div className="hidden flex-col gap-2 sm:flex xl:flex-row xl:items-end xl:gap-3">
        <div className="grid flex-1 grid-cols-2 gap-2 lg:grid-cols-3 xl:grid-cols-5">
          <label className="block">
            <span className="label">{t('attendance.date')}</span>
            <input
              type="date"
              className="input"
              value={dateId}
              max={todayId}
              onChange={(e) => onDateChange(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="label">{t('attendance.search')}</span>
            <span className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                className="input pl-9"
                value={query}
                placeholder={t('attendance.searchPlaceholderDesktop')}
                onChange={(e) => onQueryChange(e.target.value)}
              />
            </span>
          </label>
          <Select
            label={t('attendance.standard')}
            value={standard}
            onChange={(e) => onStandardChange(e.target.value)}
            options={[
              { value: 'all', label: t('attendance.allStandards') },
              ...standards.map((s) => ({ value: s, label: s })),
            ]}
          />
          <Select
            label={t('attendance.room')}
            value={room}
            onChange={(e) => onRoomChange(e.target.value)}
            options={[
              { value: 'all', label: t('attendance.allRooms') },
              ...rooms.map((r) => ({ value: r, label: r })),
            ]}
          />
          <Select
            label={t('attendance.statusFilter')}
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value as typeof statusFilter)}
            options={[
              { value: 'all', label: t('attendance.allStatuses') },
              { value: 'P', label: t('status.present') },
              { value: 'A', label: t('status.absent') },
              { value: 'L', label: t('status.leave') },
              { value: 'U', label: t('status.unmarked') },
            ]}
          />
        </div>
        <div className="flex flex-wrap gap-2 xl:shrink-0">
          <Button
            variant="secondary"
            size="sm"
            className="border-brand/30 text-brand hover:bg-brand-light"
            onClick={onMarkAllPresent}
            disabled={!canEdit}
          >
            <Check className="h-4 w-4" />
            {t('attendance.markAllPresent')}
          </Button>
          <Button variant="secondary" size="sm" onClick={onReset} disabled={!canEdit}>
            <RotateCcw className="h-4 w-4" />
            {t('attendance.reset')}
          </Button>
        </div>
      </div>

      <div className="mt-2 hidden items-center justify-between gap-2 border-t border-line pt-2 sm:flex">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status="P" label={t('attendance.countPresent', { count: live.present })} />
          <StatusBadge status="A" label={t('attendance.countAbsent', { count: live.absent })} />
          <StatusBadge status="L" label={t('attendance.countLeave', { count: live.leave })} />
          <StatusBadge status="U" label={t('attendance.countUnmarked', { count: unmarked })} />
        </div>
        <span className="text-xs font-semibold tabular-nums text-ink-muted">{progress}%</span>
      </div>

      {error ? <p className="mt-1 text-xs text-absent">{error}</p> : null}
    </div>
  )
}