import { BarChart3, CheckSquare, Home, Users, type LucideIcon } from 'lucide-react'

export const NAV_ITEMS: {
  to: string
  label: string
  end?: boolean
  Icon: LucideIcon
}[] = [
  { to: '/', label: 'Home', end: true, Icon: Home },
  { to: '/attendance', label: 'Attendance', Icon: CheckSquare },
  { to: '/students', label: 'Students', Icon: Users },
  { to: '/report', label: 'Report', Icon: BarChart3 },
]
