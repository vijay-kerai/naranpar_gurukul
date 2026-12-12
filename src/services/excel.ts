import * as XLSX from 'xlsx'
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
  }))
  const sheet = XLSX.utils.json_to_sheet(rows, { header: [...EXCEL_COLUMNS] })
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

  return rawRows.map((row, index) => {
    const data: StudentInput = {
      name: cell(row, 'name'),
      standard: cell(row, 'standard'),
      roomNo: cell(row, 'roomNo'),
      rollNo: cell(row, 'rollNo') || undefined,
      parentName: cell(row, 'parentName'),
      parentRelation: cell(row, 'parentRelation') || 'Guardian',
      parentPhone: cell(row, 'parentPhone'),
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

    const errors: string[] = []
    for (const field of REQUIRED_STUDENT_FIELDS) {
      if (!data[field]) errors.push(`Missing ${field}`)
    }
    return { rowNumber: index + 2, data, errors }
  })
}
