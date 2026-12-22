import { NotebookPen } from 'lucide-react'
import type { AttendanceStatus, Student } from '../../types'
import { StudentAvatar } from '../students/StudentAvatar'
import { StatusButtons } from './StatusButtons'
import { useLocale } from '../../i18n/LocaleContext'

export function AttendanceRow({
  student,
  index,
  status,
  remark,
  canEdit,
  isDesktop,
  remarkActive,
  onChange,
  onEditRemark,
}: {
  student: Student
  index: number
  status?: AttendanceStatus
  remark?: string
  canEdit: boolean
  isDesktop: boolean
  remarkActive?: boolean
  onChange: (status: AttendanceStatus) => void
  onEditRemark?: () => void
}) {
  const { t } = useLocale()
  const showRemark = status === 'A' || status === 'L'
  const remarkText = remark?.trim()
  const meta =
    [student.standard ? student.standard : null, student.roomNo ? `R${student.roomNo}` : null]
      .filter(Boolean)
      .join(' · ') || student.village

  const remarkBtn =
    showRemark && canEdit ? (
      <button
        type="button"
        className={[
          'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition',
          remarkText || remarkActive
            ? 'bg-brand-light text-brand'
            : 'text-ink-muted hover:bg-brand-light/70 hover:text-brand',
        ].join(' ')}
        aria-label={t('attendance.remarkEditAria', { name: student.name })}
        aria-pressed={Boolean(remarkActive)}
        title={remarkText || t('attendance.remarkAdd')}
        onClick={(e) => {
          e.stopPropagation()
          onEditRemark?.()
        }}
      >
        <NotebookPen className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden />
      </button>
    ) : null

  const rowTone = remarkActive
    ? 'bg-brand-light/50'
    : index % 2 === 1
      ? isDesktop
        ? 'bg-page/60'
        : 'bg-white'
      : 'bg-white'

  if (isDesktop) {
    return (
      <div
        className={[
          'grid h-full grid-cols-[40px_48px_minmax(0,1.5fr)_72px_72px_minmax(0,1fr)_168px] items-center gap-2 overflow-hidden border-b border-line px-4 text-sm',
          rowTone,
        ].join(' ')}
      >
        <span className="tabular-nums text-ink-muted">{index + 1}</span>
        <StudentAvatar name={student.name} photoUrl={student.photoUrl} size="md" preview />
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-1">
            <p className="truncate font-semibold text-ink">{student.name}</p>
            {remarkBtn}
          </div>
          {showRemark && remarkText ? (
            canEdit ? (
              <button
                type="button"
                className="max-w-full truncate text-left text-[0.68rem] leading-tight text-brand"
                onClick={(e) => {
                  e.stopPropagation()
                  onEditRemark?.()
                }}
              >
                {remarkText}
              </button>
            ) : (
              <p className="truncate text-[0.68rem] leading-tight text-ink-muted">{remarkText}</p>
            )
          ) : null}
        </div>
        <span className="text-ink-muted">{student.standard || '—'}</span>
        <span className="text-ink-muted">{student.roomNo || '—'}</span>
        <span className="truncate text-ink-muted">{student.village}</span>
        <StatusButtons value={status} onChange={onChange} compact disabled={!canEdit} />
      </div>
    )
  }

  return (
    <div className={`flex h-full items-center gap-2 overflow-hidden border-b border-line px-2.5 ${rowTone}`}>
      <span className="w-5 shrink-0 text-center text-[0.7rem] tabular-nums text-ink-muted">
        {index + 1}
      </span>
      <StudentAvatar name={student.name} photoUrl={student.photoUrl} size="md" preview />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[0.8125rem] font-semibold leading-tight text-ink">
          {student.name}
        </p>
        <div className="mt-0.5 flex min-w-0 items-center gap-1">
          <p className="min-w-0 truncate text-[0.68rem] leading-tight text-ink-muted">
            {remarkText ? `${meta} · ${remarkText}` : meta}
          </p>
          {remarkBtn}
        </div>
      </div>
      <StatusButtons value={status} onChange={onChange} compact disabled={!canEdit} />
    </div>
  )
}
