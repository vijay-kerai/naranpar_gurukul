import { BarChart3, CheckSquare, Home, Users, type LucideIcon } from 'lucide-react'
import type { MessageKey } from '../i18n/locales/en'

export const NAV_ITEMS: {
  to: string
  labelKey: MessageKey
  end?: boolean
  Icon: LucideIcon
}[] = [
  { to: '/', labelKey: 'nav.home', end: true, Icon: Home },
  { to: '/attendance', labelKey: 'nav.attendance', Icon: CheckSquare },
  { to: '/students', labelKey: 'nav.students', Icon: Users },
  { to: '/report', labelKey: 'nav.report', Icon: BarChart3 },
]
