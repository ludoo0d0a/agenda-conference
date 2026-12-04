import { Chip, ChipRow } from './Chip'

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
                <ChipRow>
                  <Chip active={showPastSessions} onClick={onToggleShowPast}>
                    {showPastSessions
                      ? 'Hide past sessions'
                      : `Show past (${pastHiddenCount})`}
                  </Chip>
                </ChipRow>
              )}

              <ChipRow>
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
              </ChipRow>

              {track !== 'all' && (
                <ChipRow>
                  <Chip active onClick={() => onTrackChange('all')}>
                    {`${track} ×`}
                  </Chip>
                </ChipRow>
              )}

              <div className="flex items-center gap-2 pb-0.5">
                <div className="min-w-0 flex-1">
                  <ChipRow>
                    <Chip active={room === 'all'} onClick={() => onRoomChange('all')}>
                      All rooms
                    </Chip>
                    {rooms.map((name) => (
                      <Chip
                        key={name}
                        active={room === name}
                        onClick={() => onRoomChange(name)}
                      >
                        {name}
                      </Chip>
                    ))}
                  </ChipRow>
                </div>
                <p className="flex min-h-11 shrink-0 items-center rounded-full border border-line bg-white px-3.5 text-sm font-medium text-ink/60">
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
