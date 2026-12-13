import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  MoreVertical,
  PauseCircle,
  Plus,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { LanguageSwitcher } from '../components/layout/LanguageSwitcher'
import { PullToRefresh } from '../components/mobile/PullToRefresh'
import { StudentAvatar } from '../components/students/StudentAvatar'
import { StudentCards } from '../components/students/StudentCards'
import { StudentFiltersBar } from '../components/students/StudentFiltersBar'
import { StudentFormModal } from '../components/students/StudentFormModal'
import { StudentImportModal } from '../components/students/StudentImportModal'
import { StudentTable } from '../components/students/StudentTable'
import { StatTile } from '../components/home/StatTile'
import { useStudentsContext } from '../contexts/StudentsContext'
import { useToast } from '../contexts/ToastContext'
import { toDateId } from '../lib/dates'
import { makeStudentAvatarDataUrl } from '../lib/studentPhoto'
import { friendlyError } from '../lib/errors'
import { filterStudents, uniqueSorted } from '../lib/filters'
import {
  bulkCreateStudents,
  createStudent,
  setStudentActive,
  updateStudent,
} from '../services/students'
import {
  annotateImportDuplicates,
  downloadSampleTemplate,
  exportStudentsToExcel,
  parseStudentsExcel,
  type ImportPreviewRow,
} from '../services/excel'
import { whatsappShareUrl } from '../lib/phone'
import { useLocale } from '../i18n/LocaleContext'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { EmptyState } from '../ui/EmptyState'
import { Modal } from '../ui/Modal'
import { Skeleton } from '../ui/Skeleton'
import type { Student, StudentInput } from '../types'

const PAGE_SIZES = [10, 25, 50]

export function StudentsPage() {
  const {
    students,
    activeStudents,
    loading,
    refresh,
    upsertStudent,
    patchStudent,
  } = useStudentsContext()
  const { toast } = useToast()
  const { t } = useLocale()
  const emDash = t('common.emDash')
  const fileRef = useRef<HTMLInputElement>(null)

  const [query, setQuery] = useState('')
  const [standard, setStandard] = useState('all')
  const [room, setRoom] = useState('all')
  const [village, setVillage] = useState('all')
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive'>('active')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [menuOpen, setMenuOpen] = useState(false)
  const [rowMenuId, setRowMenuId] = useState<string | null>(null)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Student | null>(null)
  const [viewing, setViewing] = useState<Student | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const [importRows, setImportRows] = useState<ImportPreviewRow[] | null>(null)
  const [importing, setImporting] = useState(false)
  const [deactivateTarget, setDeactivateTarget] = useState<Student | null>(null)

  const today = toDateId()
  const inactiveCount = students.length - activeStudents.length
  const todayAdded = useMemo(
    () =>
      students.filter((s) => {
        if (!s.createdAt) return false
        return toDateId(new Date(s.createdAt)) === today
      }).length,
    [students, today],
  )

  const standards = useMemo(() => uniqueSorted(students.map((s) => s.standard)), [students])
  const rooms = useMemo(() => uniqueSorted(students.map((s) => s.roomNo)), [students])
  const villages = useMemo(() => uniqueSorted(students.map((s) => s.village)), [students])

  const filtered = useMemo(
    () =>
      filterStudents(students, {
        query,
        standard,
        room,
        village,
        active: activeFilter,
      }),
    [students, query, standard, room, village, activeFilter],
  )

  useEffect(() => {
    setPage(0)
  }, [query, standard, room, village, activeFilter, pageSize])

  useEffect(() => {
    if (!menuOpen && !rowMenuId) return
    const close = () => {
      setMenuOpen(false)
      setRowMenuId(null)
    }
    window.addEventListener('click', close)
    return () => window.removeEventListener('click', close)
  }, [menuOpen, rowMenuId])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pageCount - 1)

  useEffect(() => {
    if (page !== safePage) setPage(safePage)
  }, [page, safePage])

  const pageRows = filtered.slice(safePage * pageSize, safePage * pageSize + pageSize)
  const rangeStart = filtered.length === 0 ? 0 : safePage * pageSize + 1
  const rangeEnd = Math.min(filtered.length, (safePage + 1) * pageSize)

  function openAdd() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(student: Student) {
    setViewing(null)
    setEditing(student)
    setFormOpen(true)
    setRowMenuId(null)
  }

  async function handleSave(
    data: StudentInput,
    photo?: { file?: File | null; remove?: boolean },
  ) {
    if (submitting) return
    setSubmitting(true)
    try {
      let photoUrl = photo?.remove ? '' : (data.photoUrl || '')
      if (photo?.file) {
        photoUrl = await makeStudentAvatarDataUrl(photo.file)
      }
      const next: StudentInput = { ...data, photoUrl }

      if (editing) {
        await updateStudent(editing.id, next)
        upsertStudent({
          ...editing,
          ...next,
          id: editing.id,
          photoUrl: photoUrl || undefined,
          updatedAt: Date.now(),
        })
        toast(t('students.updatedToast'), 'success')
      } else {
        const id = await createStudent(next)
        upsertStudent({
          ...next,
          id,
          photoUrl: photoUrl || undefined,
          active: next.active !== false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        })
        toast(t('students.addedToast'), 'success')
      }
      setFormOpen(false)
      setEditing(null)
    } catch (err) {
      toast(friendlyError(err, t, 'students.saveError'), 'error')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleImportFile(file: File) {
    try {
      const rows = annotateImportDuplicates(await parseStudentsExcel(file), students)
      setImportRows(rows)
    } catch (err) {
      toast(friendlyError(err, t, 'students.readExcelError'), 'error')
    }
  }

  async function confirmImport() {
    if (!importRows || importing) return
    const valid = importRows.filter((r) => r.errors.length === 0).map((r) => r.data)
    if (!valid.length) {
      toast(t('students.noValidImport'), 'error')
      return
    }
    setImporting(true)
    try {
      const count = await bulkCreateStudents(valid)
      await refresh()
      setImportRows(null)
      toast(t('students.importedToast', { count }), 'success')
    } catch (err) {
      toast(friendlyError(err, t, 'students.importFailed'), 'error')
    } finally {
      setImporting(false)
    }
  }

  async function handlePullRefresh() {
    await refresh({ silent: true })
  }


  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <input
        ref={fileRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) void handleImportFile(file)
          e.target.value = ''
        }}
      />

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {/* Fixed chrome — no page scroll for header/filters */}
        <div className="shrink-0 px-2.5 pt-1.5 sm:px-5 sm:pt-3 lg:px-6 lg:pt-5">
          <div className="mb-1.5 flex items-center justify-between gap-2 sm:mb-3 sm:items-start sm:gap-3">
            <div className="flex min-w-0 flex-1 items-baseline gap-2 sm:block">
              <h1 className="text-base font-bold tracking-tight text-ink sm:text-2xl">{t('students.title')}</h1>
              <p className="hidden text-sm text-ink-muted sm:mt-0.5 sm:block">
                {t('students.subtitle')}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:gap-2">
              <LanguageSwitcher compact />
              <Button size="sm" onClick={openAdd}>
                <Plus className="h-4 w-4" />
                <span className="sm:hidden">{t('students.addShort')}</span>
                <span className="hidden sm:inline">{t('students.add')}</span>
              </Button>
              <div className="relative lg:hidden">
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label={t('students.moreActionsAria')}
                  aria-expanded={menuOpen}
                  onClick={(e) => {
                    e.stopPropagation()
                    setMenuOpen((v) => !v)
                  }}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
                {menuOpen ? (
                  <div
                    className="absolute right-0 z-20 mt-1 w-48 rounded-xl border border-line bg-white p-1 shadow-card"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-page"
                      onClick={() => {
                        fileRef.current?.click()
                        setMenuOpen(false)
                      }}
                    >
                      <Upload className="h-4 w-4" /> {t('students.importExcel')}
                    </button>
                    <button
                      type="button"
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-page"
                      onClick={() => {
                        downloadSampleTemplate()
                        setMenuOpen(false)
                      }}
                    >
                      <Download className="h-4 w-4" /> {t('students.template')}
                    </button>
                    <button
                      type="button"
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-page disabled:opacity-50"
                      disabled={!activeStudents.length}
                      onClick={() => {
                        exportStudentsToExcel(activeStudents)
                        setMenuOpen(false)
                      }}
                    >
                      <FileSpreadsheet className="h-4 w-4" /> {t('students.export')}
                    </button>
                  </div>
                ) : null}
              </div>
              <div className="hidden gap-2 lg:flex">
                <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
                  <Upload className="h-4 w-4" /> {t('students.importExcel')}
                </Button>
                <Button variant="secondary" size="sm" onClick={() => downloadSampleTemplate()}>
                  <Download className="h-4 w-4" /> {t('students.template')}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!activeStudents.length}
                  onClick={() => exportStudentsToExcel(activeStudents)}
                >
                  <FileSpreadsheet className="h-4 w-4" /> {t('students.export')}
                </Button>
              </div>
            </div>
          </div>

          {/* Mobile: one-line counts; desktop: tiles */}
          <div className="mb-1.5 flex items-center gap-1.5 text-[0.65rem] font-bold tabular-nums sm:hidden">
            <span className="rounded-full bg-[#E0F2FE] px-1.5 py-0.5 text-[#0369A1]">
              {t('students.mobileTot', { count: students.length })}
            </span>
            <span className="rounded-full bg-present/10 px-1.5 py-0.5 text-present">
              {t('students.mobileAct', { count: activeStudents.length })}
            </span>
            <span className="rounded-full bg-absent/10 px-1.5 py-0.5 text-absent">
              {t('students.mobileInact', { count: inactiveCount })}
            </span>
            <span className="rounded-full bg-brand-light px-1.5 py-0.5 text-brand">
              {t('students.mobileToday', { count: todayAdded })}
            </span>
          </div>
          <div className="mb-3 hidden grid-cols-2 gap-3 sm:grid lg:grid-cols-4">
            <StatTile
              label={t('students.statTotal')}
              value={students.length}
              icon={<Users className="h-4 w-4" />}
              tone="sky"
            />
            <StatTile
              label={t('students.statActive')}
              value={activeStudents.length}
              icon={<CheckCircle2 className="h-4 w-4" />}
              tone="present"
            />
            <StatTile
              label={t('students.statInactive')}
              value={inactiveCount}
              icon={<PauseCircle className="h-4 w-4" />}
              tone="absent"
            />
            <StatTile
              label={t('students.statToday')}
              value={todayAdded}
              icon={<UserPlus className="h-4 w-4" />}
              tone="brand"
            />
          </div>

          <div className="rounded-xl border border-line bg-white p-1.5 shadow-card sm:rounded-2xl sm:p-4">
            <StudentFiltersBar
              value={{ query, standard, room, village, active: activeFilter }}
              onChange={(next) => {
                if (next.query !== undefined) setQuery(next.query)
                if (next.standard !== undefined) setStandard(next.standard)
                if (next.room !== undefined) setRoom(next.room)
                if (next.village !== undefined) setVillage(next.village)
                if (next.active !== undefined) setActiveFilter(next.active)
              }}
              standards={standards}
              rooms={rooms}
              villages={villages}
              showVillage
              showActive
              
            />
          </div>
        </div>

        {/* List scrolls in remaining space */}
        <div className="mt-1.5 flex min-h-0 flex-1 flex-col overflow-hidden px-2.5 sm:mt-3 sm:px-5 lg:px-6">
          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          ) : students.length === 0 ? (
            <div className="card p-4">
              <EmptyState
                title={t('students.noStudentsTitle')}
                message={t('students.noStudentsMessage')}
                action={<Button onClick={openAdd}>{t('students.add')}</Button>}
              />
            </div>
          ) : filtered.length === 0 ? (
            <div className="card p-4">
              <EmptyState title={t('students.noMatchesTitle')} message={t('students.noMatchesMessage')} />
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              {/* Mobile: one scroll on cards */}
              <div className="min-h-0 flex-1 overflow-hidden lg:hidden">
                <PullToRefresh onRefresh={handlePullRefresh}>
                  <StudentCards
                    students={pageRows}
                    rangeStart={rangeStart}
                    rowMenuId={rowMenuId}
                    onRowMenuToggle={(id) => setRowMenuId((cur) => (cur === id ? null : id))}
                    onView={(s) => {
                      setViewing(s)
                      setRowMenuId(null)
                    }}
                    onEdit={openEdit}
                    onToggleActive={(s) => {
                      setDeactivateTarget(s)
                      setRowMenuId(null)
                    }}
                  />
                </PullToRefresh>
              </div>
              {/* Desktop: table owns the only scroll */}
              <div className="hidden min-h-0 flex-1 flex-col overflow-hidden lg:flex">
                <StudentTable
                  students={pageRows}
                  rangeStart={rangeStart}
                  onView={setViewing}
                  onEdit={openEdit}
                  onToggleActive={setDeactivateTarget}
                />
              </div>

              <div className="mt-1.5 flex shrink-0 items-center justify-between gap-2 border-t border-line bg-page py-1.5 sm:mt-3 sm:py-2">
                <p className="truncate text-[0.7rem] text-ink-muted sm:text-sm">
                  <strong className="text-ink">
                    {t('students.rangeOf', {
                      from: rangeStart,
                      to: rangeEnd,
                      count: filtered.length,
                    })}
                  </strong>
                </p>
                <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                  <select
                    aria-label={t('students.rowsPerPageAria')}
                    className="input !w-auto !min-w-0 !rounded-lg !px-1.5 !py-1 !text-[0.7rem] sm:!px-2 sm:!py-1.5 sm:!text-sm"
                    value={String(pageSize)}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                  >
                    {PAGE_SIZES.map((n) => (
                      <option key={n} value={n}>
                        {t('students.perPage', { n })}
                      </option>
                    ))}
                  </select>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="!px-2"
                    disabled={safePage === 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                  >
                    {t('students.prev')}
                  </Button>
                  <span className="min-w-[3rem] text-center text-[0.7rem] font-semibold text-ink-muted sm:min-w-[4.5rem] sm:text-xs">
                    {safePage + 1}/{pageCount}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="!px-2"
                    disabled={safePage >= pageCount - 1}
                    onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                  >
                    {t('students.next')}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <StudentFormModal
        open={formOpen}
        editing={editing}
        submitting={submitting}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        onSubmit={(data, photo) => void handleSave(data, photo)}
      />

      <Modal open={Boolean(viewing)} title={t('students.detailsTitle')} onClose={() => setViewing(null)}>
        {viewing ? (
          <div className="space-y-2 text-sm">
            <div className="mb-3 flex justify-center">
              <StudentAvatar name={viewing.name} photoUrl={viewing.photoUrl} size="xl" preview />
            </div>
            <Detail label={t('students.detailName')} value={viewing.name} />
            <Detail label={t('students.detailStandard')} value={viewing.standard || emDash} />
            <Detail label={t('students.detailRoom')} value={viewing.roomNo || emDash} />
            <Detail
              label={t('students.detailParent')}
              value={
                viewing.parentName
                  ? `${viewing.parentName}${viewing.parentRelation ? ` (${viewing.parentRelation})` : ''}`
                  : emDash
              }
            />
            <Detail label={t('students.detailPhone')} value={viewing.parentPhone} />
            <Detail label={t('students.detailVillage')} value={viewing.village} />
            <Detail label={t('students.detailStatus')} value={viewing.active ? t('status.active') : t('status.inactive')} />
            <div className="mt-3 flex gap-2">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => {
                  const lines = [
                    `SGN — ${viewing.name}`,
                    viewing.standard ? `Std ${viewing.standard}` : null,
                    viewing.roomNo ? `Room ${viewing.roomNo}` : null,
                    viewing.village ? `Village ${viewing.village}` : null,
                  ].filter(Boolean)
                  window.open(
                    whatsappShareUrl(viewing.parentPhone, lines.join('\n')),
                    '_blank',
                  )
                }}
              >
                {t('students.whatsapp')}
              </Button>
              <Button className="flex-1" onClick={() => openEdit(viewing)}>
                {t('students.edit')}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>

      <StudentImportModal
        rows={importRows}
        importing={importing}
        onClose={() => setImportRows(null)}
        onConfirm={() => void confirmImport()}
      />

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        title={deactivateTarget?.active ? t('students.deactivateTitle') : t('students.activateTitle')}
        confirmLabel={deactivateTarget?.active ? t('students.deactivate') : t('students.activate')}
        danger={Boolean(deactivateTarget?.active)}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={() => {
          if (!deactivateTarget) return
          void (async () => {
            try {
              const nextActive = !deactivateTarget.active
              await setStudentActive(deactivateTarget.id, nextActive)
              patchStudent(deactivateTarget.id, { active: nextActive })
              toast(
                deactivateTarget.active ? t('students.deactivatedToast') : t('students.activatedToast'),
                'success',
              )
              setDeactivateTarget(null)
            } catch (err) {
              toast(friendlyError(err, t, 'students.updateFailed'), 'error')
            }
          })()
        }}
      >
        {deactivateTarget ? (
          <p>
            {deactivateTarget.active
              ? t('students.deactivateConfirm', { name: deactivateTarget.name })
              : t('students.activateConfirm', { name: deactivateTarget.name })}
          </p>
        ) : null}
      </ConfirmDialog>
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <p>
      <span className="text-ink-muted">{label}:</span> <strong>{value}</strong>
    </p>
  )
}
