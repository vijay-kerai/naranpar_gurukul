import { Check, Clock, X } from 'lucide-react'
import { useLocale } from '../../i18n/LocaleContext'
import type { MessageKey } from '../../i18n/locales/en'
import type { AttendanceStatus } from '../../types'

const options: {
  status: AttendanceStatus
  labelKey: MessageKey
  shortKey: MessageKey
  selectedKey: MessageKey
  Icon: typeof Check
  idle: string
  active: string
  ring: string
}[] = [
  {
    status: 'P',
    labelKey: 'status.presentAria',
    shortKey: 'status.presentShort',
    selectedKey: 'status.presentAriaSelected',
    Icon: Check,
    idle: 'border-present/30 bg-white text-present/70 hover:bg-present/10 hover:text-present',
    active: 'border-present bg-present text-white shadow-md',
    ring: 'ring-present/40',
  },
  {
    status: 'A',
    labelKey: 'status.absentAria',
    shortKey: 'status.absentShort',
    selectedKey: 'status.absentAriaSelected',
    Icon: X,
    idle: 'border-absent/30 bg-white text-absent/70 hover:bg-absent/10 hover:text-absent',
    active: 'border-absent bg-absent text-white shadow-md',
    ring: 'ring-absent/40',
  },
  {
    status: 'L',
    labelKey: 'status.leaveAria',
    shortKey: 'status.leaveShort',
    selectedKey: 'status.leaveAriaSelected',
    Icon: Clock,
    idle: 'border-leave/30 bg-white text-leave/70 hover:bg-leave/10 hover:text-leave',
    active: 'border-leave bg-leave text-white shadow-md',
    ring: 'ring-leave/40',
  },
]

export function StatusButtons({
  value,
  onChange,
  compact,
  disabled,
}: {
  value?: AttendanceStatus
  onChange: (status: AttendanceStatus) => void
  compact?: boolean
  disabled?: boolean
}) {
  const { t } = useLocale()

  return (
    <div className="flex items-center gap-1" role="group" aria-label={t('status.groupAria')}>
      {options.map((opt) => {
        const selected = value === opt.status
        const Icon = opt.Icon
        const label = t(opt.labelKey)
        return (
          <button
            key={opt.status}
            type="button"
            title={selected ? t(opt.selectedKey) : label}
            aria-label={selected ? t(opt.selectedKey) : label}
            aria-pressed={selected}
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation()
              if (!disabled) onChange(opt.status)
            }}
            className={[
              'relative inline-flex items-center justify-center rounded-md border text-[0.7rem] font-bold transition disabled:cursor-not-allowed disabled:opacity-40',
              compact
                ? 'min-h-8 min-w-8 border px-1'
                : 'min-h-10 min-w-11 gap-1 border-2 px-1.5 text-xs',
              selected
                ? `${opt.active} ${compact ? '' : 'scale-105 ring-2 ring-offset-1 ' + opt.ring}`
                : `${opt.idle} opacity-80`,
            ].join(' ')}
          >
            <Icon
              className={compact ? 'h-3.5 w-3.5 shrink-0' : selected ? 'h-4 w-4 shrink-0' : 'h-3.5 w-3.5 shrink-0'}
              strokeWidth={selected ? 2.75 : 2}
              aria-hidden
            />
            {!compact ? (
              <span aria-hidden className={!selected ? 'hidden xl:inline' : ''}>
                {t(opt.shortKey)}
              </span>
            ) : null}
            {selected && !compact ? (
              <span
                className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-present shadow-sm ring-1 ring-black/10"
                aria-hidden
              >
                <Check className="h-2.5 w-2.5 text-present" strokeWidth={3} />
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
