import { formatDayLong, formatTime } from '../lib/format'
import { groupByRoom, groupByTime } from '../lib/filter'
import type { Session, ViewMode } from '../types'
import { SessionCard } from './SessionCard'

type Props = {
  sessions: Session[]
  view: ViewMode
  isFavorite: (id: string) => boolean
  onToggleFavorite: (id: string) => void
}

export function AgendaViews({ sessions, view, isFavorite, onToggleFavorite }: Props) {
  if (sessions.length === 0) {
    return (
      <div className="rise-in rounded-3xl border border-dashed border-fog bg-white/50 px-6 py-16 text-center">
        <p className="font-display text-2xl font-bold text-ink">No sessions match</p>
        <p className="mt-2 text-sm text-ink/55">
          Try another room, day, or clear the search. Favorites stay saved on this device.
        </p>
      </div>
    )
  }

  if (view === 'rooms') {
    const groups = groupByRoom(sessions)
    return (
      <div className="space-y-10">
        {groups.map((group, index) => (
          <section key={group.room} className="rise-in" style={{ animationDelay: `${index * 40}ms` }}>
            <header className="mb-4 flex items-end justify-between gap-3 border-b border-line pb-3">
              <div>
                <p className="text-xs font-semibold tracking-[0.18em] text-leaf-deep uppercase">Room</p>
                <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">{group.room}</h2>
              </div>
              <p className="text-sm text-ink/50">{group.sessions.length} talks</p>
            </header>
            <div className="grid gap-3">
              {group.sessions.map((session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  favorite={isFavorite(session.id)}
                  onToggleFavorite={() => onToggleFavorite(session.id)}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    )
  }

  const groups = groupByTime(sessions)
  let lastDay = ''

  return (
    <div className="space-y-8">
      {groups.map((group, index) => {
        const day = group.start.slice(0, 10)
        const showDay = day !== lastDay
        lastDay = day

        return (
          <div key={group.start} className="rise-in" style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}>
            {showDay && (
              <h2 className="mb-4 font-display text-2xl font-bold text-ink sm:text-3xl">
                {formatDayLong(group.start)}
              </h2>
            )}
            <div className="grid gap-3 md:grid-cols-[5.5rem_1fr]">
              <div className="pt-1">
                <p className="sticky top-36 font-display text-xl font-bold text-leaf-deep tabular-nums">
                  {formatTime(group.start)}
                </p>
              </div>
              <div className="grid gap-3">
                {group.sessions.map((session) => (
                  <SessionCard
                    key={session.id}
                    session={session}
                    favorite={isFavorite(session.id)}
                    onToggleFavorite={() => onToggleFavorite(session.id)}
                    compact={group.sessions.length > 1}
                  />
                ))}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
