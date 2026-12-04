import { useEffect } from 'react'
import { formatDayShort, formatRange } from '../lib/format'
import { isLiveSession, isPastSession } from '../lib/liveSchedule'
import type { Session, Speaker } from '../types'
import { FavoriteButton } from './FavoriteButton'

type Props = {
  open: boolean
  onClose: () => void
  speaker: Speaker | null
  sessions: Session[]
  timezone: string
  nowMs: number
  isFavorite: (id: string) => boolean
  onToggleFavorite: (id: string) => void
}

export function SpeakerDetailSheet({
  open,
  onClose,
  speaker,
  sessions,
  timezone,
  nowMs,
  isFavorite,
  onToggleFavorite,
}: Props) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open || !speaker) return null

  const subtitle = [speaker.title, speaker.company].filter(Boolean).join(' · ')
  const bio = speaker.bio?.trim()

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center sm:items-end sm:p-4 md:items-center">
      <button
        type="button"
        className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]"
        aria-label="Close speaker profile"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="speaker-detail-title"
        className="relative flex h-[100dvh] w-full max-w-lg flex-col overflow-hidden bg-paper shadow-2xl sm:h-auto sm:max-h-[90dvh] sm:rounded-3xl sm:border sm:border-line"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div
          className="mx-auto mt-2 h-1.5 w-10 shrink-0 rounded-full bg-fog sm:hidden"
          aria-hidden="true"
        />

        <header
          className="flex items-start gap-3 border-b border-line px-4 py-3 sm:px-6 sm:py-4"
          style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
        >
          {speaker.photo ? (
            <img
              src={speaker.photo}
              alt=""
              className="size-16 shrink-0 rounded-2xl object-cover ring-2 ring-mist"
            />
          ) : (
            <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-mist font-display text-xl font-bold text-leaf-deep">
              {speaker.name
                .split(' ')
                .map((part) => part[0])
                .slice(0, 2)
                .join('')}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-leaf-deep uppercase">
              Speaker
            </p>
            <h2 id="speaker-detail-title" className="font-display text-xl font-bold text-ink sm:text-2xl">
              {speaker.name}
            </h2>
            {subtitle && <p className="mt-1 text-sm text-ink/60">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 shrink-0 rounded-full border border-line bg-white px-4 text-sm font-medium text-ink"
          >
            Close
          </button>
        </header>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
          {bio && (
            <p className="text-sm leading-relaxed whitespace-pre-line text-ink/70">{bio}</p>
          )}

          {(speaker.websiteProfileUrl || (speaker.links && speaker.links.length > 0)) && (
            <ul className={`flex flex-wrap gap-2 ${bio ? 'mt-4' : ''}`}>
              {speaker.websiteProfileUrl && (
                <li>
                  <a
                    href={speaker.websiteProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center rounded-full border border-line bg-white px-3.5 text-sm font-medium text-leaf-deep underline-offset-2 hover:underline"
                  >
                    droidcon profile
                  </a>
                </li>
              )}
              {(speaker.links ?? []).map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center rounded-full border border-line bg-white px-3.5 text-sm font-medium text-leaf-deep underline-offset-2 hover:underline"
                  >
                    {link.title}
                  </a>
                </li>
              ))}
            </ul>
          )}

          <section className={bio || speaker.links?.length ? 'mt-6' : ''}>
            <h3 className="font-display text-lg font-bold text-ink">
              Sessions
              <span className="ml-2 text-base font-medium text-ink/45">({sessions.length})</span>
            </h3>
            {sessions.length === 0 ? (
              <p className="mt-2 text-sm text-ink/55">No sessions listed for this speaker.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {sessions.map((session) => {
                  const past = isPastSession(session, nowMs)
                  const live = !past && isLiveSession(session, nowMs)
                  const day = formatDayShort(session.startsAt, timezone)

                  return (
                    <li key={session.id}>
                      <div
                        className={`flex gap-2 rounded-2xl border p-3 ${
                          live
                            ? 'border-leaf-deep bg-white ring-2 ring-leaf/40'
                            : past
                              ? 'border-line/60 bg-white/50 opacity-80'
                              : 'border-line bg-white'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-ink/55">
                            {live && (
                              <span className="rounded-md bg-leaf-deep px-1.5 py-0.5 font-semibold text-white">
                                Now
                              </span>
                            )}
                            {past && (
                              <span className="rounded-md bg-mist px-1.5 py-0.5 text-ink/45">
                                Ended
                              </span>
                            )}
                            <span className="tabular-nums">{day}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {formatRange(session.startsAt, session.endsAt, timezone)}
                            </span>
                          </div>
                          <p className="font-display text-base leading-snug font-bold text-ink">
                            {session.title}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-ink/50">{session.room}</p>
                        </div>
                        {!past && (
                          <FavoriteButton
                            active={isFavorite(session.id)}
                            onToggle={() => onToggleFavorite(session.id)}
                            label={session.title}
                          />
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}