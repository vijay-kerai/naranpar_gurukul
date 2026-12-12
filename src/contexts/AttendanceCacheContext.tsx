import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  getAttendanceDay,
  listAttendanceInRange,
  saveAttendanceDay,
} from '../services/attendance'
import type { AttendanceDay, AttendanceMark, AttendanceSummary } from '../types'

interface AttendanceCacheContextValue {
  /** Bumps when cache entries are invalidated so consumers can refetch. */
  version: number
  getDay: (dateId: string) => Promise<AttendanceDay | null>
  getMonth: (startDateId: string, endDateId: string) => Promise<AttendanceDay[]>
  saveDay: (
    dateId: string,
    marks: Record<string, AttendanceMark>,
    studentIds: string[],
  ) => Promise<AttendanceSummary>
  /** Clear cached days/months and bump version so pages refetch. */
  invalidate: () => void
}

const AttendanceCacheContext = createContext<AttendanceCacheContextValue | null>(null)

function monthKey(startDateId: string, endDateId: string) {
  return `${startDateId}:${endDateId}`
}

export function AttendanceCacheProvider({ children }: { children: ReactNode }) {
  const [version, setVersion] = useState(0)
  const dayCache = useRef(new Map<string, AttendanceDay | null>())
  const monthCache = useRef(new Map<string, AttendanceDay[]>())
  const dayInflight = useRef(new Map<string, Promise<AttendanceDay | null>>())
  const monthInflight = useRef(new Map<string, Promise<AttendanceDay[]>>())

  const bump = useCallback(() => setVersion((v) => v + 1), [])

  const invalidate = useCallback(() => {
    dayCache.current.clear()
    monthCache.current.clear()
    dayInflight.current.clear()
    monthInflight.current.clear()
    bump()
  }, [bump])

  const getDay = useCallback(async (dateId: string) => {
    if (dayCache.current.has(dateId)) {
      return dayCache.current.get(dateId) ?? null
    }
    const pending = dayInflight.current.get(dateId)
    if (pending) return pending

    const request = getAttendanceDay(dateId)
      .then((day) => {
        dayCache.current.set(dateId, day)
        return day
      })
      .finally(() => {
        dayInflight.current.delete(dateId)
      })

    dayInflight.current.set(dateId, request)
    return request
  }, [])

  const getMonth = useCallback(async (startDateId: string, endDateId: string) => {
    const key = monthKey(startDateId, endDateId)
    if (monthCache.current.has(key)) {
      return monthCache.current.get(key) ?? []
    }
    const pending = monthInflight.current.get(key)
    if (pending) return pending

    const request = listAttendanceInRange(startDateId, endDateId)
      .then((days) => {
        monthCache.current.set(key, days)
        for (const day of days) {
          dayCache.current.set(day.date, day)
        }
        return days
      })
      .finally(() => {
        monthInflight.current.delete(key)
      })

    monthInflight.current.set(key, request)
    return request
  }, [])

  const saveDay = useCallback(
    async (
      dateId: string,
      marks: Record<string, AttendanceMark>,
      studentIds: string[],
    ) => {
      const summary = await saveAttendanceDay(dateId, marks, studentIds)
      dayCache.current.set(dateId, {
        id: dateId,
        date: dateId,
        takenBy: '',
        takenAt: Date.now(),
        summary,
        marks,
      })
      for (const key of [...monthCache.current.keys()]) {
        const [start, end] = key.split(':')
        if (start && end && dateId >= start && dateId <= end) {
          monthCache.current.delete(key)
          monthInflight.current.delete(key)
        }
      }
      bump()
      return summary
    },
    [bump],
  )

  const value = useMemo<AttendanceCacheContextValue>(
    () => ({ version, getDay, getMonth, saveDay, invalidate }),
    [version, getDay, getMonth, saveDay, invalidate],
  )

  return (
    <AttendanceCacheContext.Provider value={value}>{children}</AttendanceCacheContext.Provider>
  )
}

export function useAttendanceCache() {
  const ctx = useContext(AttendanceCacheContext)
  if (!ctx) throw new Error('useAttendanceCache must be used within AttendanceCacheProvider')
  return ctx
}
