import { MapPin, MoreVertical, Phone } from 'lucide-react'
import type { Student } from '../../types'
import { StudentStatusPill } from './StudentStatusPill'

export function StudentCards({
  students,
  rangeStart,
  rowMenuId,
  onRowMenuToggle,
  onView,
  onEdit,
  onToggleActive,
}: {
  students: Student[]
  rangeStart: number
  rowMenuId: string | null
  onRowMenuToggle: (id: string) => void
  onView: (student: Student) => void
  onEdit: (student: Student) => void
  onToggleActive: (student: Student) => void
}) {
  return (
    <div className="space-y-2 lg:hidden">
      {students.map((student, idx) => (
        <div key={student.id} className="card relative p-3">
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              className="min-w-0 flex-1 text-left"
              onClick={() => onView(student)}
            >
              <p className="truncate font-semibold text-ink">
                <span className="mr-1.5 text-ink-muted">{rangeStart + idx}.</span>
                {student.name}
              </p>
              <p className="text-xs text-ink-muted">
                Std {student.standard} · Room {student.roomNo}
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs text-ink-muted">
                <Phone className="h-3 w-3" /> {student.parentPhone}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-muted">
                <MapPin className="h-3 w-3" /> {student.village}
              </p>
            </button>
            <div className="flex shrink-0 flex-col items-end gap-2">
              <StudentStatusPill active={student.active} />
              <button
                type="button"
                className="btn-ghost btn-sm !min-h-10 !px-2"
                aria-label="Actions"
                onClick={(e) => {
                  e.stopPropagation()
                  onRowMenuToggle(student.id)
                }}
              >
                <MoreVertical className="h-4 w-4" />
              </button>
            </div>
          </div>
          {rowMenuId === student.id ? (
            <div
              className="absolute right-3 top-14 z-10 w-40 rounded-xl border border-line bg-white p-1 shadow-card"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-page"
                onClick={() => onView(student)}
              >
                View
              </button>
              <button
                type="button"
                className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-page"
                onClick={() => onEdit(student)}
              >
                Edit
              </button>
              <button
                type="button"
                className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-page"
                onClick={() => onToggleActive(student)}
              >
                {student.active ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          ) : null}
        </div>
      ))}
    </div>
  )
}
