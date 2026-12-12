import { ChevronLeft, ChevronRight, Download, LogOut } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useInstallPrompt } from '../../hooks/useInstallPrompt'
import { NAV_ITEMS } from '../../lib/nav'

export function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean
  onToggle: () => void
}) {
  const { user, logout } = useAuth()
  const { canInstall, promptInstall } = useInstallPrompt()
  const initial = (user?.email?.[0] ?? 'G').toUpperCase()
  const email = user?.email ?? 'Staff'

  return (
    <aside className={['sidebar', collapsed ? 'collapsed' : ''].join(' ')}>
      <div className="flex items-center gap-3 border-b border-line px-4 py-4">
        <img
          src="/logo.png"
          alt=""
          className="h-10 w-10 rounded-full bg-brand-light object-contain p-0.5"
        />
        {!collapsed ? (
          <div className="min-w-0">
            <p className="truncate text-[0.65rem] font-bold uppercase tracking-wider text-ink-muted">
              Gurukul Naranpar
            </p>
            <p className="truncate text-sm font-semibold text-ink">Attendance</p>
          </div>
        ) : null}
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3">
        {NAV_ITEMS.map(({ to, label, end, Icon }) => (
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
        ))}
      </nav>

      <div className="border-t border-line p-3">
        {!collapsed ? (
          <div className="mb-2 flex items-center gap-2 rounded-xl bg-page px-2.5 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
              {initial}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-ink">Gurukul Naranpar</p>
              <p className="truncate text-[0.65rem] text-ink-muted" title={email}>
                {email}
              </p>
            </div>
          </div>
        ) : null}

        {canInstall ? (
          <button
            type="button"
            className={['btn-secondary btn-sm mb-1 w-full', collapsed ? '!px-2' : ''].join(' ')}
            title="Install app"
            onClick={() => void promptInstall()}
          >
            <Download className="h-4 w-4" />
            {!collapsed ? <span>Install app</span> : null}
          </button>
        ) : null}

        <div className="relative flex gap-1">
          <button
            type="button"
            className="btn-ghost btn-sm flex-1"
            onClick={() => void logout()}
            title={email}
          >
            <LogOut className="h-4 w-4" />
            {!collapsed ? <span>Logout</span> : null}
          </button>
          <button
            type="button"
            className="btn-ghost btn-sm !px-2"
            onClick={onToggle}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </aside>
  )
}
