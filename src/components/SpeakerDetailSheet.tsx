import { useEffect } from 'react'
import { isLiveSession, isPastSession } from '../lib/liveSchedule'
import { normalizeCompany } from '../lib/speakers'
import type { Session, Speaker } from '../types'
import { Chip } from './Chip'
import { SessionCard } from './SessionCard'

type Props = {
  open: boolean
  onClose: () => void
  speaker: Speaker | null
  sessions: Session[]
  timezone: string
  nowMs: number
  isFavorite: (id: string) => boolean
  onToggleFavorite: (id: string) => void
  onCompanySelect?: (company: string) => void
  onSpeakerSelect?: (speakerId: string) => void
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
  onCompanySelect,
  onSpeakerSelect,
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

  const companyLabel = speaker.company ? normalizeCompany(speaker.company) : ''
  const bio = speaker.bio?.trim()

  return (
    <div className="fixed inset-0 z-[60] flex items-stretch justify-center sm:items-end sm:p-4 md:items-center">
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
            {(speaker.title || companyLabel) && (
              <p className="mt-1 text-sm text-ink/60">
                {speaker.title ? <span>{speaker.title}</span> : null}
                {speaker.title && companyLabel ? (
                  <span aria-hidden="true"> · </span>
                ) : null}
                {companyLabel ? (
                  onCompanySelect ? (
                    <button
                      type="button"
                      onClick={() => onCompanySelect(companyLabel)}
                      className="font-medium text-leaf-deep underline-offset-2 hover:underline"
                    >
                      {companyLabel}
                    </button>
                  ) : (
                    <span>{companyLabel}</span>
                  )
                ) : null}
              </p>
            )}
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
          {bio ? (
            <section aria-labelledby="speaker-about-heading">
              <h3
                id="speaker-about-heading"
                className="font-display text-lg font-bold text-ink"
              >
                About
              </h3>
              <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-ink/75">
                {bio}
              </p>
            </section>
          ) : null}

          {(speaker.websiteProfileUrl || (speaker.links && speaker.links.length > 0)) && (
            <ul className={`flex flex-wrap gap-2 ${bio ? 'mt-5' : ''}`}>
              {speaker.websiteProfileUrl && (
                <li>
                  <Chip href={speaker.websiteProfileUrl}>droidcon profile</Chip>
                </li>
              )}
              {(speaker.links ?? []).map((link) => (
                <li key={link.url}>
                  <Chip href={link.url}>{link.title}</Chip>
                </li>
              ))}
            </ul>
          )}

          <section className={bio || speaker.websiteProfileUrl || speaker.links?.length ? 'mt-6' : ''}>
            <h3 className="font-display text-lg font-bold text-ink">
              Sessions
              <span className="ml-2 text-base font-medium text-ink/45">({sessions.length})</span>
            </h3>
            {sessions.length === 0 ? (
              <p className="mt-2 text-sm text-ink/55">No sessions listed for this speaker.</p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {sessions.map((session) => {
                  const past = isPastSession(session, nowMs)
                  const live = !past && isLiveSession(session, nowMs)
                  return (
                    <li key={session.id}>
                      <SessionCard
                        session={session}
                        timezone={timezone}
                        favorite={isFavorite(session.id)}
                        onToggleFavorite={() => onToggleFavorite(session.id)}
                        past={past}
                        live={live}
                        onSpeakerSelect={onSpeakerSelect}
                      />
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