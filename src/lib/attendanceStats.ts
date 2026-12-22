import { summarizeMarks } from '../services/attendance'
import type { AttendanceDay, AttendanceStatus, Student } from '../types'

interface TrendPoint {
  label: string
  pct: number
}

interface MonthTrendStats {
  avg: number | null
  trend: TrendPoint[]
  recent: AttendanceDay[]
  daysRecorded: number
  totals: { present: number; absent: number; leave: number }
}

export interface StudentReportRow {
  id: string
  name: string
  photoUrl?: string
  parentPhone?: string
  standard: string
  roomNo: string
  present: number
  absent: number
  leave: number
  markedDays: number
  percent: number
}

export function buildMonthTrend(
  days: AttendanceDay[],
  studentIds: string[],
  recentLimit = 5,
  trendLimit = 7,
): MonthTrendStats {
  if (!days.length || !studentIds.length) {
    return {
      avg: null,
      trend: [],
      recent: [],
      daysRecorded: 0,
      totals: { present: 0, absent: 0, leave: 0 },
    }
  }

  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date))
  let present = 0
  let absent = 0
  let leave = 0
  let marked = 0

  const allPoints = sorted.map((d) => {
    const s = summarizeMarks(d.marks, studentIds)
    present += s.present
    absent += s.absent
    leave += s.leave
    const m = s.present + s.absent + s.leave
    marked += m
    return {
      label: d.date.slice(8),
      pct: m ? Math.round((s.present / m) * 100) : 0,
    }
  })

  const trend = allPoints.slice(-trendLimit)
  const avg = marked ? Math.round((present / marked) * 100) : null
  const recent = [...days].sort((a, b) => b.date.localeCompare(a.date)).slice(0, recentLimit)

  return {
    avg,
    trend,
    recent,
    daysRecorded: days.length,
    totals: { present, absent, leave },
  }
}

export function buildStudentReports(
  days: AttendanceDay[],
  students: Student[],
): StudentReportRow[] {
  const report: StudentReportRow[] = students.map((student) => {
    let p = 0
    let a = 0
    let l = 0
    let markedDays = 0
    for (const day of days) {
      const mark = day.marks[student.id]
      if (!mark) continue
      markedDays += 1
      if (mark.status === 'P') p += 1
      if (mark.status === 'A') a += 1
      if (mark.status === 'L') l += 1
    }
    return {
      id: student.id,
      name: student.name,
      photoUrl: student.photoUrl,
      parentPhone: student.parentPhone,
      standard: student.standard,
      roomNo: student.roomNo,
      present: p,
      absent: a,
      leave: l,
      markedDays,
      percent: markedDays ? Math.round((p / markedDays) * 100) : 0,
    }
  })
  report.sort((a, b) => b.percent - a.percent || a.name.localeCompare(b.name))
  return report
}

export function averageStudentPercent(rows: StudentReportRow[]): number | null {
  const withData = rows.filter((r) => r.markedDays > 0)
  if (!withData.length) return null
  return Math.round(withData.reduce((sum, r) => sum + r.percent, 0) / withData.length)
}


export interface StudentDayRow {
  date: string
  status: AttendanceStatus | null
  remark?: string
}

export function buildStudentDayReport(days: AttendanceDay[], studentId: string) {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date))
  let present = 0
  let absent = 0
  let leave = 0
  let unmarked = 0
  const dayRows: StudentDayRow[] = sorted.map((d) => {
    const mark = d.marks[studentId]
    const status = mark?.status ?? null
    if (status === 'P') present += 1
    else if (status === 'A') absent += 1
    else if (status === 'L') leave += 1
    else unmarked += 1
    const remark =
      (status === 'A' || status === 'L') && mark?.remark?.trim()
        ? mark.remark.trim()
        : undefined
    return remark ? { date: d.date, status, remark } : { date: d.date, status }
  })
  const markedDays = present + absent + leave
  return {
    dayRows,
    present,
    absent,
    leave,
    unmarked,
    markedDays,
    percent: markedDays ? Math.round((present / markedDays) * 100) : 0,
  }
}
