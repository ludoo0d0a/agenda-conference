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
  past?: boolean
  live?: boolean
  activeTrack?: string | 'all'
  onTrackFilter?: (track: string) => void
  onSpeakerSelect?: (speakerId: string) => void
}

export function SessionCard({
  session,
  timezone,
  favorite,
  onToggleFavorite,
  showTime = true,
  past = false,
  live = false,
  activeTrack = 'all',
  onTrackFilter,
  onSpeakerSelect,
}: Props) {
  const [expanded, setExpanded] = useState(false)
  const mins = durationMinutes(session.startsAt, session.endsAt)
  const hasDescription = Boolean(session.description) && !past

  return (
    <article
      className={`relative overflow-hidden rounded-2xl border p-3.5 shadow-[0_10px_30px_-24px_rgba(11,15,12,0.55)] sm:p-4 ${
        past
          ? 'border-line/60 bg-white/50 opacity-70'
          : live
            ? 'border-leaf-deep bg-white ring-2 ring-leaf/45'
            : 'border-line/80 bg-white/90 active:border-leaf-deep/50'
      }`}
      aria-disabled={past || undefined}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium text-ink/55 sm:text-xs">
            {live && (
              <span className="rounded-md bg-leaf-deep px-2 py-0.5 font-semibold text-white">
                Now
              </span>
            )}
            {past && (
              <span className="rounded-md bg-mist px-2 py-0.5 text-ink/45">Ended</span>
            )}
            {showTime && (
              <span
                className={`rounded-md px-2 py-0.5 tabular-nums ${
                  past ? 'bg-mist text-ink/45' : 'bg-ink text-leaf'
                }`}
              >
                {formatRange(session.startsAt, session.endsAt, timezone)}
              </span>
            )}
            <span className="truncate">{session.room}</span>
            <span aria-hidden="true">·</span>
            <span>{mins}m</span>
            {session.isPlenum && !past && (
              <span className="rounded-md bg-mist px-2 py-0.5 text-leaf-deep">Keynote</span>
            )}
          </div>

          {hasDescription ? (
            <button
              type="button"
              className="font-display flex w-full items-start gap-2 text-left text-[1.05rem] leading-snug font-bold text-ink active:text-leaf-deep sm:text-lg"
              onClick={() => setExpanded((value) => !value)}
              aria-expanded={expanded}
            >
              <span className="min-w-0 flex-1">{session.title}</span>
              <svg
                viewBox="0 0 24 24"
                className={`mt-0.5 size-5 shrink-0 text-ink/35 transition-transform ${expanded ? 'rotate-180' : ''}`}
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="m6 9 6 6 6-6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ) : (
            <h3
              className={`font-display text-[1.05rem] leading-snug font-bold sm:text-lg ${
                past ? 'text-ink/45' : 'text-ink'
              }`}
            >
              {session.title}
            </h3>
          )}

          {session.speakers.length > 0 && (
            <ul className="mt-2.5 space-y-1.5">
              {session.speakers.map((speaker) => {
                const meta = [speaker.title, speaker.company].filter(Boolean).join(' · ')
                const inner = (
                  <>
                    {speaker.photo ? (
                      <img
                        src={speaker.photo}
                        alt=""
                        className={`size-9 rounded-full object-cover ring-2 ring-mist sm:size-8 ${past ? 'grayscale' : ''}`}
                        style={{ opacity: past ? 0.65 : 1 }}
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
                    <div className="min-w-0 text-left">
                      <p
                        className={`truncate text-sm font-semibold ${past ? 'text-ink/45' : 'text-ink'}`}
                      >
                        {speaker.name}
                      </p>
                      {meta && <p className="truncate text-xs text-ink/45">{meta}</p>}
                    </div>
                  </>
                )

                if (onSpeakerSelect) {
                  return (
                    <li key={speaker.id}>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          onSpeakerSelect(speaker.id)
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-xl py-0.5 text-left transition ${
                          past ? '' : 'active:bg-mist/80'
                        }`}
                      >
                        {inner}
                      </button>
                    </li>
                  )
                }

                return (
                  <li key={speaker.id} className="flex items-center gap-2.5">
                    {inner}
                  </li>
                )
              })}
            </ul>
          )}

          {session.tracks.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {session.tracks.map((track) => {
                const selected = activeTrack === track
                const chipClass = selected
                  ? 'bg-ink text-leaf border-ink'
                  : past
                    ? 'border-line/60 bg-mist/80 text-ink/40'
                    : 'border-line bg-paper text-ink/65 active:border-leaf-deep/50'

                if (onTrackFilter) {
                  return (
                    <button
                      key={track}
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation()
                        onTrackFilter(track)
                      }}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${chipClass}`}
                      aria-pressed={selected}
                    >
                      {track}
                    </button>
                  )
                }

                return (
                  <span key={track} className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${chipClass}`}>
                    {track}
                  </span>
                )
              })}
            </div>
          )}

          {hasDescription && expanded && (
            <p className="mt-2.5 text-sm leading-relaxed text-ink/65">{session.description}</p>
          )}
        </div>

        {!past && (
          <FavoriteButton active={favorite} onToggle={onToggleFavorite} label={session.title} />
        )}
      </div>
    </article>
  )
}