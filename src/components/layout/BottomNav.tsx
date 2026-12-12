import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '../../lib/nav'

export function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Main">
      <div className="mx-auto grid h-12 max-w-lg grid-cols-4 gap-0.5 px-1.5">
        {NAV_ITEMS.map(({ to, label, end, Icon }) => (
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
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
