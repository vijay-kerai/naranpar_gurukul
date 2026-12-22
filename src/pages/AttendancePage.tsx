import {
  CalendarDays,
  Check,
  Clock,
  Save,
  UserX,
  Users,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useBlocker, useSearchParams } from 'react-router-dom'
import { AttendanceList } from '../components/attendance/AttendanceList'
import { AttendanceToolbar } from '../components/attendance/AttendanceToolbar'
import { RemarkBar } from '../components/attendance/RemarkBar'
import { LanguageSwitcher } from '../components/layout/LanguageSwitcher'
import { StatTile } from '../components/home/StatTile'
import { useAttendanceCache } from '../contexts/AttendanceCacheContext'
import { useStudentsContext } from '../contexts/StudentsContext'
import { useToast } from '../contexts/ToastContext'
import { useIsDesktop } from '../hooks/useMediaQuery'
import { useLocale } from '../i18n/LocaleContext'
import { formatDisplayDate, isFutureDateId, toDateId } from '../lib/dates'
import { friendlyError } from '../lib/errors'
import { countUnmarked, filterStudents, uniqueSorted } from '../lib/filters'
import { summarizeMarks } from '../services/attendance'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { EmptyState } from '../ui/EmptyState'
import { Skeleton } from '../ui/Skeleton'
import type { AttendanceMark, AttendanceStatus, Student } from '../types'

export function AttendancePage() {
  const { t, dateLocale } = useLocale()
  const { activeStudents, loading: studentsLoading, refresh: refreshStudents } = useStudentsContext()
  const { version, getDay, saveDay, invalidate } = useAttendanceCache()
  const { toast } = useToast()
  const isDesktop = useIsDesktop()
  const [searchParams, setSearchParams] = useSearchParams()
  const todayId = toDateId()
  const initialDate = (() => {
    const q = searchParams.get('date')
    if (q && /^\d{4}-\d{2}-\d{2}$/.test(q) && !isFutureDateId(q, todayId)) return q
    return todayId
  })()
  const [dateId, setDateId] = useState(initialDate)
  const [query, setQuery] = useState('')
  const [standard, setStandard] = useState('all')
  const [room, setRoom] = useState('all')
  const [statusFilter, setStatusFilter] = useState<'all' | AttendanceStatus | 'U'>('all')
  const [marks, setMarks] = useState<Record<string, AttendanceMark>>({})
  const [alreadySaved, setAlreadySaved] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [pendingDate, setPendingDate] = useState<string | null>(null)
  const [remarkFor, setRemarkFor] = useState<{
    student: Student
    status: 'A' | 'L'
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const dirtyRef = useRef(false)
  const loadedDateRef = useRef<string | null>(null)

  const isFuture = isFutureDateId(dateId, todayId)
  const canEdit = !isFuture && !loadFailed
  const canSave = canEdit && loaded && loadedDateRef.current === dateId
  const ids = useMemo(() => activeStudents.map((s) => s.id), [activeStudents])
  const idsKey = ids.join('|')

  useEffect(() => {
    dirtyRef.current = dirty
  }, [dirty])

  const syncDateToUrl = useCallback(
    (next: string) => {
      setSearchParams(
        (prev) => {
          const p = new URLSearchParams(prev)
          if (next === todayId) p.delete('date')
          else p.set('date', next)
          return p
        },
        { replace: true },
      )
    },
    [setSearchParams, todayId],
  )

  const commitDate = useCallback(
    (next: string) => {
      setDateId(next)
      syncDateToUrl(next)
    },
    [syncDateToUrl],
  )

  // URL → date (Home recent links), with dirty protection
  useEffect(() => {
    const q = searchParams.get('date')
    const fromUrl =
      q && /^\d{4}-\d{2}-\d{2}$/.test(q) && !isFutureDateId(q, todayId) ? q : todayId
    if (fromUrl === dateId) return
    if (dirtyRef.current) {
      setPendingDate(fromUrl)
      return
    }
    setDateId(fromUrl)
  }, [searchParams, todayId, dateId])

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (studentsLoading) return
      const dateChanged = loadedDateRef.current !== dateId
      // Protect unsaved marks when only roster/cache version changes
      if (!dateChanged && dirtyRef.current) return

      setLoaded(false)
      setLoadFailed(false)
      setError(null)
      try {
        const day = await getDay(dateId)
        if (cancelled) return
        loadedDateRef.current = dateId
        if (day) {
          setMarks(day.marks ?? {})
          setAlreadySaved(true)
          setDirty(false)
        } else {
          setMarks({})
          setAlreadySaved(false)
          setDirty(false)
        }
        setLoaded(true)
      } catch (err) {
        if (!cancelled) {
          // Never keep previous day's marks under a new dateId
          loadedDateRef.current = dateId
          setMarks({})
          setAlreadySaved(false)
          setDirty(false)
          setLoadFailed(true)
          setError(friendlyError(err, t, 'attendance.loadErrorFallback'))
          setLoaded(true)
        }
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [dateId, idsKey, studentsLoading, getDay, version, t])

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!dirty) return
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && currentLocation.pathname !== nextLocation.pathname,
  )

  const standards = useMemo(
    () => uniqueSorted(activeStudents.map((s) => s.standard)),
    [activeStudents],
  )
  const rooms = useMemo(
    () => uniqueSorted(activeStudents.map((s) => s.roomNo)),
    [activeStudents],
  )

  const baseFiltered = useMemo(
    () => filterStudents(activeStudents, { query, standard, room, active: 'active' }),
    [activeStudents, query, standard, room],
  )

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return baseFiltered
    return baseFiltered.filter((s) => {
      const st = marks[s.id]?.status
      if (statusFilter === 'U') return !st
      return st === statusFilter
    })
  }, [baseFiltered, statusFilter, marks])

  const live = useMemo(() => summarizeMarks(marks, ids), [marks, ids])
  const unmarked = countUnmarked(marks, ids)
  const markedCount = live.present + live.absent + live.leave
  const progress = ids.length ? Math.round((markedCount / ids.length) * 100) : 0

  function setStatus(studentId: string, status: AttendanceStatus) {
    if (!canEdit) return
    const prev = marks[studentId]
    const keepRemark =
      (status === 'A' || status === 'L') &&
      (prev?.status === 'A' || prev?.status === 'L')
        ? prev.remark
        : undefined
    setMarks((cur) => ({
      ...cur,
      [studentId]: keepRemark
        ? { status, updatedAt: Date.now(), remark: keepRemark }
        : { status, updatedAt: Date.now() },
    }))
    setDirty(true)
    setRemarkFor((cur) => (cur?.student.id === studentId ? null : cur))
  }

  function openRemark(studentId: string) {
    if (!canEdit) return
    const mark = marks[studentId]
    if (mark?.status !== 'A' && mark?.status !== 'L') return
    const student = activeStudents.find((s) => s.id === studentId)
    if (student) setRemarkFor({ student, status: mark.status })
  }

  function saveRemark(remark: string) {
    if (!remarkFor) return
    const trimmed = remark.trim().slice(0, 200)
    setMarks((cur) => {
      const prev = cur[remarkFor.student.id]
      if (!prev || (prev.status !== 'A' && prev.status !== 'L')) return cur
      return {
        ...cur,
        [remarkFor.student.id]: trimmed
          ? { status: prev.status, updatedAt: Date.now(), remark: trimmed }
          : { status: prev.status, updatedAt: Date.now() },
      }
    })
    setDirty(true)
    setRemarkFor(null)
  }

  function requestDateChange(next: string) {
    if (next === dateId) return
    if (isFutureDateId(next, todayId)) {
      toast(t('attendance.futureLockedToast'), 'info')
      return
    }
    if (dirty) {
      setPendingDate(next)
      return
    }
    commitDate(next)
  }

  function markAllPresent() {
    if (!canEdit) return
    const now = Date.now()
    const next = { ...marks }
    for (const s of filtered) next[s.id] = { status: 'P', updatedAt: now }
    setRemarkFor(null)
    setMarks(next)
    setDirty(true)
    toast(t('attendance.markedPresentToast'), 'success')
  }

  async function confirmSave() {
    if (saving || !canSave) return
    setSaving(true)
    setError(null)
    const wasUpdate = alreadySaved
    try {
      const next = { ...marks }
      const now = Date.now()
      for (const id of ids) {
        if (!next[id]) next[id] = { status: 'P', updatedAt: now }
      }
      await saveDay(dateId, next, ids)
      setMarks(next)
      setAlreadySaved(true)
      setDirty(false)
      setConfirmOpen(false)
      toast(
        wasUpdate ? t('attendance.updatedToast') : t('attendance.savedToast'),
        'success',
      )
    } catch (err) {
      const msg = friendlyError(err, t, 'attendance.saveFailed')
      setError(msg)
      toast(msg, 'error')
    } finally {
      setSaving(false)
    }
  }

  const dateLabel = formatDisplayDate(new Date(`${dateId}T00:00:00`), dateLocale)

  async function handlePullRefresh() {
    if (dirty) {
      toast(t('attendance.refreshDirtyToast'), 'info')
      return
    }
    invalidate()
    await refreshStudents({ silent: true })
  }


  let statusBanner: { tone: string; title: string; body: string } | null = null
  if (isFuture) {
    statusBanner = {
      tone: 'border-absent/20 bg-absent/5 text-absent',
      title: t('attendance.bannerFutureTitle'),
      body: t('attendance.bannerFutureBody'),
    }
  } else if (dirty) {
    statusBanner = {
      tone: 'border-brand/30 bg-brand-light text-brand',
      title: alreadySaved ? t('attendance.bannerUnsavedEditsTitle') : t('attendance.bannerUnsavedMarksTitle'),
      body: alreadySaved
        ? t('attendance.bannerUnsavedEditsBody')
        : t('attendance.bannerUnsavedMarksBody'),
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-page">
      <div className="shrink-0 px-2.5 pt-1.5 sm:px-5 sm:pt-3 lg:px-6 lg:pt-5">
        {/* Mobile: one-line title; desktop: icon + stacked heading */}
        <div className="mb-1.5 flex items-center gap-2 sm:mb-3 sm:items-start sm:gap-3">
          <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand sm:flex">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div className="flex min-w-0 flex-1 items-baseline gap-2 sm:block">
            <h1 className="text-base font-bold tracking-tight text-ink sm:text-2xl">{t('attendance.title')}</h1>
            <p className="truncate text-xs text-ink-muted sm:mt-0.5 sm:text-sm">{dateLabel}</p>
          </div>
          <LanguageSwitcher compact />
        </div>

        <div className="mb-3 hidden grid-cols-4 gap-3 sm:mb-3 sm:grid">
          <StatTile label={t('status.present')} value={live.present} tone="present" icon={<Check className="h-4 w-4" />} />
          <StatTile label={t('status.absent')} value={live.absent} tone="absent" icon={<UserX className="h-4 w-4" />} />
          <StatTile label={t('status.leave')} value={live.leave} tone="leave" icon={<Clock className="h-4 w-4" />} />
          <StatTile label={t('attendance.total')} value={ids.length} tone="sky" icon={<Users className="h-4 w-4" />} />
        </div>

        {statusBanner ? (
          <div
            className={`mb-1.5 truncate rounded-lg border px-2 py-1 text-xs font-semibold sm:mb-2 sm:rounded-xl sm:px-4 sm:py-2 sm:text-sm ${statusBanner.tone}`}
          >
            <span className="sm:hidden">{statusBanner.title}</span>
            <span className="hidden sm:inline">
              {statusBanner.title}
              <span className="mt-0.5 block font-normal opacity-90">{statusBanner.body}</span>
            </span>
          </div>
        ) : null}

        <AttendanceToolbar
          dateId={dateId}
          todayId={todayId}
          query={query}
          standard={standard}
          room={room}
          statusFilter={statusFilter}
          standards={standards}
          rooms={rooms}
          live={live}
          unmarked={unmarked}
          progress={progress}
          canEdit={canEdit}
          error={error}
          onDateChange={requestDateChange}
          onQueryChange={setQuery}
          onStandardChange={setStandard}
          onRoomChange={setRoom}
          onStatusFilterChange={setStatusFilter}
          onMarkAllPresent={markAllPresent}
        />
      </div>

      <div className="mt-1.5 flex min-h-0 flex-1 flex-col overflow-hidden px-2.5 pb-1.5 sm:mt-3 sm:px-5 lg:px-6">
        {studentsLoading || !loaded ? (
          <div className="card space-y-2 p-3">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        ) : loadFailed ? (
          <div className="card p-4">
            <EmptyState
              title={t('attendance.loadErrorTitle')}
              message={error ?? t('attendance.loadErrorRetry')}
            />
          </div>
        ) : activeStudents.length === 0 ? (
          <div className="card p-4">
            <EmptyState
              title={t('attendance.noStudentsTitle')}
              message={t('attendance.noStudentsMessage')}
              action={
                <Link to="/students" className="btn-primary">
                  {t('attendance.goToStudents')}
                </Link>
              }
            />
          </div>
        ) : filtered.length === 0 ? (
          <div className="card p-4">
            <EmptyState title={t('attendance.noMatchesTitle')} message={t('attendance.noMatchesMessage')} />
          </div>
        ) : (
          <AttendanceList
            students={filtered}
            marks={marks}
            canEdit={canEdit}
            isDesktop={isDesktop}
            onStatusChange={setStatus}
            onEditRemark={openRemark}
            remarkStudentId={remarkFor?.student.id ?? null}
            onRefresh={handlePullRefresh}
            refreshDisabled={dirty || saving}
          />
        )}
      </div>

      {activeStudents.length > 0 && canEdit ? (
        <div className="attendance-save-bar">
          <RemarkBar
            key={remarkFor?.student.id ?? 'remark'}
            open={Boolean(remarkFor)}
            name={remarkFor?.student.name ?? ''}
            status={remarkFor?.status ?? 'A'}
            initial={remarkFor ? (marks[remarkFor.student.id]?.remark ?? '') : ''}
            onClose={() => setRemarkFor(null)}
            onSave={saveRemark}
          />
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-muted">
              <strong className="text-ink">
                {t('attendance.markedSummary', { marked: markedCount, total: ids.length })}
              </strong>
              {alreadySaved ? t('attendance.editingSavedDay') : t('attendance.unmarkedSaveAsPresent')}
            </p>
            <Button
              className="min-w-[180px] flex-1 sm:flex-none"
              onClick={() => setConfirmOpen(true)}
              disabled={saving || !canSave || (!dirty && alreadySaved)}
            >
              <Save className="h-4 w-4" />
              {alreadySaved ? t('attendance.update') : t('attendance.save')}
            </Button>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmOpen}
        title={alreadySaved ? t('attendance.confirmUpdateTitle') : t('attendance.confirmSaveTitle')}
        confirmLabel={alreadySaved ? t('attendance.updateNow') : t('attendance.saveNow')}
        loading={saving}
        onClose={() => !saving && setConfirmOpen(false)}
        onConfirm={() => void confirmSave()}
      >
        <ul className="space-y-1 text-sm">
          <li>
            {t('attendance.confirmPresent')} <strong>{live.present}</strong>
          </li>
          <li>
            {t('attendance.confirmAbsent')} <strong>{live.absent}</strong>
          </li>
          <li>
            {t('attendance.confirmLeave')} <strong>{live.leave}</strong>
          </li>
          <li>{t('attendance.confirmUnmarked', { count: unmarked })}</li>
        </ul>
      </ConfirmDialog>

      <ConfirmDialog
        open={Boolean(pendingDate)}
        title={t('attendance.discardDateTitle')}
        confirmLabel={t('attendance.changeDate')}
        danger
        onClose={() => {
          setPendingDate(null)
          syncDateToUrl(dateId)
        }}
        onConfirm={() => {
          if (pendingDate) commitDate(pendingDate)
          setPendingDate(null)
        }}
      >
        <p className="text-sm">{t('attendance.discardDateBody')}</p>
      </ConfirmDialog>

      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title={t('attendance.leavePageTitle')}
        confirmLabel={t('attendance.leavePageConfirm')}
        danger
        onClose={() => {
          if (blocker.state === 'blocked') blocker.reset()
        }}
        onConfirm={() => {
          if (blocker.state === 'blocked') blocker.proceed()
        }}
      >
        <p className="text-sm">{t('attendance.leavePageBody')}</p>
      </ConfirmDialog>
    </div>
  )
}
