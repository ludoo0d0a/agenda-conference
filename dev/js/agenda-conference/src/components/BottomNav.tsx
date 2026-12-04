import type { ViewMode } from '../types'

type Props = {
  view: ViewMode
  onViewChange: (view: ViewMode) => void
  favoriteCount: number
  onOpenConfig: () => void
  dirty: boolean
}

const items: Array<{ id: ViewMode; label: string; icon: 'time' | 'room' | 'star' }> = [
  { id: 'timeline', label: 'Time', icon: 'time' },
  { id: 'rooms', label: 'Rooms', icon: 'room' },
  { id: 'favorites', label: 'Saved', icon: 'star' },
]

function Icon({ name, active }: { name: 'time' | 'room' | 'star' | 'gear'; active?: boolean }) {
  const stroke = active ? 'currentColor' : 'currentColor'
  if (name === 'time') {
    return (
      <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="8" stroke={stroke} strokeWidth="1.8" />
        <path d="M12 8v4.5L15 15" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    )
  }
  if (name === 'room') {
    return (
      <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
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
  if (name === 'star') {
    return (
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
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
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="3" stroke={stroke} strokeWidth="1.8" />
      <path
        d="M12 3.5v2.2M12 18.3v2.2M4.8 6.8l1.6 1.6M17.6 15.6l1.6 1.6M3.5 12h2.2M18.3 12h2.2M4.8 17.2l1.6-1.6M17.6 8.4l1.6-1.6"
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function BottomNav({
  view,
  onViewChange,
  favoriteCount,
  onOpenConfig,
  dirty,
}: Props) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line/80 bg-paper/95 backdrop-blur-xl"
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
      aria-label="Primary"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-4 gap-1 px-2 pt-2">
        {items.map((item) => {
          const active = view === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onViewChange(item.id)}
              className={`relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-semibold tracking-wide transition ${
                active ? 'bg-ink text-leaf' : 'text-ink/55 active:bg-white'
              }`}
            >
              <Icon name={item.icon} active={active} />
              <span>
                {item.label}
                {item.id === 'favorites' && favoriteCount > 0 ? ` ${favoriteCount}` : ''}
              </span>
            </button>
          )
        })}
        <button
          type="button"
          onClick={onOpenConfig}
          className="relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-semibold tracking-wide text-ink/55 transition active:bg-white"
        >
          <Icon name="gear" />
          <span>Setup{dirty ? ' ·' : ''}</span>
        </button>
      </div>
    </nav>
  )
}
