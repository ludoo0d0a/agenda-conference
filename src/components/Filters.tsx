import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { VIEW_PATHS } from '../lib/routes'
import { Chip, ChipRow } from './Chip'

type Props = {
  conferenceName: string
  conferenceLogoUrl?: string
  conferenceWebsite?: string
  query: string
  onQueryChange: (value: string) => void
  selectedDays: string[]
  days: Array<{ key: string; label: string }>
  onClearDays: () => void
  onToggleDay: (value: string) => void
  selectedRooms: string[]
  rooms: string[]
  onClearRooms: () => void
  onToggleRoom: (value: string) => void
  selectedTracks: string[]
  onClearTracks: () => void
  onToggleTrack: (value: string) => void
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
  conferenceWebsite,
  query,
  onQueryChange,
  selectedDays,
  days,
  onClearDays,
  onToggleDay,
  selectedRooms,
  rooms,
  onClearRooms,
  onToggleRoom,
  selectedTracks,
  onClearTracks,
  onToggleTrack,
  resultCount,
  speakersMode = false,
  liveMode = false,
  showPastSessions = false,
  pastHiddenCount = 0,
  onToggleShowPast,
}: Props) {
  const headerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = headerRef.current
    if (!el) return

    const syncOffset = () => {
      document.documentElement.style.setProperty(
        '--filters-sticky-offset',
        `${el.offsetHeight}px`,
      )
    }

    syncOffset()
    const observer = new ResizeObserver(syncOffset)
    observer.observe(el)
    return () => {
      observer.disconnect()
      document.documentElement.style.removeProperty('--filters-sticky-offset')
    }
  }, [])

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-20 overflow-x-clip border-b border-line/70 bg-paper/95 backdrop-blur-xl"
        style={{ paddingTop: 'max(0.35rem, env(safe-area-inset-top))' }}
      >
        <div className="mx-auto w-full max-w-6xl min-w-0 space-y-2 px-3 pb-2.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center justify-between gap-3 pt-1">
            <Link
              to={VIEW_PATHS.timeline}
              className="flex min-w-0 items-center gap-2.5 rounded-lg outline-none transition active:opacity-80 focus-visible:ring-2 focus-visible:ring-leaf/40"
              aria-label="Home"
            >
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
            </Link>

            {conferenceWebsite ? (
              <a
                href={conferenceWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 rounded-lg px-1.5 py-1 text-sm font-medium text-ink/55 outline-none transition hover:text-ink focus-visible:ring-2 focus-visible:ring-leaf/40"
                aria-label="Official website"
              >
                <span className="hidden sm:inline">Official website</span>
                <svg viewBox="0 0 24 24" className="size-4" fill="none" aria-hidden="true">
                  <path
                    d="M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4M14 4h6m0 0v6m0-6L10 14"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            ) : null}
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
            <div className="flex flex-col gap-1.5 pt-0.5">
              {liveMode && onToggleShowPast && (pastHiddenCount > 0 || showPastSessions) && (
                <ChipRow>
                  <Chip size="xs" active={showPastSessions} onClick={onToggleShowPast}>
                    {showPastSessions
                      ? 'Hide past sessions'
                      : `Show past (${pastHiddenCount})`}
                  </Chip>
                </ChipRow>
              )}

              <ChipRow>
                <Chip size="xs" active={selectedDays.length === 0} onClick={onClearDays}>
                  All days
                </Chip>
                {days.map((item) => (
                  <Chip
                    key={item.key}
                    size="xs"
                    active={selectedDays.includes(item.key)}
                    onClick={() => onToggleDay(item.key)}
                  >
                    {item.label}
                  </Chip>
                ))}
              </ChipRow>

              {selectedTracks.length > 0 && (
                <ChipRow>
                  {selectedTracks.map((track) => (
                    <Chip key={track} size="xs" active onClick={() => onToggleTrack(track)}>
                      {`${track} ×`}
                    </Chip>
                  ))}
                  {selectedTracks.length > 1 ? (
                    <Chip size="xs" onClick={onClearTracks}>
                      Clear tracks
                    </Chip>
                  ) : null}
                </ChipRow>
              )}

              <div className="flex items-center gap-2 pb-0.5">
                <div className="min-w-0 flex-1">
                  <ChipRow>
                    <Chip
                      size="xs"
                      active={selectedRooms.length === 0}
                      onClick={onClearRooms}
                    >
                      All rooms
                    </Chip>
                    {rooms.map((name) => (
                      <Chip
                        key={name}
                        size="xs"
                        active={selectedRooms.includes(name)}
                        onClick={() => onToggleRoom(name)}
                      >
                        {name}
                      </Chip>
                    ))}
                  </ChipRow>
                </div>
                <p className="flex min-h-5 shrink-0 items-center rounded-full border border-line bg-white px-1.5 text-[9px] font-medium leading-none text-ink/60">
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
