import { Check, RotateCcw, Search } from 'lucide-react'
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
  return (
    <div className="rounded-xl border border-line bg-white p-1.5 shadow-card sm:rounded-2xl sm:p-3">
      <div className="flex flex-col gap-1 sm:hidden">
        <div className="flex gap-1">
          <input
            type="date"
            aria-label="Date"
            className="input !w-[9.5rem] shrink-0 !rounded-lg !px-1.5 !py-1.5 !text-xs"
            value={dateId}
            max={todayId}
            onChange={(e) => onDateChange(e.target.value)}
          />
          <span className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <input
              aria-label="Search"
              className="input !rounded-lg !py-1.5 !pl-7 !pr-2 !text-xs"
              value={query}
              placeholder="Search…"
              onChange={(e) => onQueryChange(e.target.value)}
            />
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1">
          <CompactSelect
            label="Standard"
            value={standard}
            onChange={(e) => onStandardChange(e.target.value)}
            options={[
              { value: 'all', label: 'Std' },
              ...standards.map((s) => ({ value: s, label: s })),
            ]}
          />
          <CompactSelect
            label="Room"
            value={room}
            onChange={(e) => onRoomChange(e.target.value)}
            options={[
              { value: 'all', label: 'Room' },
              ...rooms.map((r) => ({ value: r, label: r })),
            ]}
          />
          <CompactSelect
            label="Status"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value as typeof statusFilter)}
            options={[
              { value: 'all', label: 'Status' },
              { value: 'P', label: 'Present' },
              { value: 'A', label: 'Absent' },
              { value: 'L', label: 'Leave' },
              { value: 'U', label: 'Unmarked' },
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
            All P
          </button>
          <button
            type="button"
            aria-label="Reset marks"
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
            <span className="label">Date</span>
            <input
              type="date"
              className="input"
              value={dateId}
              max={todayId}
              onChange={(e) => onDateChange(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="label">Search</span>
            <span className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                className="input pl-9"
                value={query}
                placeholder="Name, room…"
                onChange={(e) => onQueryChange(e.target.value)}
              />
            </span>
          </label>
          <Select
            label="Standard"
            value={standard}
            onChange={(e) => onStandardChange(e.target.value)}
            options={[
              { value: 'all', label: 'All standards' },
              ...standards.map((s) => ({ value: s, label: s })),
            ]}
          />
          <Select
            label="Room"
            value={room}
            onChange={(e) => onRoomChange(e.target.value)}
            options={[
              { value: 'all', label: 'All rooms' },
              ...rooms.map((r) => ({ value: r, label: r })),
            ]}
          />
          <Select
            label="Status"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value as typeof statusFilter)}
            options={[
              { value: 'all', label: 'All statuses' },
              { value: 'P', label: 'Present' },
              { value: 'A', label: 'Absent' },
              { value: 'L', label: 'Leave' },
              { value: 'U', label: 'Unmarked' },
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
            Mark all present
          </Button>
          <Button variant="secondary" size="sm" onClick={onReset} disabled={!canEdit}>
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </div>
      </div>

      <div className="mt-2 hidden items-center justify-between gap-2 border-t border-line pt-2 sm:flex">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status="P" label={`${live.present} Present`} />
          <StatusBadge status="A" label={`${live.absent} Absent`} />
          <StatusBadge status="L" label={`${live.leave} Leave`} />
          <StatusBadge status="U" label={`${unmarked} Unmarked`} />
        </div>
        <span className="text-xs font-semibold tabular-nums text-ink-muted">{progress}%</span>
      </div>

      {error ? <p className="mt-1 text-xs text-absent">{error}</p> : null}
    </div>
  )
}
