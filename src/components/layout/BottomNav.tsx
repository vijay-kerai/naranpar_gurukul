import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '../../lib/nav'

export function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Main">
      <div className="mx-auto grid max-w-lg grid-cols-4 gap-1 px-2 py-1.5">
        {NAV_ITEMS.map(({ to, label, end, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              [
                'flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-[0.68rem] font-semibold',
                isActive ? 'bg-brand-light text-brand' : 'text-ink-muted',
              ].join(' ')
            }
          >
            <Icon className="h-5 w-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
