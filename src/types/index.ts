export type AttendanceStatus = 'P' | 'A' | 'L'

export type ParentRelation = 'Father' | 'Mother' | 'Guardian'

export interface Student {
  id: string
  name: string
  standard: string
  roomNo: string
  rollNo?: string
  parentName: string
  parentRelation: ParentRelation | string
  parentPhone: string
  parentPhoneAlt?: string
  parentOccupation?: string
  village: string
  photoUrl?: string
  taluka?: string
  district?: string
  state?: string
  pincode?: string
  addressNote?: string
  active: boolean
  createdAt?: number
  updatedAt?: number
}

export type StudentInput = Omit<Student, 'id' | 'createdAt' | 'updatedAt'>

export interface AttendanceMark {
  status: AttendanceStatus
  updatedAt: number
  /** Optional note for absent or leave. */
  remark?: string
}

export interface AttendanceSummary {
  present: number
  absent: number
  leave: number
  total: number
}

export interface AttendanceDay {
  id: string
  date: string
  takenBy: string
  takenAt: number
  summary: AttendanceSummary
  marks: Record<string, AttendanceMark>
}

export const REQUIRED_STUDENT_FIELDS = [
  'name',
  'parentPhone',
  'village',
] as const

export const EXCEL_COLUMNS = [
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
] as const

