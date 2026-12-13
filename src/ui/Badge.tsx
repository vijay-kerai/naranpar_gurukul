import { useLocale } from '../i18n/LocaleContext'
import type { MessageKey } from '../i18n/locales/en'
import type { AttendanceStatus } from '../types'

const attendanceClass: Record<AttendanceStatus | 'U', string> = {
  P: 'bg-present/10 text-present',
  A: 'bg-absent/10 text-absent',
  L: 'bg-leave/10 text-leave',
  U: 'bg-unmarked/15 text-ink-muted',
}

const statusKey: Record<AttendanceStatus | 'U', MessageKey> = {
  P: 'status.present',
  A: 'status.absent',
  L: 'status.leave',
  U: 'status.unmarked',
}

export function StatusBadge({
  status,
  label,
}: {
  status: AttendanceStatus | 'U'
  label: string
}) {
  const { t } = useLocale()
  return (
    <span
      aria-label={/[A-Za-z\u0A80-\u0AFF\u0900-\u097F]/.test(label) ? label : `${label} ${t(statusKey[status])}`}
      className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[0.65rem] font-bold tabular-nums sm:h-auto sm:min-w-0 sm:px-2.5 sm:py-1 sm:text-xs sm:font-semibold ${attendanceClass[status]}`}
    >
      {label}
    </span>
  )
}
