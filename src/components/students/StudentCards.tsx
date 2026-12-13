import { MapPin, MoreVertical, Phone } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Student } from '../../types'
import { StudentAvatar } from './StudentAvatar'
import { StudentStatusPill } from './StudentStatusPill'

const MENU_WIDTH = 144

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
  const buttonRefs = useRef(new Map<string, HTMLButtonElement | null>())
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null)

  useLayoutEffect(() => {
    if (!rowMenuId) {
      setMenuPos(null)
      return
    }
    const btn = buttonRefs.current.get(rowMenuId)
    if (!btn) {
      setMenuPos(null)
      return
    }
    const rect = btn.getBoundingClientRect()
    const menuHeight = 132
    const spaceBelow = window.innerHeight - rect.bottom
    const openUp = spaceBelow < menuHeight + 8
    const top = openUp ? Math.max(8, rect.top - menuHeight - 4) : rect.bottom + 4
    const left = Math.min(
      window.innerWidth - MENU_WIDTH - 8,
      Math.max(8, rect.right - MENU_WIDTH),
    )
    setMenuPos({ top, left })
  }, [rowMenuId, students])

  useEffect(() => {
    if (!rowMenuId) return
    const close = () => onRowMenuToggle(rowMenuId)
    const onScroll = () => onRowMenuToggle(rowMenuId)
    window.addEventListener('resize', close)
    // Close on any scroll so the fixed menu does not float off the row
    window.addEventListener('scroll', onScroll, true)
    return () => {
      window.removeEventListener('resize', close)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [rowMenuId, onRowMenuToggle])

  const openStudent = students.find((s) => s.id === rowMenuId) ?? null

  return (
    <div className="space-y-1">
      {students.map((student, idx) => (
        <div key={student.id} className="card px-2.5 py-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
              onClick={() => onView(student)}
            >
              <StudentAvatar name={student.name} photoUrl={student.photoUrl} size="md" preview />
              <span className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">
                <span className="mr-1 text-ink-muted">{rangeStart + idx}.</span>
                {student.name}
              </p>
              <p className="truncate text-[0.7rem] text-ink-muted">
                {[
                  student.standard ? `Std ${student.standard}` : null,
                  student.roomNo ? `Rm ${student.roomNo}` : null,
                ]
                  .filter(Boolean)
                  .join(' · ') || 'No std/room'}
                <span className="mx-1 text-line">·</span>
                <Phone className="mr-0.5 inline h-3 w-3" />
                {student.parentPhone}
                <span className="mx-1 text-line">·</span>
                <MapPin className="mr-0.5 inline h-3 w-3" />
                {student.village}
              </p>
              </span>
            </button>
            <div className="flex shrink-0 items-center gap-1">
              <StudentStatusPill active={student.active} />
              <button
                type="button"
                ref={(el) => {
                  buttonRefs.current.set(student.id, el)
                }}
                className="btn-ghost btn-sm !min-h-8 !px-1.5"
                aria-label="Actions"
                aria-expanded={rowMenuId === student.id}
                onClick={(e) => {
                  e.stopPropagation()
                  onRowMenuToggle(student.id)
                }}
              >
                <MoreVertical className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ))}

      {openStudent && menuPos
        ? createPortal(
            <div
              className="fixed z-[80] w-36 rounded-xl border border-line bg-white p-1 shadow-card"
              style={{ top: menuPos.top, left: menuPos.left }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-page"
                onClick={() => onView(openStudent)}
              >
                View
              </button>
              <button
                type="button"
                className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-page"
                onClick={() => onEdit(openStudent)}
              >
                Edit
              </button>
              <button
                type="button"
                className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-page"
                onClick={() => onToggleActive(openStudent)}
              >
                {openStudent.active ? 'Deactivate' : 'Activate'}
              </button>
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}
