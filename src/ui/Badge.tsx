import type { AttendanceStatus } from '../types'

const attendanceClass: Record<AttendanceStatus | 'U', string> = {
  P: 'bg-present/10 text-present',
  A: 'bg-absent/10 text-absent',
  L: 'bg-leave/10 text-leave',
  U: 'bg-unmarked/15 text-ink-muted',
}

const statusName: Record<AttendanceStatus | 'U', string> = {
  P: 'Present',
  A: 'Absent',
  L: 'Leave',
  U: 'Unmarked',
}

export function StatusBadge({
  status,
  label,
}: {
  status: AttendanceStatus | 'U'
  label: string
}) {
  return (
    <span
      aria-label={/[A-Za-z]/.test(label) ? label : `${label} ${statusName[status]}`}
      className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[0.65rem] font-bold tabular-nums sm:h-auto sm:min-w-0 sm:px-2.5 sm:py-1 sm:text-xs sm:font-semibold ${attendanceClass[status]}`}
    >
      {label}
    </span>
  )
}
