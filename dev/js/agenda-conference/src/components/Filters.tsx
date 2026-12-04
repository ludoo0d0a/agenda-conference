import type { ViewMode } from '../types'

type Props = {
  query: string
  onQueryChange: (value: string) => void
  day: string | 'all'
  days: Array<{ key: string; label: string }>
  onDayChange: (value: string | 'all') => void
  room: string | 'all'
  rooms: string[]
  onRoomChange: (value: string | 'all') => void
  view: ViewMode
  onViewChange: (value: ViewMode) => void
  favoriteCount: number
  resultCount: number
}

const views: Array<{ id: ViewMode; label: string }> = [
  { id: 'timeline', label: 'By time' },
  { id: 'rooms', label: 'By room' },
  { id: 'favorites', label: 'Favorites' },
]

export function Filters({
  query,
  onQueryChange,
  day,
  days,
  onDayChange,
  room,
  rooms,
  onRoomChange,
  view,
  onViewChange,
  favoriteCount,
  resultCount,
}: Props) {
  return (
    <section className="sticky top-0 z-20 -mx-4 border-b border-line/70 bg-paper/85 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative block min-w-0 flex-1">
            <span className="sr-only">Search sessions</span>
            <span className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-ink/40">
              <svg viewBox="0 0 24 24" className="size-4.5" fill="none" aria-hidden="true">
                <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
            <input
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Search talks, speakers, companies, rooms…"
              className="w-full rounded-2xl border border-line bg-white/90 py-3 pr-4 pl-10 text-sm outline-none transition focus:border-leaf-deep focus:ring-4 focus:ring-leaf/30"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            <select
              value={day}
              onChange={(event) => onDayChange(event.target.value as string | 'all')}
              className="rounded-2xl border border-line bg-white/90 px-3 py-3 text-sm outline-none focus:border-leaf-deep"
              aria-label="Filter by day"
            >
              <option value="all">All days</option>
              {days.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.label}
                </option>
              ))}
            </select>

            <select
              value={room}
              onChange={(event) => onRoomChange(event.target.value as string | 'all')}
              className="max-w-[14rem] rounded-2xl border border-line bg-white/90 px-3 py-3 text-sm outline-none focus:border-leaf-deep"
              aria-label="Filter by room"
            >
              <option value="all">All rooms</option>
              {rooms.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-2xl border border-line bg-white/80 p-1">
            {views.map((item) => {
              const active = view === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onViewChange(item.id)}
                  className={`rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                    active ? 'bg-ink text-leaf' : 'text-ink/60 hover:text-ink'
                  }`}
                >
                  {item.label}
                  {item.id === 'favorites' && favoriteCount > 0 ? ` (${favoriteCount})` : ''}
                </button>
              )
            })}
          </div>

          <p className="text-sm text-ink/55">
            <span className="font-semibold text-ink">{resultCount}</span> session
            {resultCount === 1 ? '' : 's'}
          </p>
        </div>
      </div>
    </section>
  )
}
