import type { AttendanceStatus, Student } from '../../types'
import { StatusButtons } from './StatusButtons'

export function AttendanceRow({
  student,
  index,
  status,
  canEdit,
  isDesktop,
  onChange,
}: {
  student: Student
  index: number
  status?: AttendanceStatus
  canEdit: boolean
  isDesktop: boolean
  onChange: (status: AttendanceStatus) => void
}) {
  if (isDesktop) {
    return (
      <div
        className={[
          'grid h-full grid-cols-[48px_minmax(0,1.5fr)_72px_72px_minmax(0,1fr)_168px] items-center gap-2 border-b border-line px-4 text-sm',
          index % 2 === 1 ? 'bg-page/60' : 'bg-white',
        ].join(' ')}
      >
        <span className="tabular-nums text-ink-muted">{index + 1}</span>
        <p className="truncate font-semibold text-ink">{student.name}</p>
        <span className="text-ink-muted">{student.standard}</span>
        <span className="text-ink-muted">{student.roomNo}</span>
        <span className="truncate text-ink-muted">{student.village}</span>
        <StatusButtons value={status} onChange={onChange} compact disabled={!canEdit} />
      </div>
    )
  }

  return (
    <div className="flex h-full items-center gap-3 border-b border-line bg-white px-3">
      <span className="w-6 shrink-0 text-center text-xs tabular-nums text-ink-muted">
        {index + 1}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">{student.name}</p>
        <p className="truncate text-xs text-ink-muted">
          Std {student.standard} · Room {student.roomNo} · {student.village}
        </p>
      </div>
      <StatusButtons value={status} onChange={onChange} disabled={!canEdit} />
    </div>
  )
}
