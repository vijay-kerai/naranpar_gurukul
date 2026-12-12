import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileBarChart2,
  UserRoundX,
  Users,
  UsersRound,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MiniBars } from '../components/home/MiniBars'
import { PullToRefresh } from '../components/mobile/PullToRefresh'
import { StatTile } from '../components/home/StatTile'
import { useAttendanceCache } from '../contexts/AttendanceCacheContext'
import { useStudentsContext } from '../contexts/StudentsContext'
import { useToast } from '../contexts/ToastContext'
import { buildMonthTrend } from '../lib/attendanceStats'
import {
  currentYearMonth,
  formatDisplayDate,
  formatMonthLabel,
  monthDateIds,
  parseYearMonth,
  toDateId,
} from '../lib/dates'
import { friendlyError } from '../lib/errors'
import { summarizeMarks } from '../services/attendance'
import { EmptyState } from '../ui/EmptyState'
import { SkeletonCards } from '../ui/Skeleton'
import type { AttendanceDay, AttendanceSummary } from '../types'

export function HomePage() {
  const { activeStudents, loading: studentsLoading, refresh: refreshStudents } = useStudentsContext()
  const { toast } = useToast()
  const { version, getDay, getMonth, invalidate } = useAttendanceCache()
  const [summary, setSummary] = useState<AttendanceSummary | null>(null)
  const [dayTaken, setDayTaken] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [monthDays, setMonthDays] = useState<AttendanceDay[]>([])
  const hasLoadedRef = useRef(false)
  const today = toDateId()
  const ids = useMemo(() => activeStudents.map((s) => s.id), [activeStudents])

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!hasLoadedRef.current) setLoading(true)
      setError(null)
      try {
        const { year, monthIndex } = parseYearMonth(currentYearMonth())
        const range = monthDateIds(year, monthIndex)
        const [day, days] = await Promise.all([
          getDay(today),
          getMonth(range[0]!, range[range.length - 1]!),
        ])
        if (cancelled) return
        setDayTaken(Boolean(day))
        setSummary(
          day
            ? summarizeMarks(day.marks, ids)
            : { present: 0, absent: 0, leave: 0, total: ids.length },
        )
        setMonthDays(days)
        hasLoadedRef.current = true
      } catch (err) {
        if (!cancelled) setError(friendlyError(err, 'Could not load dashboard'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    if (!studentsLoading) void load()
    return () => {
      cancelled = true
    }
  }, [ids, studentsLoading, today, getDay, getMonth, version])

  const unmarked = dayTaken
    ? Math.max(
        0,
        (summary?.total ?? 0) -
          ((summary?.present ?? 0) + (summary?.absent ?? 0) + (summary?.leave ?? 0)),
      )
    : ids.length

  const monthStats = useMemo(() => buildMonthTrend(monthDays, ids), [monthDays, ids])
  const { year, monthIndex } = parseYearMonth(currentYearMonth())
  const todayLabel = formatDisplayDate()

  async function handlePullRefresh() {
    invalidate()
    await refreshStudents({ silent: true })
  }


  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <PullToRefresh onRefresh={handlePullRefresh}>
      <div className="page-inner">
        <div className="mb-2 flex items-center justify-between gap-2 sm:mb-4 sm:items-start sm:gap-3">
          <div className="flex min-w-0 flex-1 items-baseline gap-2 sm:block">
            <h1 className="text-base font-bold tracking-tight text-ink sm:text-2xl">Home</h1>
            <p className="truncate text-xs text-ink-muted sm:mt-0.5 sm:text-sm">{todayLabel}</p>
          </div>
          <Link to="/attendance" className="btn-primary shrink-0 !px-2.5 !py-1.5 !text-xs sm:!px-4 sm:!py-2.5 sm:!text-sm">
            <span className="sm:hidden">{dayTaken ? 'Review' : 'Take'}</span>
            <span className="hidden sm:inline">
              {dayTaken ? 'Review Today’s Attendance' : 'Take Today’s Attendance'}
            </span>
            <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </Link>
        </div>

        {loading || studentsLoading ? (
          <SkeletonCards count={4} />
        ) : error ? (
          <EmptyState title="Could not load dashboard" message={error} />
        ) : activeStudents.length === 0 ? (
          <EmptyState
            title="No students yet"
            message="Add students to start taking attendance."
            action={
              <Link to="/students" className="btn-primary">
                Go to Students
              </Link>
            }
          />
        ) : (
          <>
            <div
              className={[
                'mb-2 overflow-hidden rounded-xl border p-3 shadow-card sm:mb-4 sm:rounded-2xl sm:p-5',
                dayTaken
                  ? 'border-present/25 bg-present/5'
                  : 'border-brand/25 bg-brand-light/70',
              ].join(' ')}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <p
                    className={[
                      'text-xs font-bold uppercase tracking-wider',
                      dayTaken ? 'text-present' : 'text-brand',
                    ].join(' ')}
                  >
                    Today
                  </p>
                  <p className="mt-1 text-xl font-bold text-ink sm:text-2xl">{todayLabel}</p>
                  <p className="mt-1.5 text-sm text-ink-muted">
                    {dayTaken
                      ? unmarked > 0
                        ? `Attendance saved · ${unmarked} unmarked remaining`
                        : 'Attendance completed for today'
                      : 'Attendance not taken yet'}
                  </p>
                </div>
                <Link
                  to="/attendance"
                  className={[
                    'inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-sm transition',
                    dayTaken
                      ? 'bg-present text-white hover:bg-present/90'
                      : 'bg-brand text-white hover:bg-brand-hover',
                  ].join(' ')}
                  aria-label="Open attendance"
                >
                  {dayTaken ? (
                    <CheckCircle2 className="h-6 w-6" />
                  ) : (
                    <CalendarDays className="h-6 w-6" />
                  )}
                </Link>
              </div>
            </div>

            <div className="mb-2 grid grid-cols-3 gap-1.5 sm:mb-4 sm:grid-cols-2 sm:gap-3 lg:grid-cols-5">
              <StatTile
                label="Active Students"
                value={activeStudents.length}
                tone="brand"
                icon={<Users className="h-4 w-4" />}
              />
              <StatTile
                label="Present"
                value={dayTaken ? (summary?.present ?? 0) : '—'}
                tone="present"
                icon={<CheckCircle2 className="h-4 w-4" />}
              />
              <StatTile
                label="Absent"
                value={dayTaken ? (summary?.absent ?? 0) : '—'}
                tone="absent"
                icon={<UserRoundX className="h-4 w-4" />}
              />
              <StatTile
                label="Leave"
                value={dayTaken ? (summary?.leave ?? 0) : '—'}
                tone="leave"
                icon={<Clock3 className="h-4 w-4" />}
              />
              <StatTile
                label={dayTaken ? 'Unmarked' : 'Pending'}
                value={unmarked}
                tone="pending"
                icon={<UsersRound className="h-4 w-4" />}
              />
            </div>

            <div className="mb-2 grid gap-2 sm:mb-4 sm:gap-4 lg:grid-cols-2">
              <div className="card p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-ink">
                      {formatMonthLabel(year, monthIndex)} trend
                    </h2>
                    <p className="text-xs text-ink-muted">
                      {monthStats.daysRecorded
                        ? `${monthStats.daysRecorded} day(s) recorded · last 7 shown`
                        : 'No days recorded yet'}
                    </p>
                  </div>
                </div>
                {monthStats.trend.length ? (
                  <>
                    <MiniBars
                      values={monthStats.trend.map((t) => t.pct)}
                      labels={monthStats.trend.map((t) => t.label)}
                    />
                    <div className="mt-3 flex items-center justify-between rounded-xl bg-page px-3 py-2.5">
                      <span className="text-sm text-ink-muted">Month average</span>
                      <strong className="text-base text-ink">
                        {monthStats.avg === null ? '—' : `${monthStats.avg}%`}
                      </strong>
                    </div>
                  </>
                ) : (
                  <EmptyState
                    title="No attendance yet this month"
                    message="Take today’s attendance to start building the monthly trend."
                    action={
                      <Link to="/attendance" className="btn-primary btn-sm">
                        Take Attendance
                      </Link>
                    }
                  />
                )}
              </div>

              <div className="card p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-ink">Recent attendance</h2>
                  <Link to="/report" className="text-xs font-semibold text-brand hover:underline">
                    Full report
                  </Link>
                </div>
                {monthStats.recent.length ? (
                  <ul className="divide-y divide-line">
                    {monthStats.recent.map((d) => {
                      const s = summarizeMarks(d.marks, ids)
                      const label = formatDisplayDate(new Date(`${d.date}T00:00:00`))
                      return (
                        <li key={d.id}>
                          <Link
                            to={`/attendance?date=${d.date}`}
                            className="flex items-center justify-between gap-3 py-3 transition hover:bg-page/80"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-ink">{label}</p>
                              <p className="text-xs text-ink-muted">{d.date}</p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5 text-xs font-semibold">
                              <span className="rounded-md bg-present/10 px-1.5 py-0.5 text-present">
                                {s.present}P
                              </span>
                              <span className="rounded-md bg-absent/10 px-1.5 py-0.5 text-absent">
                                {s.absent}A
                              </span>
                              <span className="rounded-md bg-leave/10 px-1.5 py-0.5 text-leave">
                                {s.leave}L
                              </span>
                            </div>
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <div className="rounded-xl bg-page px-4 py-8 text-center text-sm text-ink-muted">
                    No saved days yet.
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Link
                to="/students"
                className="card flex min-h-14 items-center justify-between gap-3 px-4 py-3.5 transition hover:border-brand/30 hover:bg-brand-light/40"
              >
                <span className="flex items-center gap-3 font-semibold text-ink">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
                    <Users className="h-5 w-5" />
                  </span>
                  Manage Students
                </span>
                <ArrowRight className="h-4 w-4 text-ink-muted" />
              </Link>
              <Link
                to="/report"
                className="card flex min-h-14 items-center justify-between gap-3 px-4 py-3.5 transition hover:border-brand/30 hover:bg-brand-light/40"
              >
                <span className="flex items-center gap-3 font-semibold text-ink">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0369A1]">
                    <FileBarChart2 className="h-5 w-5" />
                  </span>
                  Monthly Report
                </span>
                <ArrowRight className="h-4 w-4 text-ink-muted" />
              </Link>
            </div>
          </>
        )}
      </div>
      </PullToRefresh>
    </div>
  )
}
