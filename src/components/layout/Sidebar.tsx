import { ChevronLeft, ChevronRight, LogOut } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useLocale } from '../../i18n/LocaleContext'
import { NAV_ITEMS } from '../../lib/nav'
import { BrandLogo } from '../BrandLogo'

export function Sidebar({
  collapsed,
  onToggle,
  onLogout,
}: {
  collapsed: boolean
  onToggle: () => void
  onLogout: () => void
}) {
  const { user } = useAuth()
  const { t } = useLocale()
  const initial = (user?.email?.[0] ?? 'G').toUpperCase()
  const email = user?.email ?? t('nav.staffFallback')

  return (
    <aside className={['sidebar', collapsed ? 'collapsed' : ''].join(' ')}>
      <div className="flex items-center gap-3 border-b border-line px-4 py-4">
        <BrandLogo size="sm" alt="" />
        {!collapsed ? (
          <div className="min-w-0">
            <p className="truncate text-[0.65rem] font-bold uppercase tracking-wider text-ink-muted">
              {t('nav.brandShort')}
            </p>
            <p className="truncate text-sm font-semibold text-ink">
              {t('nav.brandAttendance')}
            </p>
          </div>
        ) : null}
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3" aria-label={t('nav.mainAria')}>
        {NAV_ITEMS.map(({ to, labelKey, end, Icon }) => {
          const label = t(labelKey)
          return (
            <NavLink
              key={to}
              to={to}
              end={end}
              title={label}
              className={({ isActive }) =>
                [
                  'flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition',
                  isActive
                    ? 'bg-brand-light text-brand'
                    : 'text-ink-muted hover:bg-page hover:text-ink',
                  collapsed ? 'justify-center px-0' : '',
                ].join(' ')
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              {!collapsed ? <span>{label}</span> : null}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-line p-3">
        {!collapsed ? (
          <div className="mb-2 flex items-center gap-2 rounded-xl bg-page px-2.5 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
              {initial}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-ink">{t('nav.brandShort')}</p>
              <p className="truncate text-[0.65rem] text-ink-muted" title={email}>
                {email}
              </p>
            </div>
          </div>
        ) : null}

        <div className="relative flex gap-1">
          <button
            type="button"
            className="btn-ghost btn-sm flex-1"
            onClick={onLogout}
            title={email}
          >
            <LogOut className="h-4 w-4" />
            {!collapsed ? <span>{t('nav.logout')}</span> : null}
          </button>
          <button
            type="button"
            className="btn-ghost btn-sm !px-2"
            onClick={onToggle}
            title={collapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </aside>
  )
}
