import type { AttendanceStatus } from '../types'

const attendanceClass: Record<AttendanceStatus | 'U', string> = {
  P: 'bg-present/10 text-present',
  A: 'bg-absent/10 text-absent',
  L: 'bg-leave/10 text-leave',
  U: 'bg-unmarked/15 text-ink-muted',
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
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${attendanceClass[status]}`}
    >
      {label}
    </span>
  )
}
