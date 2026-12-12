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
import { StudentCards } from '../components/students/StudentCards'
import { StudentFiltersBar } from '../components/students/StudentFiltersBar'
import { StudentFormModal } from '../components/students/StudentFormModal'
import { StudentImportModal } from '../components/students/StudentImportModal'
import { StudentTable } from '../components/students/StudentTable'
import { StatTile } from '../components/home/StatTile'
import { useStudentsContext } from '../contexts/StudentsContext'
import { useToast } from '../contexts/ToastContext'
import { toDateId } from '../lib/dates'
import { friendlyError } from '../lib/errors'
import { filterStudents, uniqueSorted } from '../lib/filters'
import {
  bulkCreateStudents,
  createStudent,
  setStudentActive,
  updateStudent,
} from '../services/students'
import {
  downloadSampleTemplate,
  exportStudentsToExcel,
  parseStudentsExcel,
  type ImportPreviewRow,
} from '../services/excel'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { EmptyState } from '../ui/EmptyState'
import { Modal } from '../ui/Modal'
import { Select } from '../ui/Select'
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

  async function handleSave(data: StudentInput) {
    if (submitting) return
    setSubmitting(true)
    try {
      if (editing) {
        await updateStudent(editing.id, data)
        upsertStudent({
          ...editing,
          ...data,
          id: editing.id,
          updatedAt: Date.now(),
        })
        toast('Student updated', 'success')
      } else {
        const id = await createStudent(data)
        upsertStudent({
          ...data,
          id,
          active: data.active !== false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        })
        toast('Student added', 'success')
      }
      setFormOpen(false)
      setEditing(null)
    } catch (err) {
      toast(friendlyError(err, 'Could not save student'), 'error')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleImportFile(file: File) {
    try {
      const rows = await parseStudentsExcel(file)
      setImportRows(rows)
    } catch (err) {
      toast(friendlyError(err, 'Could not read Excel'), 'error')
    }
  }

  async function confirmImport() {
    if (!importRows || importing) return
    const valid = importRows.filter((r) => r.errors.length === 0).map((r) => r.data)
    if (!valid.length) {
      toast('No valid rows to import', 'error')
      return
    }
    setImporting(true)
    try {
      const count = await bulkCreateStudents(valid)
      await refresh()
      setImportRows(null)
      toast(`Imported ${count} students`, 'success')
    } catch (err) {
      toast(friendlyError(err, 'Import failed'), 'error')
    } finally {
      setImporting(false)
    }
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

      <div className="page-scroll">
        <div className="page-inner">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">Students</h1>
              <p className="mt-0.5 text-sm text-ink-muted">
                Manage all students, add new students or import from Excel.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={openAdd}>
                <Plus className="h-4 w-4" />
                Add Student
              </Button>
              <div className="relative lg:hidden">
                <Button
                  variant="secondary"
                  onClick={(e) => {
                    e.stopPropagation()
                    setMenuOpen((v) => !v)
                  }}
                >
                  <MoreVertical className="h-4 w-4" />
                  More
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
                      <Upload className="h-4 w-4" /> Import Excel
                    </button>
                    <button
                      type="button"
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-page"
                      onClick={() => {
                        downloadSampleTemplate()
                        setMenuOpen(false)
                      }}
                    >
                      <Download className="h-4 w-4" /> Template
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
                      <FileSpreadsheet className="h-4 w-4" /> Export
                    </button>
                  </div>
                ) : null}
              </div>
              <div className="hidden gap-2 lg:flex">
                <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
                  <Upload className="h-4 w-4" /> Import Excel
                </Button>
                <Button variant="secondary" size="sm" onClick={() => downloadSampleTemplate()}>
                  <Download className="h-4 w-4" /> Template
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!activeStudents.length}
                  onClick={() => exportStudentsToExcel(activeStudents)}
                >
                  <FileSpreadsheet className="h-4 w-4" /> Export
                </Button>
              </div>
            </div>
          </div>

          <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile
              label="Total Students"
              value={students.length}
              icon={<Users className="h-4 w-4" />}
              tone="sky"
            />
            <StatTile
              label="Active"
              value={activeStudents.length}
              icon={<CheckCircle2 className="h-4 w-4" />}
              tone="present"
            />
            <StatTile
              label="Inactive"
              value={inactiveCount}
              icon={<PauseCircle className="h-4 w-4" />}
              tone="absent"
            />
            <StatTile
              label="Today Added"
              value={todayAdded}
              icon={<UserPlus className="h-4 w-4" />}
              tone="brand"
            />
          </div>

          <div className="card mb-4 p-3 sm:p-4">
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
              searchPlaceholder="Search by name, phone, village…"
            />
          </div>

          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="card p-4">
              <EmptyState
                title="No students found"
                message="Add a student or import from Excel."
                action={<Button onClick={openAdd}>Add Student</Button>}
              />
            </div>
          ) : (
            <>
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
              <StudentTable
                students={pageRows}
                rangeStart={rangeStart}
                onView={setViewing}
                onEdit={openEdit}
                onToggleActive={setDeactivateTarget}
              />

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-ink-muted">
                  Showing{' '}
                  <strong className="text-ink">
                    {rangeStart}–{rangeEnd}
                  </strong>{' '}
                  of <strong className="text-ink">{filtered.length}</strong> students
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Select
                    className="!w-auto min-w-[120px]"
                    value={String(pageSize)}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    options={PAGE_SIZES.map((n) => ({
                      value: String(n),
                      label: `${n} per page`,
                    }))}
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={safePage === 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                  >
                    Previous
                  </Button>
                  <span className="min-w-[4.5rem] text-center text-xs font-semibold text-ink-muted">
                    {safePage + 1} / {pageCount}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={safePage >= pageCount - 1}
                    onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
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
        onSubmit={(data) => void handleSave(data)}
      />

      <Modal open={Boolean(viewing)} title="Student details" onClose={() => setViewing(null)}>
        {viewing ? (
          <div className="space-y-2 text-sm">
            <Detail label="Name" value={viewing.name} />
            <Detail label="Standard" value={viewing.standard} />
            <Detail label="Room" value={viewing.roomNo} />
            <Detail
              label="Parent"
              value={`${viewing.parentName} (${viewing.parentRelation})`}
            />
            <Detail label="Phone" value={viewing.parentPhone} />
            <Detail label="Village" value={viewing.village} />
            <Detail label="Status" value={viewing.active ? 'Active' : 'Inactive'} />
            <Button className="mt-3 w-full" onClick={() => openEdit(viewing)}>
              Edit Student
            </Button>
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
        title={deactivateTarget?.active ? 'Deactivate student?' : 'Activate student?'}
        confirmLabel={deactivateTarget?.active ? 'Deactivate' : 'Activate'}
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
                deactivateTarget.active ? 'Student deactivated' : 'Student activated',
                'success',
              )
              setDeactivateTarget(null)
            } catch (err) {
              toast(friendlyError(err, 'Update failed'), 'error')
            }
          })()
        }}
      >
        {deactivateTarget ? (
          <p>
            {deactivateTarget.active ? 'Deactivate' : 'Activate'}{' '}
            <strong>{deactivateTarget.name}</strong>?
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
