import { CheckCircle2, FileSpreadsheet, Percent, UserRoundX, Users, Clock3 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import * as XLSX from 'xlsx'
import { MiniBars } from '../components/home/MiniBars'
import { StatTile } from '../components/home/StatTile'
import { PageHeader } from '../components/layout/PageHeader'
import { StudentFiltersBar } from '../components/students/StudentFiltersBar'
import { useAttendanceCache } from '../contexts/AttendanceCacheContext'
import { useStudentsContext } from '../contexts/StudentsContext'
import { useToast } from '../contexts/ToastContext'
import {
  averageStudentPercent,
  buildMonthTrend,
  buildStudentReports,
  type StudentReportRow,
} from '../lib/attendanceStats'
import {
  currentYearMonth,
  formatMonthLabel,
  monthDateIds,
  parseYearMonth,
} from '../lib/dates'
import { friendlyError } from '../lib/errors'
import { filterStudents, uniqueSorted } from '../lib/filters'
import { Button } from '../ui/Button'
import { EmptyState } from '../ui/EmptyState'
import { SkeletonCards } from '../ui/Skeleton'

export function ReportPage() {
  const { activeStudents, loading: studentsLoading } = useStudentsContext()
  const { version, getMonth } = useAttendanceCache()
  const { toast } = useToast()
  const [monthValue, setMonthValue] = useState(currentYearMonth())
  const [standard, setStandard] = useState('all')
  const [room, setRoom] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [rows, setRows] = useState<StudentReportRow[]>([])
  const [daysTaken, setDaysTaken] = useState(0)
  const [dailyTrend, setDailyTrend] = useState<{ label: string; pct: number }[]>([])
  const [totals, setTotals] = useState({ present: 0, absent: 0, leave: 0 })

  const students = useMemo(
    () => filterStudents(activeStudents, { standard, room, active: 'active' }),
    [activeStudents, standard, room],
  )
  const standards = useMemo(
    () => uniqueSorted(activeStudents.map((s) => s.standard)),
    [activeStudents],
  )
  const rooms = useMemo(
    () => uniqueSorted(activeStudents.map((s) => s.roomNo)),
    [activeStudents],
  )
  const studentIdsKey = useMemo(() => students.map((s) => s.id).join('|'), [students])

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const { year, monthIndex } = parseYearMonth(monthValue)
        const ids = monthDateIds(year, monthIndex)
        const days = await getMonth(ids[0]!, ids[ids.length - 1]!)
        if (cancelled) return
        setDaysTaken(days.length)

        const studentIds = students.map((s) => s.id)
        const trendStats = buildMonthTrend(days, studentIds, 0, 31)
        setDailyTrend(trendStats.trend)
        setTotals(trendStats.totals)
        setRows(buildStudentReports(days, students))
      } catch (err) {
        if (!cancelled) setError(friendlyError(err, 'Could not load report'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    if (!studentsLoading) void load()
    return () => {
      cancelled = true
    }
  }, [monthValue, studentIdsKey, students, studentsLoading, getMonth, version])

  const avg = useMemo(() => averageStudentPercent(rows), [rows])
  const { year, monthIndex } = parseYearMonth(monthValue)

  function exportExcel() {
    if (!rows.length) {
      toast('Nothing to export', 'info')
      return
    }
    const sheet = XLSX.utils.json_to_sheet(
      rows.map((r) => ({
        name: r.name,
        standard: r.standard,
        roomNo: r.roomNo,
        present: r.present,
        absent: r.absent,
        leave: r.leave,
        markedDays: r.markedDays,
        percent: r.percent,
      })),
    )
    const book = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(book, sheet, 'Report')
    XLSX.writeFile(book, `attendance-${monthValue}.xlsx`)
    toast('Excel exported', 'success')
  }

  function shareWhatsApp() {
    if (!daysTaken) {
      toast('No attendance data for this month', 'info')
      return
    }
    const lines = [
      `Gurukul Naranpar — ${formatMonthLabel(year, monthIndex)}`,
      `Days recorded: ${daysTaken}`,
      `Average: ${avg ?? 0}%`,
      `Present marks: ${totals.present}`,
      `Absent marks: ${totals.absent}`,
      `Leave marks: ${totals.leave}`,
      '',
      ...rows.slice(0, 20).map((r) => `${r.name}: ${r.percent}%`),
    ]
    window.open(`https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener')
  }

  return (
    <div className="page-scroll">
      <div className="page-inner">
        <PageHeader
          title="Report"
          subtitle={formatMonthLabel(year, monthIndex)}
          actions={
            <>
              <Button variant="secondary" size="sm" onClick={exportExcel} disabled={!rows.length}>
                <FileSpreadsheet className="h-4 w-4" /> Excel
              </Button>
              <Button variant="secondary" size="sm" onClick={shareWhatsApp}>
                WhatsApp
              </Button>
            </>
          }
        />

        <div className="card mb-4 space-y-2 p-3 sm:p-4">
          <label className="block sm:max-w-xs">
            <span className="label">Month</span>
            <input
              type="month"
              className="input"
              value={monthValue}
              onChange={(e) => setMonthValue(e.target.value)}
            />
          </label>
          <StudentFiltersBar
            value={{ query: '', standard, room }}
            onChange={(next) => {
              if (next.standard !== undefined) setStandard(next.standard)
              if (next.room !== undefined) setRoom(next.room)
            }}
            standards={standards}
            rooms={rooms}
            hideSearch
          />
        </div>

        {error ? <p className="mb-3 text-sm text-absent">{error}</p> : null}

        {loading || studentsLoading ? (
          <SkeletonCards count={4} />
        ) : !daysTaken ? (
          <EmptyState
            title="No attendance this month"
            message="Save daily attendance to generate this report."
            action={
              <Link to="/attendance" className="btn-primary">
                Take Attendance
              </Link>
            }
          />
        ) : (
          <>
            <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
              <StatTile label="Students" value={students.length} tone="brand" icon={<Users className="h-4 w-4" />} />
              <StatTile
                label="Average %"
                value={avg === null ? '—' : `${avg}%`}
                tone="pending"
                icon={<Percent className="h-4 w-4" />}
              />
              <StatTile label="Present" value={totals.present} tone="present" icon={<CheckCircle2 className="h-4 w-4" />} />
              <StatTile label="Absent" value={totals.absent} tone="absent" icon={<UserRoundX className="h-4 w-4" />} />
              <StatTile label="Leave" value={totals.leave} tone="leave" icon={<Clock3 className="h-4 w-4" />} />
            </div>

            <div className="card mb-4 p-4 sm:p-5">
              <h2 className="mb-3 text-sm font-semibold text-ink">Daily attendance trend</h2>
              {dailyTrend.length ? (
                <MiniBars
                  values={dailyTrend.map((d) => d.pct)}
                  labels={dailyTrend.map((d) => d.label)}
                />
              ) : (
                <p className="text-sm text-ink-muted">No daily points.</p>
              )}
            </div>

            <div className="mb-4 card overflow-hidden lg:hidden">
              <div className="border-b border-line px-4 py-3 text-sm font-semibold text-ink">
                Student-wise summary
              </div>
              <div className="max-h-80 overflow-auto">
                {rows.map((row) => (
                  <div
                    key={row.id}
                    className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5 last:border-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{row.name}</p>
                      <p className="text-xs text-ink-muted">
                        Std {row.standard} · Room {row.roomNo} · {row.present}P/{row.absent}A/
                        {row.leave}L
                      </p>
                    </div>
                    <span
                      className={`text-sm font-bold tabular-nums ${
                        row.percent >= 90 ? 'text-present' : 'text-leave'
                      }`}
                    >
                      {row.percent}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-card lg:block">
              <div className="border-b border-line px-4 py-3 text-sm font-semibold text-ink">
                Student-wise summary
              </div>
              <div className="max-h-[min(480px,50dvh)] overflow-auto">
                <table className="w-full text-left text-sm">
                  <thead className="sticky top-0 bg-brand-light/50 text-[0.65rem] font-bold uppercase tracking-wide text-ink-muted">
                    <tr>
                      <th className="px-3 py-2.5">Name</th>
                      <th className="px-3 py-2.5">Std</th>
                      <th className="px-3 py-2.5">Present</th>
                      <th className="px-3 py-2.5">Absent</th>
                      <th className="px-3 py-2.5">Leave</th>
                      <th className="px-3 py-2.5">%</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.id} className="border-t border-line">
                        <td className="px-3 py-2 font-semibold">{row.name}</td>
                        <td className="px-3 py-2">{row.standard}</td>
                        <td className="px-3 py-2 text-present">{row.present}</td>
                        <td className="px-3 py-2 text-absent">{row.absent}</td>
                        <td className="px-3 py-2 text-leave">{row.leave}</td>
                        <td className="px-3 py-2 font-bold">{row.percent}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
