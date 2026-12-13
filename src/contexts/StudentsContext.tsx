import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useLocale } from '../i18n/LocaleContext'
import { friendlyError } from '../lib/errors'
import { listStudents } from '../services/students'
import type { Student } from '../types'
import { useAuth } from './AuthContext'

interface StudentsContextValue {
  students: Student[]
  activeStudents: Student[]
  loading: boolean
  error: string | null
  refresh: (opts?: { silent?: boolean }) => Promise<void>
  upsertStudent: (student: Student) => void
  patchStudent: (id: string, patch: Partial<Student>) => void
}

const StudentsContext = createContext<StudentsContextValue | null>(null)

export function StudentsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const { t } = useLocale()
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async (opts?: { silent?: boolean }) => {
    if (!user) {
      setStudents([])
      setLoading(false)
      return
    }
    if (!opts?.silent) setLoading(true)
    setError(null)
    try {
      const rows = await listStudents(true)
      setStudents(rows)
    } catch (err) {
      setError(friendlyError(err, t, 'students.loadFailed'))
    } finally {
      if (!opts?.silent) setLoading(false)
    }
  }, [user, t])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const upsertStudent = useCallback((student: Student) => {
    setStudents((prev) => {
      const idx = prev.findIndex((s) => s.id === student.id)
      if (idx === -1) {
        return [...prev, student].sort((a, b) => a.name.localeCompare(b.name))
      }
      const next = [...prev]
      next[idx] = student
      return next.sort((a, b) => a.name.localeCompare(b.name))
    })
  }, [])

  const patchStudent = useCallback((id: string, patch: Partial<Student>) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch, updatedAt: Date.now() } : s)),
    )
  }, [])

  const value = useMemo<StudentsContextValue>(() => {
    const activeStudents = students.filter((s) => s.active)
    return {
      students,
      activeStudents,
      loading,
      error,
      refresh,
      upsertStudent,
      patchStudent,
    }
  }, [students, loading, error, refresh, upsertStudent, patchStudent])

  return <StudentsContext.Provider value={value}>{children}</StudentsContext.Provider>
}

export function useStudentsContext() {
  const ctx = useContext(StudentsContext)
  if (!ctx) throw new Error('useStudentsContext must be used within StudentsProvider')
  return ctx
}
