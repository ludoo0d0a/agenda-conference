import { durationMinutes, formatRange } from '../lib/format'
import type { Session } from '../types'
import { FavoriteButton } from './FavoriteButton'

type Props = {
  session: Session
  favorite: boolean
  onToggleFavorite: () => void
  compact?: boolean
}

export function SessionCard({ session, favorite, onToggleFavorite, compact = false }: Props) {
  const mins = durationMinutes(session.startsAt, session.endsAt)

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border border-line/80 bg-white/80 shadow-[0_10px_30px_-24px_rgba(11,15,12,0.55)] backdrop-blur-sm transition duration-300 hover:-translate-y-0.5 hover:border-leaf-deep/40 hover:shadow-[0_18px_40px_-24px_rgba(31,154,90,0.45)] ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      }`}
    >
      <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-leaf to-leaf-deep opacity-0 transition group-hover:opacity-100" />

      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-[12px] font-medium tracking-wide text-ink/55 uppercase">
            <span className="rounded-md bg-ink text-leaf px-2 py-0.5 normal-case tracking-normal">
              {formatRange(session.startsAt, session.endsAt)}
            </span>
            <span>{session.room}</span>
            <span aria-hidden="true">·</span>
            <span>{mins} min</span>
            {session.isPlenum && (
              <span className="rounded-md bg-mist px-2 py-0.5 text-leaf-deep normal-case tracking-normal">
                Keynote
              </span>
            )}
          </div>

          <h3 className={`font-display font-bold text-ink leading-snug ${compact ? 'text-base' : 'text-lg sm:text-xl'}`}>
            {session.title}
          </h3>

          {session.speakers.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {session.speakers.map((speaker) => (
                <li key={speaker.id} className="flex items-center gap-2.5">
                  {speaker.photo ? (
                    <img
                      src={speaker.photo}
                      alt=""
                      className="size-8 rounded-full object-cover ring-2 ring-mist"
                      loading="lazy"
                    />
                  ) : (
                    <span className="grid size-8 place-items-center rounded-full bg-mist text-xs font-semibold text-leaf-deep">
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

          {!compact && session.tracks.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {session.tracks.slice(0, 4).map((track) => (
                <span
                  key={track}
                  className="rounded-full border border-line bg-paper px-2.5 py-1 text-[11px] font-medium text-ink/65"
                >
                  {track}
                </span>
              ))}
            </div>
          )}

          {!compact && session.description && (
            <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink/60">{session.description}</p>
          )}
        </div>

        <FavoriteButton active={favorite} onToggle={onToggleFavorite} label={session.title} />
      </div>
    </article>
  )
}
