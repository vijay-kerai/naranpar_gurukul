import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
} from 'firebase/firestore'
import { isFutureDateId } from '../lib/dates'
import { auth, db } from '../lib/firebase'
import type {
  AttendanceDay,
  AttendanceMark,
  AttendanceSummary,
} from '../types'

function emptySummary(total = 0): AttendanceSummary {
  return { present: 0, absent: 0, leave: 0, total }
}

const REMARK_MAX = 200

export function sanitizeMarks(
  marks: Record<string, AttendanceMark>,
): Record<string, AttendanceMark> {
  const out: Record<string, AttendanceMark> = {}
  for (const [id, mark] of Object.entries(marks)) {
    if (!mark?.status) continue
    const remark =
      mark.status === 'A' || mark.status === 'L'
        ? mark.remark?.trim().slice(0, REMARK_MAX)
        : undefined
    out[id] = remark
      ? { status: mark.status, updatedAt: mark.updatedAt, remark }
      : { status: mark.status, updatedAt: mark.updatedAt }
  }
  return out
}

export function summarizeMarks(
  marks: Record<string, AttendanceMark>,
  studentIds: string[],
): AttendanceSummary {
  const summary = emptySummary(studentIds.length)
  for (const id of studentIds) {
    const status = marks[id]?.status
    if (status === 'P') summary.present += 1
    else if (status === 'A') summary.absent += 1
    else if (status === 'L') summary.leave += 1
  }
  return summary
}

export async function getAttendanceDay(dateId: string): Promise<AttendanceDay | null> {
  const snap = await getDoc(doc(db, 'attendance', dateId))
  if (!snap.exists()) return null
  const data = snap.data()
  return {
    id: snap.id,
    date: String(data.date ?? dateId),
    takenBy: String(data.takenBy ?? ''),
    takenAt: Number(data.takenAt ?? 0),
    summary: (data.summary as AttendanceSummary) ?? emptySummary(),
    marks: (data.marks as Record<string, AttendanceMark>) ?? {},
  }
}

export async function saveAttendanceDay(
  dateId: string,
  marks: Record<string, AttendanceMark>,
  studentIds: string[],
): Promise<AttendanceSummary> {
  if (isFutureDateId(dateId)) {
    throw new Error('Cannot save attendance for a future date')
  }
  const uid = auth.currentUser?.uid
  if (!uid) throw new Error('Not signed in')
  const summary = summarizeMarks(marks, studentIds)
  const takenAt = Date.now()
  const cleanMarks = sanitizeMarks(marks)
  // Full write so removed student mark keys are not left behind (merge merges map keys).
  await setDoc(doc(db, 'attendance', dateId), {
    date: dateId,
    takenBy: uid,
    takenAt,
    summary,
    marks: cleanMarks,
  })
  return summary
}

export async function listAttendanceInRange(
  startDateId: string,
  endDateId: string,
): Promise<AttendanceDay[]> {
  const q = query(
    collection(db, 'attendance'),
    where('date', '>=', startDateId),
    where('date', '<=', endDateId),
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => {
    const data = d.data()
    return {
      id: d.id,
      date: String(data.date ?? d.id),
      takenBy: String(data.takenBy ?? ''),
      takenAt: Number(data.takenAt ?? 0),
      summary: (data.summary as AttendanceSummary) ?? emptySummary(),
      marks: (data.marks as Record<string, AttendanceMark>) ?? {},
    }
  })
}

