import { useState } from 'react'
import { durationMinutes, formatRange } from '../lib/format'
import type { Session } from '../types'
import { FavoriteButton } from './FavoriteButton'

type Props = {
  session: Session
  timezone: string
  favorite: boolean
  onToggleFavorite: () => void
  showTime?: boolean
}

export function SessionCard({
  session,
  timezone,
  favorite,
  onToggleFavorite,
  showTime = true,
}: Props) {
  const [expanded, setExpanded] = useState(false)
  const mins = durationMinutes(session.startsAt, session.endsAt)
  const hasDetails = Boolean(session.description) || session.tracks.length > 0

  return (
    <article className="relative overflow-hidden rounded-2xl border border-line/80 bg-white/90 p-3.5 shadow-[0_10px_30px_-24px_rgba(11,15,12,0.55)] active:border-leaf-deep/50 sm:p-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium text-ink/55 sm:text-xs">
            {showTime && (
              <span className="rounded-md bg-ink px-2 py-0.5 text-leaf tabular-nums">
                {formatRange(session.startsAt, session.endsAt, timezone)}
              </span>
            )}
            <span className="truncate">{session.room}</span>
            <span aria-hidden="true">·</span>
            <span>{mins}m</span>
            {session.isPlenum && (
              <span className="rounded-md bg-mist px-2 py-0.5 text-leaf-deep">Keynote</span>
            )}
          </div>

          <h3 className="font-display text-[1.05rem] leading-snug font-bold text-ink sm:text-lg">
            {session.title}
          </h3>

          {session.speakers.length > 0 && (
            <ul className="mt-2.5 space-y-1.5">
              {session.speakers.map((speaker) => (
                <li key={speaker.id} className="flex items-center gap-2.5">
                  {speaker.photo ? (
                    <img
                      src={speaker.photo}
                      alt=""
                      className="size-9 rounded-full object-cover ring-2 ring-mist sm:size-8"
                      loading="lazy"
                    />
                  ) : (
                    <span className="grid size-9 place-items-center rounded-full bg-mist text-xs font-semibold text-leaf-deep sm:size-8">
                      {speaker.name
                        .split(' ')
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join('')}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{speaker.name}</p>
                    <p className="truncate text-xs text-ink/55">
                      {[speaker.title, speaker.company].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {hasDetails && (
            <button
              type="button"
              className="mt-2.5 text-sm font-medium text-leaf-deep"
              onClick={() => setExpanded((value) => !value)}
              aria-expanded={expanded}
            >
              {expanded ? 'Hide details' : 'More details'}
            </button>
          )}

          {expanded && (
            <div className="mt-2 space-y-2">
              {session.tracks.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {session.tracks.map((track) => (
                    <span
                      key={track}
                      className="rounded-full border border-line bg-paper px-2.5 py-1 text-[11px] font-medium text-ink/65"
                    >
                      {track}
                    </span>
                  ))}
                </div>
              )}
              {session.description && (
                <p className="text-sm leading-relaxed text-ink/65">{session.description}</p>
              )}
            </div>
          )}
        </div>

        <FavoriteButton active={favorite} onToggle={onToggleFavorite} label={session.title} />
      </div>
    </article>
  )
}
