import { Check, RotateCcw, Search } from 'lucide-react'
import type { AttendanceStatus } from '../../types'
import { StatusBadge } from '../../ui/Badge'
import { Button } from '../../ui/Button'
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
    <div className="card mb-4 p-3 sm:p-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-end">
        <div className="grid flex-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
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
                placeholder="Name, standard, room, village…"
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

      <div className="mt-3 flex flex-col gap-2 border-t border-line pt-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status="P" label={`${live.present} Present`} />
          <StatusBadge status="A" label={`${live.absent} Absent`} />
          <StatusBadge status="L" label={`${live.leave} Leave`} />
          <StatusBadge status="U" label={`${unmarked} Unmarked`} />
        </div>
        <div className="flex min-w-[140px] items-center gap-2 sm:w-48">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-brand transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="shrink-0 text-xs font-semibold text-ink-muted">{progress}% marked</span>
        </div>
      </div>
      {error ? <p className="mt-2 text-sm text-absent">{error}</p> : null}
    </div>
  )
}
