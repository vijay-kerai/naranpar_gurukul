import { Search } from 'lucide-react'
import { Select } from '../../ui/Select'

interface StudentFiltersValue {
  query: string
  standard: string
  room: string
  village?: string
  active?: 'all' | 'active' | 'inactive'
}

interface StudentFiltersBarProps {
  value: StudentFiltersValue
  onChange: (next: Partial<StudentFiltersValue>) => void
  standards: string[]
  rooms: string[]
  villages?: string[]
  showVillage?: boolean
  showActive?: boolean
  hideSearch?: boolean
  searchPlaceholder?: string
  className?: string
}

export function StudentFiltersBar({
  value,
  onChange,
  standards,
  rooms,
  villages = [],
  showVillage = false,
  showActive = false,
  hideSearch = false,
  searchPlaceholder = 'Name, standard, room, village…',
  className = '',
}: StudentFiltersBarProps) {
  const fieldCount =
    (hideSearch ? 0 : 1) + 2 + (showVillage ? 1 : 0) + (showActive ? 1 : 0)
  const cols =
    fieldCount >= 5
      ? 'sm:grid-cols-2 xl:grid-cols-5'
      : fieldCount === 4
        ? 'sm:grid-cols-2 xl:grid-cols-4'
        : fieldCount === 2
          ? 'sm:grid-cols-2'
          : 'sm:grid-cols-2 lg:grid-cols-3'

  return (
    <div className={['grid gap-2', cols, className].filter(Boolean).join(' ')}>
      {!hideSearch ? (
        <label className="relative block sm:col-span-2 xl:col-span-1">
          <span className="label">Search</span>
          <span className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              className="input pl-9"
              value={value.query}
              placeholder={searchPlaceholder}
              onChange={(e) => onChange({ query: e.target.value })}
            />
          </span>
        </label>
      ) : null}
      <Select
        label="Standard"
        value={value.standard}
        onChange={(e) => onChange({ standard: e.target.value })}
        options={[
          { value: 'all', label: 'All standards' },
          ...standards.map((s) => ({ value: s, label: s })),
        ]}
      />
      <Select
        label="Room"
        value={value.room}
        onChange={(e) => onChange({ room: e.target.value })}
        options={[
          { value: 'all', label: 'All rooms' },
          ...rooms.map((r) => ({ value: r, label: r })),
        ]}
      />
      {showVillage ? (
        <Select
          label="Village"
          value={value.village ?? 'all'}
          onChange={(e) => onChange({ village: e.target.value })}
          options={[
            { value: 'all', label: 'All villages' },
            ...villages.map((v) => ({ value: v, label: v })),
          ]}
        />
      ) : null}
      {showActive ? (
        <Select
          label="Status"
          value={value.active ?? 'all'}
          onChange={(e) =>
            onChange({ active: e.target.value as 'all' | 'active' | 'inactive' })
          }
          options={[
            { value: 'all', label: 'All statuses' },
            { value: 'active', label: 'Active only' },
            { value: 'inactive', label: 'Inactive only' },
          ]}
        />
      ) : null}
    </div>
  )
}
