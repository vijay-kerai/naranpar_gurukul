import { CheckCircle2, Eye, MapPin, Pencil, Phone, UserX } from 'lucide-react'
import type { ReactNode } from 'react'
import { useLocale } from '../../i18n/LocaleContext'
import type { Student } from '../../types'
import { StudentActionIcon } from './StudentActionIcon'
import { StudentAvatar } from './StudentAvatar'
import { StudentStatusPill } from './StudentStatusPill'

export function StudentTable({
  students,
  rangeStart,
  onView,
  onEdit,
  onToggleActive,
  footer,
}: {
  students: Student[]
  rangeStart: number
  onView: (student: Student) => void
  onEdit: (student: Student) => void
  onToggleActive: (student: Student) => void
  footer?: ReactNode
}) {
  const { t } = useLocale()
  const emDash = t('common.emDash')

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card">
      <div data-scroll-root="" className="min-h-0 flex-1 overflow-auto overscroll-contain">
        <table className="w-full min-w-[880px] border-collapse text-left text-sm">
          <thead className="sticky top-0 z-10 bg-brand-light/60 text-[0.65rem] font-bold uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="px-3 py-3">{t('students.colIndex')}</th>
              <th className="px-3 py-3">{t('students.colName')}</th>
              <th className="px-3 py-3">{t('students.colStd')}</th>
              <th className="px-3 py-3">{t('students.colRoom')}</th>
              <th className="px-3 py-3">{t('students.colPhone')}</th>
              <th className="px-3 py-3">{t('students.colVillage')}</th>
              <th className="px-3 py-3">{t('students.colStatus')}</th>
              <th className="px-3 py-3">{t('students.colActions')}</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student, idx) => (
              <tr
                key={student.id}
                className={[
                  'border-t border-line transition hover:bg-brand-light/20',
                  idx % 2 === 1 ? 'bg-page/50' : 'bg-white',
                ].join(' ')}
              >
                <td className="px-3 py-3 tabular-nums text-ink-muted">{rangeStart + idx}</td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2.5">
                    <StudentAvatar name={student.name} photoUrl={student.photoUrl} size="md" preview />
                    <span className="font-semibold text-ink">{student.name}</span>
                  </div>
                </td>
                <td className="px-3 py-3 text-ink-muted">{student.standard || emDash}</td>
                <td className="px-3 py-3 text-ink-muted">{student.roomNo || emDash}</td>
                <td className="px-3 py-3">
                  <span className="inline-flex items-center gap-1.5 text-ink-muted">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-brand" />
                    <span className="tabular-nums">{student.parentPhone}</span>
                  </span>
                </td>
                <td className="px-3 py-3">
                  <span className="inline-flex items-center gap-1.5 text-ink-muted">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-brand" />
                    {student.village}
                  </span>
                </td>
                <td className="px-3 py-3">
                  <StudentStatusPill active={student.active} />
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-1.5">
                    <StudentActionIcon
                      label={t('students.view')}
                      tone="neutral"
                      onClick={() => onView(student)}
                    >
                      <Eye className="h-4 w-4" />
                    </StudentActionIcon>
                    <StudentActionIcon
                      label={t('students.edit')}
                      tone="brand"
                      onClick={() => onEdit(student)}
                    >
                      <Pencil className="h-4 w-4" />
                    </StudentActionIcon>
                    <StudentActionIcon
                      label={student.active ? t('students.deactivate') : t('students.activate')}
                      tone="danger"
                      onClick={() => onToggleActive(student)}
                    >
                      {student.active ? (
                        <UserX className="h-4 w-4" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                    </StudentActionIcon>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {footer}
      </div>
    </div>
  )
}