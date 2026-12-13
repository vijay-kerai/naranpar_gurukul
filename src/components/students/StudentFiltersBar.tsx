import { Search } from 'lucide-react'
import { useLocale } from '../../i18n/LocaleContext'
import { CompactSelect } from '../../ui/CompactSelect'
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
  searchPlaceholder,
  className = '',
}: StudentFiltersBarProps) {
  const { t } = useLocale()
  const placeholder = searchPlaceholder ?? t('students.searchPlaceholder')
  const filterCols = 2 + (showVillage ? 1 : 0) + (showActive ? 1 : 0)
  const mobileCols =
    filterCols >= 4 ? 'grid-cols-2' : filterCols === 3 ? 'grid-cols-3' : 'grid-cols-2'

  const fieldCount = (hideSearch ? 0 : 1) + filterCols
  const desktopCols =
    fieldCount >= 5
      ? 'sm:grid-cols-2 xl:grid-cols-5'
      : fieldCount === 4
        ? 'sm:grid-cols-2 xl:grid-cols-4'
        : fieldCount === 2
          ? 'sm:grid-cols-2'
          : 'sm:grid-cols-2 lg:grid-cols-3'

  return (
    <div className={className}>
      <div className="flex flex-col gap-1 sm:hidden">
        {!hideSearch ? (
          <span className="relative block">
            <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <input
              aria-label={t('students.searchAria')}
              className="input !rounded-lg !py-1.5 !pl-7 !pr-2 !text-xs"
              value={value.query}
              placeholder={placeholder}
              onChange={(e) => onChange({ query: e.target.value })}
            />
          </span>
        ) : null}
        <div className={`grid gap-1 ${mobileCols}`}>
          <CompactSelect
            label={t('students.filterStandard')}
            value={value.standard}
            onChange={(e) => onChange({ standard: e.target.value })}
            options={[
              { value: 'all', label: t('students.filterStd') },
              ...standards.map((s) => ({ value: s, label: s })),
            ]}
          />
          <CompactSelect
            label={t('students.filterRoom')}
            value={value.room}
            onChange={(e) => onChange({ room: e.target.value })}
            options={[
              { value: 'all', label: t('students.filterRoomShort') },
              ...rooms.map((r) => ({ value: r, label: r })),
            ]}
          />
          {showVillage ? (
            <CompactSelect
              label={t('students.filterVillage')}
              value={value.village ?? 'all'}
              onChange={(e) => onChange({ village: e.target.value })}
              options={[
                { value: 'all', label: t('students.filterVillageShort') },
                ...villages.map((v) => ({ value: v, label: v })),
              ]}
            />
          ) : null}
          {showActive ? (
            <CompactSelect
              label={t('students.filterStatus')}
              value={value.active ?? 'all'}
              onChange={(e) =>
                onChange({ active: e.target.value as 'all' | 'active' | 'inactive' })
              }
              options={[
                { value: 'all', label: t('students.filterStatusShort') },
                { value: 'active', label: t('students.filterActive') },
                { value: 'inactive', label: t('students.filterInactive') },
              ]}
            />
          ) : null}
        </div>
      </div>

      <div className={['hidden gap-2 sm:grid', desktopCols].join(' ')}>
        {!hideSearch ? (
          <label className="relative block sm:col-span-2 xl:col-span-1">
            <span className="label">{t('students.searchAria')}</span>
            <span className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                className="input pl-9"
                value={value.query}
                placeholder={placeholder}
                onChange={(e) => onChange({ query: e.target.value })}
              />
            </span>
          </label>
        ) : null}
        <Select
          label={t('students.filterStandard')}
          value={value.standard}
          onChange={(e) => onChange({ standard: e.target.value })}
          options={[
            { value: 'all', label: t('students.allStandards') },
            ...standards.map((s) => ({ value: s, label: s })),
          ]}
        />
        <Select
          label={t('students.filterRoom')}
          value={value.room}
          onChange={(e) => onChange({ room: e.target.value })}
          options={[
            { value: 'all', label: t('students.allRooms') },
            ...rooms.map((r) => ({ value: r, label: r })),
          ]}
        />
        {showVillage ? (
          <Select
            label={t('students.filterVillage')}
            value={value.village ?? 'all'}
            onChange={(e) => onChange({ village: e.target.value })}
            options={[
              { value: 'all', label: t('students.allVillages') },
              ...villages.map((v) => ({ value: v, label: v })),
            ]}
          />
        ) : null}
        {showActive ? (
          <Select
            label={t('students.filterStatus')}
            value={value.active ?? 'all'}
            onChange={(e) =>
              onChange({ active: e.target.value as 'all' | 'active' | 'inactive' })
            }
            options={[
              { value: 'all', label: t('students.allStatuses') },
              { value: 'active', label: t('students.activeOnly') },
              { value: 'inactive', label: t('students.inactiveOnly') },
            ]}
          />
        ) : null}
      </div>
    </div>
  )
}