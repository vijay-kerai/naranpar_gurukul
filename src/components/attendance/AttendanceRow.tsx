import type { AttendanceStatus, Student } from '../../types'
import { StudentAvatar } from '../students/StudentAvatar'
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
          'grid h-full grid-cols-[40px_48px_minmax(0,1.5fr)_72px_72px_minmax(0,1fr)_168px] items-center gap-2 border-b border-line px-4 text-sm',
          index % 2 === 1 ? 'bg-page/60' : 'bg-white',
        ].join(' ')}
      >
        <span className="tabular-nums text-ink-muted">{index + 1}</span>
        <StudentAvatar name={student.name} photoUrl={student.photoUrl} size="md" preview />
        <p className="truncate font-semibold text-ink">{student.name}</p>
        <span className="text-ink-muted">{student.standard || '—'}</span>
        <span className="text-ink-muted">{student.roomNo || '—'}</span>
        <span className="truncate text-ink-muted">{student.village}</span>
        <StatusButtons value={status} onChange={onChange} compact disabled={!canEdit} />
      </div>
    )
  }

  return (
    <div className="flex h-full items-center gap-2 border-b border-line bg-white px-2.5">
      <span className="w-5 shrink-0 text-center text-[0.7rem] tabular-nums text-ink-muted">
        {index + 1}
      </span>
      <StudentAvatar name={student.name} photoUrl={student.photoUrl} size="md" preview />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[0.8125rem] font-semibold leading-tight text-ink">
          {student.name}
        </p>
        <p className="truncate text-[0.68rem] leading-tight text-ink-muted">
          {[student.standard ? student.standard : null, student.roomNo ? `R${student.roomNo}` : null]
            .filter(Boolean)
            .join(' · ') || student.village}
        </p>
      </div>
      <StatusButtons value={status} onChange={onChange} compact disabled={!canEdit} />
    </div>
  )
}
