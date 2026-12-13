import * as XLSX from 'xlsx'
import { phoneValidationError, normalizeIndiaPhone } from '../lib/phone'
import {
  EXCEL_COLUMNS,
  REQUIRED_STUDENT_FIELDS,
  type Student,
  type StudentInput,
} from '../types'

export interface ImportPreviewRow {
  rowNumber: number
  data: StudentInput
  errors: string[]
}

function cell(row: Record<string, unknown>, key: string): string {
  const value = row[key]
  if (value === undefined || value === null) return ''
  return String(value).trim()
}

function isBlankRow(data: StudentInput): boolean {
  return !EXCEL_COLUMNS.some((key) => String(data[key as keyof StudentInput] ?? '').trim())
}

export function downloadSampleTemplate(): void {
  const headers = [...EXCEL_COLUMNS]
  const sample = [
    {
      name: 'Aarav Patel',
      standard: '6',
      roomNo: '101',
      rollNo: '1',
      parentName: 'Ramesh Patel',
      parentRelation: 'Father',
      parentPhone: '9876543210',
      parentPhoneAlt: '',
      parentOccupation: 'Farmer',
      village: 'Naranpar',
      taluka: 'Bhuj',
      district: 'Kutch',
      state: 'Gujarat',
      pincode: '370429',
      addressNote: '',
    },
  ]
  const sheet = XLSX.utils.json_to_sheet(sample, { header: headers })
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, 'Students')
  XLSX.writeFile(book, 'gurukul-students-template.xlsx')
}

export function exportStudentsToExcel(students: Student[]): void {
  const rows = students.map((s) => ({
    name: s.name,
    standard: s.standard,
    roomNo: s.roomNo,
    rollNo: s.rollNo ?? '',
    parentName: s.parentName,
    parentRelation: s.parentRelation,
    parentPhone: s.parentPhone,
    parentPhoneAlt: s.parentPhoneAlt ?? '',
    parentOccupation: s.parentOccupation ?? '',
    village: s.village,
    taluka: s.taluka ?? '',
    district: s.district ?? '',
    state: s.state ?? '',
    pincode: s.pincode ?? '',
    addressNote: s.addressNote ?? '',
    active: s.active ? 'yes' : 'no',
  }))
  const headers = [...EXCEL_COLUMNS, 'active'] as string[]
  const sheet = XLSX.utils.json_to_sheet(rows, { header: headers })
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, 'Students')
  XLSX.writeFile(book, `gurukul-students-${Date.now()}.xlsx`)
}

export async function parseStudentsExcel(file: File): Promise<ImportPreviewRow[]> {
  const buffer = await file.arrayBuffer()
  const book = XLSX.read(buffer, { type: 'array' })
  const sheetName = book.SheetNames[0]
  if (!sheetName) return []
  const sheet = book.Sheets[sheetName]
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: '',
  })

  const rows: ImportPreviewRow[] = []
  for (let index = 0; index < rawRows.length; index++) {
    const row = rawRows[index]
    const rawPhone = cell(row, 'parentPhone')
    const normalizedPhone = normalizeIndiaPhone(rawPhone)
    const data: StudentInput = {
      name: cell(row, 'name'),
      standard: cell(row, 'standard'),
      roomNo: cell(row, 'roomNo'),
      rollNo: cell(row, 'rollNo') || undefined,
      parentName: cell(row, 'parentName'),
      parentRelation: cell(row, 'parentRelation') || '',
      parentPhone: normalizedPhone ?? rawPhone,
      parentPhoneAlt: cell(row, 'parentPhoneAlt') || undefined,
      parentOccupation: cell(row, 'parentOccupation') || undefined,
      village: cell(row, 'village'),
      taluka: cell(row, 'taluka') || undefined,
      district: cell(row, 'district') || undefined,
      state: cell(row, 'state') || 'Gujarat',
      pincode: cell(row, 'pincode') || undefined,
      addressNote: cell(row, 'addressNote') || undefined,
      active: true,
    }

    if (isBlankRow(data)) continue

    const errors: string[] = []
    for (const field of REQUIRED_STUDENT_FIELDS) {
      if (!data[field]) errors.push(`Missing ${field}`)
    }
    const phoneErr = phoneValidationError(rawPhone)
    if (phoneErr && !errors.includes('Missing parentPhone')) errors.push(phoneErr)

    rows.push({ rowNumber: index + 2, data, errors })
  }
  return rows
}

/** Flag rows that collide with roster or with another row in this file (by phone). */
export function annotateImportDuplicates(
  rows: ImportPreviewRow[],
  existing: Student[],
): ImportPreviewRow[] {
  const rosterPhones = new Set(
    existing
      .map((s) => normalizeIndiaPhone(s.parentPhone))
      .filter((p): p is string => Boolean(p)),
  )
  const seenInFile = new Map<string, number>()

  return rows.map((row) => {
    const errors = [...row.errors]
    const phone = normalizeIndiaPhone(row.data.parentPhone)
    if (phone) {
      if (rosterPhones.has(phone)) {
        errors.push('Duplicate phone already in roster')
      }
      const firstRow = seenInFile.get(phone)
      if (firstRow !== undefined) {
        errors.push(`Duplicate phone in file (also row ${firstRow})`)
      } else {
        seenInFile.set(phone, row.rowNumber)
      }
    }
    return { ...row, errors: [...new Set(errors)] }
  })
}
