type Props = {
  conferenceName: string
  conferenceLogoUrl?: string
  query: string
  onQueryChange: (value: string) => void
  day: string | 'all'
  days: Array<{ key: string; label: string }>
  onDayChange: (value: string | 'all') => void
  room: string | 'all'
  rooms: string[]
  onRoomChange: (value: string | 'all') => void
  track: string | 'all'
  onTrackChange: (value: string | 'all') => void
  resultCount: number
  speakersMode?: boolean
  liveMode?: boolean
  showPastSessions?: boolean
  pastHiddenCount?: number
  onToggleShowPast?: () => void
}

export function Filters({
  conferenceName,
  conferenceLogoUrl,
  query,
  onQueryChange,
  day,
  days,
  onDayChange,
  room,
  rooms,
  onRoomChange,
  track,
  onTrackChange,
  resultCount,
  speakersMode = false,
  liveMode = false,
  showPastSessions = false,
  pastHiddenCount = 0,
  onToggleShowPast,
}: Props) {
  return (
    <>
      <header
        className="sticky top-0 z-20 border-b border-line/70 bg-paper/95 backdrop-blur-xl"
        style={{ paddingTop: 'max(0.35rem, env(safe-area-inset-top))' }}
      >
        <div className="mx-auto max-w-6xl space-y-2 px-3 pb-2.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5 pt-1">
            {conferenceLogoUrl ? (
              <img
                src={conferenceLogoUrl}
                alt=""
                width={40}
                height={40}
                className="size-9 shrink-0 rounded-lg object-contain sm:size-10"
                decoding="async"
              />
            ) : null}
            <h1 className="font-display min-w-0 truncate text-xl leading-tight font-bold text-ink sm:text-2xl">
              {conferenceName}
            </h1>
          </div>

          <label className="relative block min-w-0">
            <span className="sr-only">{speakersMode ? 'Search speakers' : 'Search sessions'}</span>
            <span className="pointer-events-none absolute inset-y-0 left-3.5 grid place-items-center text-ink/40">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
                <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
            <input
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={
                speakersMode ? 'Search speakers, companies, skills…' : 'Search talks, people, rooms…'
              }
              enterKeyHint="search"
              autoCapitalize="off"
              autoCorrect="off"
              className="min-h-11 w-full rounded-2xl border border-line bg-white pr-4 pl-11 text-base outline-none transition focus:border-leaf-deep focus:ring-4 focus:ring-leaf/30"
            />
          </label>

          {!speakersMode && (
            <div className="flex flex-col gap-2 pt-0.5">
              {liveMode && onToggleShowPast && (pastHiddenCount > 0 || showPastSessions) && (
                <button
                  type="button"
                  onClick={onToggleShowPast}
                  className={`min-h-11 rounded-2xl border px-3.5 text-left text-sm font-medium transition ${
                    showPastSessions
                      ? 'border-leaf-deep bg-mist text-leaf-deep'
                      : 'border-line bg-white text-ink/70 active:bg-mist'
                  }`}
                >
                  {showPastSessions
                    ? 'Hide past sessions'
                    : `Show past sessions (${pastHiddenCount})`}
                </button>
              )}

              <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <Chip active={day === 'all'} onClick={() => onDayChange('all')}>
                  All days
                </Chip>
                {days.map((item) => (
                  <Chip
                    key={item.key}
                    active={day === item.key}
                    onClick={() => onDayChange(item.key)}
                  >
                    {item.label}
                  </Chip>
                ))}
              </div>

              {track !== 'all' && (
                <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <Chip active onClick={() => onTrackChange('all')}>
                    {`${track} ×`}
                  </Chip>
                </div>
              )}

              <div className="flex items-center gap-2 pb-0.5">
                <label className="relative min-w-0 flex-1">
                  <span className="sr-only">Filter by room</span>
                  <select
                    value={room}
                    onChange={(event) => onRoomChange(event.target.value as string | 'all')}
                    className="min-h-11 w-full appearance-none rounded-2xl border border-line bg-white px-3.5 pr-10 text-base outline-none focus:border-leaf-deep"
                  >
                    <option value="all">All rooms</option>
                    {rooms.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-ink/40">
                    <svg viewBox="0 0 24 24" className="size-4" fill="none" aria-hidden="true">
                      <path
                        d="m6 9 6 6 6-6"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </label>
                <p className="flex min-h-11 shrink-0 items-center rounded-2xl border border-line bg-white px-3 text-sm text-ink/60">
                  <span className="font-semibold text-ink">{resultCount}</span>
                </p>
              </div>
            </div>
          )}
        </div>
      </header>
    </>
  )
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-11 shrink-0 rounded-full px-3.5 text-sm font-medium whitespace-nowrap transition ${
        active
          ? 'bg-ink text-leaf'
          : 'border border-line bg-white text-ink/70 active:bg-mist'
      }`}
    >
      {children}
    </button>
  )
}