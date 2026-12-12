import type { AttendanceStatus, Student } from '../types'

export function uniqueSorted(values: string[]) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b))
}

export function filterStudents(
  students: Student[],
  opts: {
    query?: string
    standard?: string
    room?: string
    village?: string
    active?: 'all' | 'active' | 'inactive'
  },
) {
  const q = opts.query?.trim().toLowerCase() ?? ''
  return students.filter((s) => {
    if (opts.active === 'active' && !s.active) return false
    if (opts.active === 'inactive' && s.active) return false
    if (opts.standard && opts.standard !== 'all' && s.standard !== opts.standard) return false
    if (opts.room && opts.room !== 'all' && s.roomNo !== opts.room) return false
    if (opts.village && opts.village !== 'all' && s.village !== opts.village) return false
    if (!q) return true
    return [s.name, s.standard, s.roomNo, s.village, s.parentPhone, s.parentName, s.rollNo ?? '']
      .join(' ')
      .toLowerCase()
      .includes(q)
  })
}

export function countUnmarked(
  marks: Record<string, { status: AttendanceStatus }>,
  studentIds: string[],
) {
  return studentIds.filter((id) => !marks[id]?.status).length
}
