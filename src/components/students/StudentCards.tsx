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
    <div className="space-y-1">
      {students.map((student, idx) => (
        <div key={student.id} className="card relative px-2.5 py-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="min-w-0 flex-1 text-left"
              onClick={() => onView(student)}
            >
              <p className="truncate text-sm font-semibold text-ink">
                <span className="mr-1 text-ink-muted">{rangeStart + idx}.</span>
                {student.name}
              </p>
              <p className="truncate text-[0.7rem] text-ink-muted">
                Std {student.standard} · Rm {student.roomNo}
                <span className="mx-1 text-line">·</span>
                <Phone className="mr-0.5 inline h-3 w-3" />
                {student.parentPhone}
                <span className="mx-1 text-line">·</span>
                <MapPin className="mr-0.5 inline h-3 w-3" />
                {student.village}
              </p>
            </button>
            <div className="flex shrink-0 items-center gap-1">
              <StudentStatusPill active={student.active} />
              <button
                type="button"
                className="btn-ghost btn-sm !min-h-8 !px-1.5"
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
              className="absolute right-2 top-10 z-10 w-36 rounded-xl border border-line bg-white p-1 shadow-card"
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
