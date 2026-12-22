import { LogOut } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useLocale } from '../../i18n/LocaleContext'
import { NAV_ITEMS } from '../../lib/nav'

export function BottomNav({ onLogout }: { onLogout: () => void }) {
  const { user } = useAuth()
  const { t } = useLocale()
  const email = user?.email ?? t('nav.staffFallback')

  return (
    <nav className="bottom-nav" aria-label={t('nav.mainAria')}>
      <div className="mx-auto flex h-12 max-w-lg items-stretch gap-0.5 px-1.5">
        <div className="grid min-w-0 flex-1 grid-cols-4 gap-0.5">
          {NAV_ITEMS.map(({ to, labelKey, end, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                [
                  'flex h-full flex-col items-center justify-center gap-0 rounded-lg text-[0.62rem] font-semibold',
                  isActive ? 'bg-brand-light text-brand' : 'text-ink-muted',
                ].join(' ')
              }
            >
              <Icon className="h-4 w-4" />
              <span>{t(labelKey)}</span>
            </NavLink>
          ))}
        </div>
        <button
          type="button"
          className="flex w-11 shrink-0 flex-col items-center justify-center gap-0 rounded-lg text-[0.62rem] font-semibold text-ink-muted hover:bg-page hover:text-ink"
          title={t('nav.signOutTitle', { email })}
          aria-label={t('nav.signOut')}
          onClick={onLogout}
        >
          <LogOut className="h-4 w-4" />
          <span>{t('nav.signOutShort')}</span>
        </button>
      </div>
    </nav>
  )
}
