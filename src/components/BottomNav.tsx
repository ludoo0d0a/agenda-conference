import { NavLink, useLocation } from 'react-router-dom'
import { VIEW_PATHS, withSearch } from '../lib/routes'
import type { ViewMode } from '../types'

const items: Array<{ id: ViewMode; label: string; icon: 'time' | 'room' | 'people' | 'star' }> = [
  { id: 'timeline', label: 'Time', icon: 'time' },
  { id: 'rooms', label: 'Rooms', icon: 'room' },
  { id: 'speakers', label: 'Speakers', icon: 'people' },
  { id: 'favorites', label: 'Favorites', icon: 'star' },
]

function Icon({ name, active }: { name: 'time' | 'room' | 'people' | 'star'; active?: boolean }) {
  const stroke = 'currentColor'
  if (name === 'time') {
    return (
      <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="8" stroke={stroke} strokeWidth="1.8" />
        <path d="M12 8v4.5L15 15" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    )
  }
  if (name === 'room') {
    return (
      <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" aria-hidden="true">
        <path
          d="M4 19V7.5L12 4l8 3.5V19"
          stroke={stroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M9 19v-6h6v6" stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    )
  }
  if (name === 'people') {
    return (
      <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" aria-hidden="true">
        <circle cx="9" cy="8" r="3.2" stroke={stroke} strokeWidth="1.8" />
        <path
          d="M3.5 18.5c.8-2.8 2.9-4.2 5.5-4.2s4.7 1.4 5.5 4.2"
          stroke={stroke}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="16.5" cy="9" r="2.4" stroke={stroke} strokeWidth="1.8" />
        <path
          d="M15.2 14.2c1.9.3 3.5 1.4 4.3 3.3"
          stroke={stroke}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
      <path
        d="M12 17.3 6.2 20.5l1.2-6.5L2.5 9.6l6.6-.9L12 2.8l2.9 5.9 6.6.9-4.9 4.4 1.2 6.5Z"
        fill={active ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function BottomNav({ view }: { view: ViewMode }) {
  const location = useLocation()

  return (
    <nav
      className="fixed bottom-0 left-1/2 z-40 w-[90%] max-w-md -translate-x-1/2 border border-line/80 bg-paper/95 backdrop-blur-xl"
      style={{
        marginBottom: 'max(0.5rem, env(safe-area-inset-bottom))',
        borderRadius: '1rem',
      }}
      aria-label="Primary"
    >
      <div className="grid grid-cols-4 gap-0.5 px-1 pt-1.5 pb-1.5 sm:gap-1 sm:px-2 sm:pt-2 sm:pb-2">
        {items.map((item) => {
          const active = view === item.id
          const to = withSearch(VIEW_PATHS[item.id], location.search)
          return (
            <NavLink
              key={item.id}
              to={to}
              className={`relative flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 text-[10px] font-semibold tracking-wide transition sm:min-h-14 sm:rounded-2xl sm:text-[11px] ${
                active ? 'bg-ink text-leaf' : 'text-ink/55 active:bg-white'
              }`}
            >
              <Icon name={item.icon} active={active} />
              <span className="max-w-full truncate">{item.label}</span>
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
