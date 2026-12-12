const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export function toDateId(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function isFutureDateId(dateId: string, today = toDateId()): boolean {
  return dateId.localeCompare(today) > 0
}

export function formatDisplayDate(date = new Date()): string {
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatMonthLabel(year: number, monthIndex: number): string {
  return `${months[monthIndex]} ${year}`
}

export function monthDateIds(year: number, monthIndex: number): string[] {
  const days = new Date(year, monthIndex + 1, 0).getDate()
  return Array.from({ length: days }, (_, i) => {
    const d = String(i + 1).padStart(2, '0')
    const m = String(monthIndex + 1).padStart(2, '0')
    return `${year}-${m}-${d}`
  })
}

export function parseYearMonth(value: string): { year: number; monthIndex: number } {
  const [y, m] = value.split('-').map(Number)
  return { year: y, monthIndex: (m || 1) - 1 }
}

export function currentYearMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}
