import {
  CheckCircle2,
  Clock3,
  FileSpreadsheet,
  Percent,
  UserRoundX,
  Users,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import * as XLSX from 'xlsx'
import { MiniBars } from '../components/home/MiniBars'
import { StatTile } from '../components/home/StatTile'
import { PageHeader } from '../components/layout/PageHeader'
import { PullToRefresh } from '../components/mobile/PullToRefresh'
import { ReportFiltersBar } from '../components/report/ReportFiltersBar'
import {
  ReportStudentList,
  useSortedReportRows,
  type ReportSort,
} from '../components/report/ReportStudentList'
import { StudentAvatar } from '../components/students/StudentAvatar'
import { useAttendanceCache } from '../contexts/AttendanceCacheContext'
import { useStudentsContext } from '../contexts/StudentsContext'
import { useToast } from '../contexts/ToastContext'
import {
  averageStudentPercent,
  buildMonthTrend,
  buildStudentDayReport,
  buildStudentReports,
  type StudentReportRow,
} from '../lib/attendanceStats'
import {
  currentMonthRange,
  formatDateId,
  toDateId,
} from '../lib/dates'
import { useLocale } from '../i18n/LocaleContext'
import type { MessageKey } from '../i18n/locales/en'
import { friendlyError } from '../lib/errors'
import { whatsappShareUrl } from '../lib/phone'
import { filterStudents, uniqueSorted } from '../lib/filters'
import { Button } from '../ui/Button'
import { EmptyState } from '../ui/EmptyState'
import { Modal } from '../ui/Modal'
import { SkeletonCards } from '../ui/Skeleton'
import type { AttendanceDay, AttendanceStatus } from '../types'

const statusClass: Record<AttendanceStatus, string> = {
  P: 'text-present',
  A: 'text-absent',
  L: 'text-leave',
}

const SORT_KEYS: { id: ReportSort; labelKey: MessageKey }[] = [
  { id: 'name', labelKey: 'report.sortName' },
  { id: 'percent', labelKey: 'report.sortPercentHigh' },
  { id: 'absent', labelKey: 'report.sortMostAbsent' },
]

function defaultRange() {
  return currentMonthRange()
}

export function ReportPage() {
  const { activeStudents, loading: studentsLoading, refresh: refreshStudents } =
    useStudentsContext()
  const { version, getMonth, invalidate } = useAttendanceCache()
  const { toast } = useToast()
  const { t, dateLocale } = useLocale()
  const emDash = t('common.emDash')
  const statusLabel = useMemo(
    (): Record<AttendanceStatus, string> => ({
      P: t('status.present'),
      A: t('status.absent'),
      L: t('status.leave'),
    }),
    [t],
  )
  const initial = defaultRange()
  const todayId = toDateId()

  const [fromDate, setFromDate] = useState(initial.from)
  const [toDate, setToDate] = useState(initial.to)
  const [query, setQuery] = useState('')
  const [standard, setStandard] = useState('all')
  const [room, setRoom] = useState('all')
  const [sort, setSort] = useState<ReportSort>('name')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [rangeDays, setRangeDays] = useState<AttendanceDay[]>([])
  const [selected, setSelected] = useState<StudentReportRow | null>(null)
  const loadedRangeRef = useRef<string | null>(null)

  const rangeKey = `${fromDate}|${toDate}`
  const rangeValid = fromDate <= toDate

  const filteredStudents = useMemo(
    () =>
      filterStudents(activeStudents, {
        query,
        standard,
        room,
        active: 'active',
      }),
    [activeStudents, query, standard, room],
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
      if (!rangeValid) {
        setRangeDays([])
        setLoading(false)
        setError(t('report.invalidRange'))
        return
      }
      const changed = loadedRangeRef.current !== rangeKey
      if (changed || loadedRangeRef.current === null) setLoading(true)
      setError(null)
      try {
        const days = await getMonth(fromDate, toDate)
        if (cancelled) return
        setRangeDays(days)
        loadedRangeRef.current = rangeKey
      } catch (err) {
        if (!cancelled) {
          setRangeDays([])
          setError(friendlyError(err, t, 'report.loadErrorFallback'))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    if (!studentsLoading) void load()
    return () => {
      cancelled = true
    }
  }, [fromDate, toDate, rangeKey, rangeValid, studentsLoading, getMonth, version, t])

  const daysTaken = rangeDays.length
  const filteredIds = useMemo(() => filteredStudents.map((s) => s.id), [filteredStudents])
  const trendStats = useMemo(
    () => buildMonthTrend(rangeDays, filteredIds, 0, 62),
    [rangeDays, filteredIds],
  )
  const dailyTrend = trendStats.trend
  const totals = trendStats.totals
  const rows = useMemo(
    () => buildStudentReports(rangeDays, filteredStudents),
    [rangeDays, filteredStudents],
  )
  const sortedRows = useSortedReportRows(rows, sort)
  const avg = useMemo(() => averageStudentPercent(rows), [rows])
  const listResetKey = `${sort}|${query}|${standard}|${room}|${sortedRows.length}|${sortedRows[0]?.id ?? ''}`

  const selectedDetail = useMemo(() => {
    if (!selected) return null
    return buildStudentDayReport(rangeDays, selected.id)
  }, [selected, rangeDays])

  const rangeLabel = `${formatDateId(fromDate, dateLocale)} – ${formatDateId(toDate, dateLocale)}`
  const hasSearch = Boolean(query.trim()) || standard !== 'all' || room !== 'all'

  async function handlePullRefresh() {
    invalidate()
    await refreshStudents({ silent: true })
  }

  function applyThisMonth() {
    const r = currentMonthRange()
    setFromDate(r.from)
    setToDate(r.to)
  }

  function exportExcel() {
    if (!sortedRows.length) {
      toast(t('report.nothingToExport'), 'info')
      return
    }
    const sheet = XLSX.utils.json_to_sheet(
      sortedRows.map((r) => ({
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
    XLSX.utils.book_append_sheet(book, sheet, 'Summary')
    XLSX.writeFile(book, `attendance-${fromDate}_to_${toDate}.xlsx`)
    toast(t('report.excelExported'), 'success')
  }

  function exportStudentExcel() {
    if (!selected || !selectedDetail) return
    const sheet = XLSX.utils.json_to_sheet(
      selectedDetail.dayRows.map((d) => ({
        date: d.date,
        status: d.status ? statusLabel[d.status] : t('status.unmarked'),
        remark: d.remark ?? '',
      })),
    )
    const book = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(book, sheet, 'Days')
    XLSX.writeFile(book, `${selected.name.replace(/\s+/g, '-')}-${fromDate}_to_${toDate}.xlsx`)
    toast(t('report.studentExported'), 'success')
  }

  function shareWhatsApp() {
    if (!daysTaken) {
      toast(t('report.noDataShare'), 'info')
      return
    }
    if (selected && selectedDetail) {
      const lines = [
        t('report.shareStudent', { name: selected.name }),
        rangeLabel,
        t('report.sharePresent', { count: selectedDetail.present }),
        t('report.shareAbsent', { count: selectedDetail.absent }),
        t('report.shareLeave', { count: selectedDetail.leave }),
        t('report.shareAttendance', { percent: selectedDetail.percent }),
      ]
      window.open(whatsappShareUrl(selected.parentPhone, lines.join('\n')), '_blank')
      return
    }
    const lines = [
      t('report.shareRange', { range: rangeLabel }),
      t('report.shareDaysRecorded', { count: daysTaken }),
      t('report.shareStudents', { count: filteredStudents.length }),
      t('report.shareAverage', { avg: avg === null ? emDash : `${avg}%` }),
      t('report.shareTotals', {
        p: totals.present,
        a: totals.absent,
        l: totals.leave,
      }),
    ]
    window.open(whatsappShareUrl(null, lines.join('\n')), '_blank')
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <PullToRefresh onRefresh={handlePullRefresh}>
        <div className="page-inner">
          <PageHeader title={t('report.title')} subtitle={rangeLabel} />

          <ReportFiltersBar
            fromDate={fromDate}
            toDate={toDate}
            todayId={todayId}
            query={query}
            standard={standard}
            room={room}
            standards={standards}
            rooms={rooms}
            meta={
              daysTaken
                ? `${t('report.daysRecorded', { count: daysTaken })} · ${t('report.studentCount', { count: filteredStudents.length })}${
                    avg === null ? '' : ` · ${avg}%`
                  }`
                : undefined
            }
            canExport={sortedRows.length > 0}
            onFromChange={setFromDate}
            onToChange={setToDate}
            onQueryChange={setQuery}
            onStandardChange={setStandard}
            onRoomChange={setRoom}
            onThisMonth={applyThisMonth}
            onExportExcel={exportExcel}
            onShareWhatsApp={shareWhatsApp}
          />

          {loading || studentsLoading ? (
            <SkeletonCards count={4} />
          ) : error ? (
            <EmptyState title={t('report.loadErrorTitle')} message={error} />
          ) : !daysTaken ? (
            <EmptyState
              title={t('report.emptyTitle')}
              message={t('report.emptyMessage')}
              action={
                <Link to="/attendance" className="btn-primary">
                  {t('report.takeAttendance')}
                </Link>
              }
            />
          ) : (
            <>
              <div className="mb-2 grid grid-cols-3 gap-1 sm:mb-3 sm:grid-cols-2 sm:gap-2 lg:grid-cols-5">
                <StatTile
                  label={t('report.statStudents')}
                  value={filteredStudents.length}
                  tone="brand"
                  icon={<Users className="h-4 w-4" />}
                />
                <StatTile
                  label={t('report.statAverage')}
                  value={avg === null ? emDash : `${avg}%`}
                  tone="pending"
                  icon={<Percent className="h-4 w-4" />}
                />
                <StatTile
                  label={t('status.present')}
                  value={totals.present}
                  tone="present"
                  icon={<CheckCircle2 className="h-4 w-4" />}
                />
                <StatTile
                  label={t('status.absent')}
                  value={totals.absent}
                  tone="absent"
                  icon={<UserRoundX className="h-4 w-4" />}
                />
                <StatTile
                  label={t('status.leave')}
                  value={totals.leave}
                  tone="leave"
                  icon={<Clock3 className="h-4 w-4" />}
                />
              </div>

              <div className="card mb-2 p-2.5 sm:mb-3 sm:p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-ink">{t('report.dailyTrend')}</h2>
                  <span className="text-[0.7rem] text-ink-muted">
                    {t('report.daysRecorded', { count: daysTaken })}
                  </span>
                </div>
                {dailyTrend.length ? (
                  <MiniBars
                    values={dailyTrend.map((d) => d.pct)}
                    labels={dailyTrend.map((d) => d.label)}
                  />
                ) : (
                  <p className="text-sm text-ink-muted">{t('report.noDailyPoints')}</p>
                )}
              </div>

              <div className="overflow-hidden rounded-xl border border-line bg-white shadow-card sm:rounded-2xl">
                <div className="flex items-center justify-between gap-2 border-b border-line bg-brand-light/30 px-3 py-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">{t('report.perStudent')}</p>
                    <p className="text-[0.7rem] text-ink-muted">
                      {hasSearch
                        ? t('report.showingOf', { shown: sortedRows.length, total: activeStudents.length })
                        : t('report.studentCount', { count: sortedRows.length })}
                      {' · '}{t('report.tapForDetails')}
                    </p>
                    <p className="text-[0.65rem] text-ink-muted/80">
                      {t('report.percentHint')}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1 rounded-lg bg-white/80 p-0.5 ring-1 ring-line">
                    {SORT_KEYS.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSort(s.id)}
                        className={`rounded-md px-2 py-1 text-[0.7rem] font-semibold transition ${
                          sort === s.id
                            ? 'bg-brand text-white shadow-sm'
                            : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        {t(s.labelKey)}
                      </button>
                    ))}
                  </div>
                </div>
                <ReportStudentList
                  rows={sortedRows}
                  resetKey={listResetKey}
                  onSelect={setSelected}
                />
              </div>
            </>
          )}
        </div>
      </PullToRefresh>

      <Modal
        open={Boolean(selected)}
        title={selected ? selected.name : t('report.studentReportTitle')}
        wide
        onClose={() => setSelected(null)}
      >
        {selected && selectedDetail ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <StudentAvatar
                name={selected.name}
                photoUrl={selected.photoUrl}
                size="xl"
                preview
              />
              <div className="min-w-0">
                <p className="truncate text-base font-bold text-ink">{selected.name}</p>
                <p className="text-xs text-ink-muted">
                  {selected.standard && selected.roomNo
                    ? t('report.stdRoom', {
                        standard: selected.standard,
                        room: selected.roomNo,
                      })
                    : [
                        selected.standard
                          ? t('students.cardStd', { standard: selected.standard })
                          : null,
                        selected.roomNo
                          ? t('students.cardRm', { room: selected.roomNo })
                          : null,
                      ]
                        .filter(Boolean)
                        .join(' · ') || emDash}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">{rangeLabel}</p>
                <p className="mt-1 text-sm font-semibold text-ink">
                  {t('report.attendancePercent', { percent: selectedDetail.percent })}
                </p>
                <p className="text-[0.65rem] text-ink-muted">
                  {t('report.detailPercentHint')}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5 text-center text-xs">
              <div className="rounded-lg bg-present/10 px-1 py-2 font-bold text-present">
                {selectedDetail.present}
                <div className="font-medium opacity-80">{t('status.presentShort')}</div>
              </div>
              <div className="rounded-lg bg-absent/10 px-1 py-2 font-bold text-absent">
                {selectedDetail.absent}
                <div className="font-medium opacity-80">{t('status.absentShort')}</div>
              </div>
              <div className="rounded-lg bg-leave/10 px-1 py-2 font-bold text-leave">
                {selectedDetail.leave}
                <div className="font-medium opacity-80">{t('status.leaveShort')}</div>
              </div>
              <div className="rounded-lg bg-unmarked/15 px-1 py-2 font-bold text-ink-muted">
                {selectedDetail.unmarked}
                <div className="font-medium opacity-80">{t('status.unmarkedShort')}</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={exportStudentExcel}>
                <FileSpreadsheet className="h-4 w-4" /> {t('report.excel')}
              </Button>
              <Button variant="secondary" size="sm" onClick={shareWhatsApp}>
                {t('report.whatsapp')}
              </Button>
            </div>

            <div className="max-h-[min(360px,45dvh)] overflow-auto rounded-xl border border-line">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-brand-light/60 text-[0.65rem] font-bold uppercase tracking-wide text-ink-muted">
                  <tr>
                    <th className="px-3 py-2">{t('report.colDate')}</th>
                    <th className="px-3 py-2">{t('report.colStatus')}</th>
                    <th className="px-3 py-2">{t('report.colRemark')}</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedDetail.dayRows.map((d) => (
                    <tr key={d.date} className="border-t border-line">
                      <td className="px-3 py-2 text-ink">{formatDateId(d.date, dateLocale)}</td>
                      <td
                        className={`px-3 py-2 font-semibold ${
                          d.status ? statusClass[d.status] : 'text-ink-muted'
                        }`}
                      >
                        {d.status ? statusLabel[d.status] : t('status.unmarked')}
                      </td>
                      <td className="px-3 py-2 text-ink-muted">{d.remark || emDash}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
