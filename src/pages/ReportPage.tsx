import { CheckCircle2, FileSpreadsheet, Percent, UserRoundX, Users, Clock3 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import * as XLSX from 'xlsx'
import { MiniBars } from '../components/home/MiniBars'
import { StatTile } from '../components/home/StatTile'
import { PageHeader } from '../components/layout/PageHeader'
import { PullToRefresh } from '../components/mobile/PullToRefresh'
import { StudentFiltersBar } from '../components/students/StudentFiltersBar'
import { useAttendanceCache } from '../contexts/AttendanceCacheContext'
import { useStudentsContext } from '../contexts/StudentsContext'
import { useToast } from '../contexts/ToastContext'
import {
  averageStudentPercent,
  buildMonthTrend,
  buildStudentReports,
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
import type { AttendanceDay } from '../types'

export function ReportPage() {
  const { activeStudents, loading: studentsLoading, refresh: refreshStudents } = useStudentsContext()
  const { version, getMonth, invalidate } = useAttendanceCache()
  const { toast } = useToast()
  const [monthValue, setMonthValue] = useState(currentYearMonth())
  const [standard, setStandard] = useState('all')
  const [room, setRoom] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [monthDays, setMonthDays] = useState<AttendanceDay[]>([])
  const loadedMonthRef = useRef<string | null>(null)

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

  useEffect(() => {
    let cancelled = false
    async function load() {
      const monthChanged = loadedMonthRef.current !== monthValue
      if (monthChanged || loadedMonthRef.current === null) setLoading(true)
      setError(null)
      try {
        const { year, monthIndex } = parseYearMonth(monthValue)
        const ids = monthDateIds(year, monthIndex)
        const days = await getMonth(ids[0]!, ids[ids.length - 1]!)
        if (cancelled) return
        setMonthDays(days)
        loadedMonthRef.current = monthValue
      } catch (err) {
        if (!cancelled) {
          setMonthDays([])
          setError(friendlyError(err, 'Could not load report'))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    if (!studentsLoading) void load()
    return () => {
      cancelled = true
    }
  }, [monthValue, studentsLoading, getMonth, version])

  const daysTaken = monthDays.length
  const filteredIds = useMemo(() => students.map((s) => s.id), [students])
  const trendStats = useMemo(
    () => buildMonthTrend(monthDays, filteredIds, 0, 31),
    [monthDays, filteredIds],
  )
  const dailyTrend = trendStats.trend
  const totals = trendStats.totals
  const rows = useMemo(
    () => buildStudentReports(monthDays, students),
    [monthDays, students],
  )
  const avg = useMemo(() => averageStudentPercent(rows), [rows])
  const { year, monthIndex } = parseYearMonth(monthValue)

  async function handlePullRefresh() {
    invalidate()
    await refreshStudents({ silent: true })
  }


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
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <PullToRefresh onRefresh={handlePullRefresh}>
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

        <div className="mb-2 rounded-xl border border-line bg-white p-1.5 shadow-card sm:mb-4 sm:rounded-2xl sm:p-4">
          <div className="flex flex-col gap-1 sm:gap-2">
            <label className="block sm:max-w-xs">
              <span className="label hidden sm:block">Month</span>
              <input
                type="month"
                aria-label="Month"
                className="input !rounded-lg !py-1.5 !text-xs sm:!rounded-xl sm:!py-2.5 sm:!text-sm"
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
        </div>

        {loading || studentsLoading ? (
          <SkeletonCards count={4} />
        ) : error ? (
          <EmptyState title="Could not load report" message={error} />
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
            <div className="mb-2 grid grid-cols-3 gap-1.5 sm:mb-4 sm:grid-cols-2 sm:gap-3 lg:grid-cols-5">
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

            <div className="card mb-2 p-3 sm:mb-4 sm:p-5">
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

            <div className="mb-2 card overflow-hidden sm:mb-4 lg:hidden">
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
      </PullToRefresh>
    </div>
  )
}
