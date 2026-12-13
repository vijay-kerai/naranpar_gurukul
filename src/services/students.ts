import {
  addDoc,
  collection,
  deleteField,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { Student, StudentInput } from '../types'

const studentsCol = collection(db, 'students')

const OPTIONAL_STRING_KEYS = [
  'standard',
  'roomNo',
  'rollNo',
  'parentName',
  'parentRelation',
  'parentPhoneAlt',
  'parentOccupation',
  'taluka',
  'district',
  'state',
  'pincode',
  'addressNote',
  'photoUrl',
] as const

function mapStudent(id: string, data: Record<string, unknown>): Student {
  return {
    id,
    name: String(data.name ?? ''),
    standard: String(data.standard ?? ''),
    roomNo: String(data.roomNo ?? ''),
    rollNo: data.rollNo ? String(data.rollNo) : undefined,
    parentName: String(data.parentName ?? ''),
    parentRelation: String(data.parentRelation ?? ''),
    parentPhone: String(data.parentPhone ?? ''),
    parentPhoneAlt: data.parentPhoneAlt ? String(data.parentPhoneAlt) : undefined,
    parentOccupation: data.parentOccupation ? String(data.parentOccupation) : undefined,
    village: String(data.village ?? ''),
    taluka: data.taluka ? String(data.taluka) : undefined,
    district: data.district ? String(data.district) : undefined,
    state: data.state ? String(data.state) : undefined,
    pincode: data.pincode ? String(data.pincode) : undefined,
    addressNote: data.addressNote ? String(data.addressNote) : undefined,
    photoUrl: data.photoUrl ? String(data.photoUrl) : undefined,
    active: data.active !== false,
    createdAt: typeof data.createdAtMs === 'number' ? data.createdAtMs : undefined,
    updatedAt: typeof data.updatedAtMs === 'number' ? data.updatedAtMs : undefined,
  }
}

function cleanInput(input: Partial<StudentInput>, { clearEmpty = false } = {}) {
  const out: Record<string, unknown> = {}
  const keys: (keyof StudentInput)[] = [
    'name',
    'standard',
    'roomNo',
    'rollNo',
    'parentName',
    'parentRelation',
    'parentPhone',
    'parentPhoneAlt',
    'parentOccupation',
    'village',
    'taluka',
    'district',
    'state',
    'pincode',
    'addressNote',
    'photoUrl',
    'active',
  ]

  for (const key of keys) {
    const value = input[key]
    if (value === undefined) continue
    if (typeof value === 'string') {
      const trimmed = value.trim()
      if (!trimmed) {
        if (clearEmpty && (OPTIONAL_STRING_KEYS as readonly string[]).includes(key)) {
          out[key] = deleteField()
        }
        continue
      }
      out[key] = trimmed
      continue
    }
    out[key] = value
  }

  if (out.active === undefined && !clearEmpty) out.active = true
  return out
}

export async function listStudents(includeInactive = false): Promise<Student[]> {
  const snap = await getDocs(query(studentsCol, orderBy('name')))
  const rows = snap.docs.map((d) => mapStudent(d.id, d.data() as Record<string, unknown>))
  return includeInactive ? rows : rows.filter((s) => s.active)
}

export async function createStudent(input: StudentInput): Promise<string> {
  const now = Date.now()
  const ref = await addDoc(studentsCol, {
    ...cleanInput(input),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    createdAtMs: now,
    updatedAtMs: now,
  })
  return ref.id
}

export async function updateStudent(id: string, input: Partial<StudentInput>): Promise<void> {
  const now = Date.now()
  await updateDoc(doc(db, 'students', id), {
    ...cleanInput(input, { clearEmpty: true }),
    updatedAt: serverTimestamp(),
    updatedAtMs: now,
  })
}

export async function setStudentActive(id: string, active: boolean): Promise<void> {
  await updateDoc(doc(db, 'students', id), {
    active,
    updatedAt: serverTimestamp(),
    updatedAtMs: Date.now(),
  })
}

export async function bulkCreateStudents(inputs: StudentInput[]): Promise<number> {
  let written = 0
  // Firestore allows max 500 ops per batch
  const chunkSize = 450
  for (let i = 0; i < inputs.length; i += chunkSize) {
    const chunk = inputs.slice(i, i + chunkSize)
    const batch = writeBatch(db)
    const now = Date.now()
    for (const input of chunk) {
      const ref = doc(studentsCol)
      batch.set(ref, {
        ...cleanInput(input),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdAtMs: now,
        updatedAtMs: now,
      })
    }
    await batch.commit()
    written += chunk.length
  }
  return written
}
