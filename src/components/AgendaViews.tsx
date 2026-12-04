import { groupByRoom, groupByTime } from '../lib/filter'
import { formatDayLong, formatTime } from '../lib/format'
import { isLiveSession, isPastSession } from '../lib/liveSchedule'
import type { Session, ViewMode } from '../types'
import { SessionCard } from './SessionCard'

type Props = {
  sessions: Session[]
  timezone: string
  nowMs: number
  view: ViewMode
  isFavorite: (id: string) => boolean
  onToggleFavorite: (id: string) => void
  liveMode?: boolean
  activeTracks?: string[]
  onTrackFilter?: (track: string) => void
  onSpeakerSelect?: (speakerId: string) => void
}

const stickyGroupHeaderClass =
  'sticky z-10 -mx-3 mb-2 border-b border-line/70 bg-paper/95 px-3 py-2 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8'

function sessionFlags(session: Session, nowMs: number) {
  const past = isPastSession(session, nowMs)
  const live = !past && isLiveSession(session, nowMs)
  return { past, live }
}

export function AgendaViews({
  sessions,
  timezone,
  nowMs,
  view,
  isFavorite,
  onToggleFavorite,
  liveMode = false,
  activeTracks = [],
  onTrackFilter,
  onSpeakerSelect,
}: Props) {
  if (sessions.length === 0) {
    return (
      <div className="rise-in rounded-3xl border border-dashed border-fog bg-white/60 px-5 py-12 text-center">
        <p className="font-display text-xl font-bold text-ink sm:text-2xl">No sessions match</p>
        <p className="mt-2 text-sm text-ink/55">
          {liveMode
            ? 'No current or upcoming talks with these filters. Try showing past sessions.'
            : 'Try another room, day, track, or clear search. Favorites stay on this device.'}
        </p>
      </div>
    )
  }

  const renderCard = (session: Session, showTime = true) => {
    const { past, live } = sessionFlags(session, nowMs)
    return (
      <SessionCard
        key={session.id}
        session={session}
        timezone={timezone}
        favorite={isFavorite(session.id)}
        onToggleFavorite={() => onToggleFavorite(session.id)}
        showTime={showTime}
        past={past}
        live={live}
        activeTracks={activeTracks}
        onTrackFilter={onTrackFilter}
        onSpeakerSelect={onSpeakerSelect}
      />
    )
  }

  if (view === 'rooms') {
    const groups = groupByRoom(sessions)
    return (
      <div className="space-y-6">
        {groups.map((group, index) => (
          <section key={group.room} className="rise-in" style={{ animationDelay: `${index * 40}ms` }}>
            <header
              className={`${stickyGroupHeaderClass} flex items-end justify-between gap-3`}
              style={{ top: 'var(--filters-sticky-offset, 0px)' }}
            >
              <div className="min-w-0">
                <p className="text-[10px] font-semibold tracking-[0.16em] text-leaf-deep uppercase">
                  Room
                </p>
                <h2 className="font-display truncate text-lg font-bold text-ink sm:text-xl">
                  {group.room}
                </h2>
              </div>
              <p className="shrink-0 text-sm text-ink/50">{group.sessions.length}</p>
            </header>
            <div className="grid gap-2.5">{group.sessions.map((session) => renderCard(session))}</div>
          </section>
        ))}
      </div>
    )
  }

  const groups = groupByTime(sessions)
  let lastDay = ''

  return (
    <div className="space-y-5">
      {groups.map((group, index) => {
        const day = group.start.slice(0, 10)
        const showDay = day !== lastDay
        lastDay = day

        return (
          <section
            key={group.start}
            className="rise-in"
            style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}
          >
            <header
              className={stickyGroupHeaderClass}
              style={{ top: 'var(--filters-sticky-offset, 0px)' }}
            >
              {showDay && (
                <h2 className="mb-1.5 font-display text-base font-bold text-ink sm:text-lg">
                  {formatDayLong(group.start, timezone)}
                </h2>
              )}
              <div className="flex items-center gap-2">
                <span className="inline-flex min-h-7 shrink-0 items-center rounded-full border border-ink bg-ink px-3 text-xs font-medium text-leaf tabular-nums sm:text-sm">
                  {formatTime(group.start, timezone)}
                </span>
                <div className="h-px min-w-0 flex-1 bg-line" />
                <p className="shrink-0 text-[10px] font-normal tracking-wide text-ink/40 tabular-nums">
                  {group.sessions.length === 1
                    ? '1 session'
                    : `${group.sessions.length} sessions`}
                </p>
              </div>
            </header>
            <div className="grid gap-2.5">
              {group.sessions.map((session) => renderCard(session, false))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
