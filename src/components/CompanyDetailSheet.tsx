import { useEffect } from 'react'
import { normalizeCompany } from '../lib/speakers'
import type { Speaker } from '../types'
import { Chip } from './Chip'
import { CompanyLogo } from './CompanyLogo'

type Props = {
  open: boolean
  onClose: () => void
  company: string | null
  speakers: Speaker[]
  onSpeakerSelect: (speakerId: string) => void
  skillsById?: Map<string, string[]>
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
}

export function CompanyDetailSheet({
  open,
  onClose,
  company,
  speakers,
  onSpeakerSelect,
  skillsById,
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

  if (!open || !company) return null

  const label = normalizeCompany(company)

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center sm:items-end sm:p-4 md:items-center">
      <button
        type="button"
        className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]"
        aria-label="Close company"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="company-detail-title"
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
          <CompanyLogo company={label} />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-leaf-deep uppercase">
              Company
            </p>
            <h2
              id="company-detail-title"
              className="font-display text-xl font-bold text-ink sm:text-2xl"
            >
              {label}
            </h2>
            <p className="mt-1 text-sm text-ink/55">
              {speakers.length} speaker{speakers.length === 1 ? '' : 's'}
            </p>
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
          {speakers.length === 0 ? (
            <p className="text-sm text-ink/55">No speakers listed for this company.</p>
          ) : (
            <ul className="space-y-2.5">
              {speakers.map((speaker) => {
                const skills = skillsById?.get(speaker.id) ?? []
                return (
                  <li key={speaker.id}>
                    <button
                      type="button"
                      onClick={() => onSpeakerSelect(speaker.id)}
                      className="flex w-full items-start gap-3 rounded-2xl border border-line bg-white p-3 text-left transition active:border-leaf-deep/50 sm:p-3.5"
                    >
                      {speaker.photo ? (
                        <img
                          src={speaker.photo}
                          alt=""
                          className="size-12 shrink-0 rounded-xl object-cover ring-2 ring-mist"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-mist font-display text-sm font-bold text-leaf-deep">
                          {initials(speaker.name)}
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="font-display block text-base leading-snug font-bold text-ink">
                          {speaker.name}
                        </span>
                        {speaker.title ? (
                          <span className="mt-0.5 block truncate text-sm text-ink/55">
                            {speaker.title}
                          </span>
                        ) : null}
                        {skills.length > 0 ? (
                          <span className="mt-2 flex flex-wrap gap-1.5">
                            {skills.slice(0, 3).map((skill) => (
                              <Chip key={skill} variant="tag">
                                {skill}
                              </Chip>
                            ))}
                            {skills.length > 3 ? (
                              <Chip variant="tag" disabled>
                                {`+${skills.length - 3}`}
                              </Chip>
                            ) : null}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
