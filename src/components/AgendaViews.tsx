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
  activeTrack?: string | 'all'
  onTrackFilter?: (track: string) => void
  onSpeakerSelect?: (speakerId: string) => void
}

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
  activeTrack = 'all',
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
        activeTrack={activeTrack}
        onTrackFilter={onTrackFilter}
        onSpeakerSelect={onSpeakerSelect}
      />
    )
  }

  if (view === 'rooms') {
    const groups = groupByRoom(sessions)
    return (
      <div className="space-y-8">
        {groups.map((group, index) => (
          <section key={group.room} className="rise-in" style={{ animationDelay: `${index * 40}ms` }}>
            <header className="mb-3 flex items-end justify-between gap-3 border-b border-line pb-2.5">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-[0.16em] text-leaf-deep uppercase">
                  Room
                </p>
                <h2 className="font-display truncate text-xl font-bold text-ink sm:text-2xl">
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
    <div className="space-y-6">
      {groups.map((group, index) => {
        const day = group.start.slice(0, 10)
        const showDay = day !== lastDay
        lastDay = day

        return (
          <div
            key={group.start}
            className="rise-in"
            style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}
          >
            {showDay && (
              <h2 className="mb-3 font-display text-xl font-bold text-ink sm:text-2xl">
                {formatDayLong(group.start, timezone)}
              </h2>
            )}

            <div className="mb-2 flex items-center gap-2 md:hidden">
              <span className="inline-flex min-h-8 shrink-0 items-center rounded-full border border-ink bg-ink px-3.5 text-sm font-medium text-leaf tabular-nums">
                {formatTime(group.start, timezone)}
              </span>
              <div className="h-px flex-1 bg-line" />
            </div>

            <div className="grid gap-2.5 md:grid-cols-[4.75rem_1fr]">
              <div className="hidden pt-1 md:block">
                <p className="sticky top-36 font-display text-lg font-bold text-leaf-deep tabular-nums">
                  {formatTime(group.start, timezone)}
                </p>
              </div>
              <div className="grid gap-2.5">
                {group.sessions.map((session) => renderCard(session, false))}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}