import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { isValidDateKey } from '../lib/format'
import type { Conference, Speaker } from '../types'

type Tab = 'conference' | 'speakers' | 'data'

type Props = {
  open: boolean
  onClose: () => void
  conference: Conference
  speakers: Speaker[]
  dirty: boolean
  onUpdateConference: (patch: Partial<Conference>) => void
  onUpdateSpeaker: (speaker: Speaker) => void
  onAddSpeaker: () => void
  onDeleteSpeaker: (id: string) => void
  onReset: () => void
  onExport: () => string
  onImport: (raw: string) => void
}

const timezones = [
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'America/New_York',
  'America/Los_Angeles',
  'Asia/Tokyo',
  'UTC',
]

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-semibold tracking-wide text-ink/55 uppercase">{label}</span>
      {children}
    </label>
  )
}

const inputClass =
  'min-h-12 w-full rounded-xl border border-line bg-white px-3.5 py-3 text-base outline-none focus:border-leaf-deep focus:ring-4 focus:ring-leaf/25'

export function ConfigPanel({
  open,
  onClose,
  conference,
  speakers,
  dirty,
  onUpdateConference,
  onUpdateSpeaker,
  onAddSpeaker,
  onDeleteSpeaker,
  onReset,
  onExport,
  onImport,
}: Props) {
  const [tab, setTab] = useState<Tab>('conference')
  const [importText, setImportText] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [speakerQuery, setSpeakerQuery] = useState('')
  const [datesDraft, setDatesDraft] = useState(conference.dates.join(', '))

  useEffect(() => {
    if (open) {
      setDatesDraft(conference.dates.join(', '))
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open, conference.dates])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  const filteredSpeakers = useMemo(() => {
    const q = speakerQuery.trim().toLowerCase()
    if (!q) return speakers
    return speakers.filter((speaker) =>
      [speaker.name, speaker.company, speaker.title].join(' ').toLowerCase().includes(q),
    )
  }, [speakerQuery, speakers])

  const commitDates = () => {
    const dates = datesDraft
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
    if (dates.length === 0 || dates.every(isValidDateKey)) {
      onUpdateConference({ dates })
      setMessage(null)
      return
    }
    setMessage('Dates must use YYYY-MM-DD (comma-separated).')
    setDatesDraft(conference.dates.join(', '))
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center sm:items-end sm:p-4 md:items-center">
      <button
        type="button"
        className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]"
        aria-label="Close configuration"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="config-title"
        className="relative flex h-[100dvh] w-full max-w-3xl flex-col overflow-hidden bg-paper shadow-2xl sm:h-auto sm:max-h-[90dvh] sm:rounded-3xl sm:border sm:border-line"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div
          className="mx-auto mt-2 h-1.5 w-10 shrink-0 rounded-full bg-fog sm:hidden"
          aria-hidden="true"
        />

        <header
          className="flex items-start justify-between gap-3 border-b border-line px-4 py-3 sm:px-6 sm:py-4"
          style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
        >
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-leaf-deep uppercase">
              Configure
            </p>
            <h2 id="config-title" className="font-display text-xl font-bold text-ink sm:text-2xl">
              Place, dates, speakers
            </h2>
            <p className="mt-1 text-sm text-ink/55">
              Edits stay on this device.
              {dirty ? ' Overrides active.' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 shrink-0 rounded-full border border-line bg-white px-4 text-sm font-medium text-ink"
          >
            Done
          </button>
        </header>

        <div className="flex gap-2 overflow-x-auto border-b border-line px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-6">
          {(
            [
              ['conference', 'Place'],
              ['speakers', `Speakers ${speakers.length}`],
              ['data', 'Data'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`min-h-11 shrink-0 rounded-xl px-4 text-sm font-medium whitespace-nowrap transition ${
                tab === id ? 'bg-ink text-leaf' : 'bg-white text-ink/60'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
          {tab === 'conference' && (
            <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4">
              <Field label="Conference id">
                <input
                  className={inputClass}
                  value={conference.id}
                  onChange={(event) => onUpdateConference({ id: event.target.value.trim() })}
                />
              </Field>
              <Field label="Short name">
                <input
                  className={inputClass}
                  value={conference.shortName}
                  onChange={(event) => onUpdateConference({ shortName: event.target.value })}
                />
              </Field>
              <Field label="Full name">
                <input
                  className={inputClass}
                  value={conference.name}
                  onChange={(event) => onUpdateConference({ name: event.target.value })}
                />
              </Field>
              <Field label="Website">
                <input
                  className={inputClass}
                  inputMode="url"
                  value={conference.website}
                  onChange={(event) => onUpdateConference({ website: event.target.value })}
                />
              </Field>
              <Field label="Logo URL">
                <input
                  className={inputClass}
                  inputMode="url"
                  placeholder="/logos/icon.png"
                  value={conference.logoUrl ?? ''}
                  onChange={(event) =>
                    onUpdateConference({
                      logoUrl: event.target.value.trim() || undefined,
                    })
                  }
                />
              </Field>
              <Field label="Venue">
                <input
                  className={inputClass}
                  value={conference.venue}
                  onChange={(event) => onUpdateConference({ venue: event.target.value })}
                />
              </Field>
              <Field label="City / place">
                <input
                  className={inputClass}
                  value={conference.city}
                  onChange={(event) => onUpdateConference({ city: event.target.value })}
                />
              </Field>
              <Field label="Dates (YYYY-MM-DD, comma-separated)">
                <input
                  className={inputClass}
                  value={datesDraft}
                  onChange={(event) => setDatesDraft(event.target.value)}
                  onBlur={commitDates}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      commitDates()
                    }
                  }}
                />
              </Field>
              <Field label="Timezone">
                <select
                  className={inputClass}
                  value={conference.timezone}
                  onChange={(event) => onUpdateConference({ timezone: event.target.value })}
                >
                  {[conference.timezone, ...timezones.filter((tz) => tz !== conference.timezone)].map(
                    (tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ),
                  )}
                </select>
              </Field>
              <div className="sm:col-span-2">
                <Field label="Tagline">
                  <textarea
                    className={`${inputClass} min-h-28 resize-y`}
                    value={conference.tagline}
                    onChange={(event) => onUpdateConference({ tagline: event.target.value })}
                  />
                </Field>
              </div>
              <Field label="Sessionize endpoint">
                <input
                  className={inputClass}
                  value={conference.sessionizeEndpoint || ''}
                  onChange={(event) =>
                    onUpdateConference({ sessionizeEndpoint: event.target.value.trim() })
                  }
                />
              </Field>
            </div>
          )}

          {tab === 'speakers' && (
            <div className="space-y-3">
              <div className="flex flex-col gap-2">
                <input
                  className={inputClass}
                  placeholder="Filter speakers…"
                  value={speakerQuery}
                  onChange={(event) => setSpeakerQuery(event.target.value)}
                />
                <button
                  type="button"
                  onClick={onAddSpeaker}
                  className="min-h-12 rounded-xl bg-ink px-4 text-sm font-medium text-leaf"
                >
                  Add speaker
                </button>
              </div>

              <div className="space-y-3">
                {filteredSpeakers.map((speaker) => (
                  <div
                    key={speaker.id}
                    className="grid gap-2.5 rounded-2xl border border-line bg-white/90 p-3"
                  >
                    <Field label="Name">
                      <input
                        className={inputClass}
                        value={speaker.name}
                        onChange={(event) =>
                          onUpdateSpeaker({ ...speaker, name: event.target.value })
                        }
                      />
                    </Field>
                    <Field label="Company">
                      <input
                        className={inputClass}
                        value={speaker.company}
                        onChange={(event) =>
                          onUpdateSpeaker({ ...speaker, company: event.target.value })
                        }
                      />
                    </Field>
                    <Field label="Title">
                      <input
                        className={inputClass}
                        value={speaker.title}
                        onChange={(event) =>
                          onUpdateSpeaker({ ...speaker, title: event.target.value })
                        }
                      />
                    </Field>
                    <button
                      type="button"
                      onClick={() => onDeleteSpeaker(speaker.id)}
                      className="min-h-11 rounded-xl border border-line px-3 text-sm text-ink/60 active:border-red-300 active:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                {filteredSpeakers.length === 0 && (
                  <p className="rounded-2xl border border-dashed border-fog px-4 py-8 text-center text-sm text-ink/50">
                    No speakers match this filter.
                  </p>
                )}
              </div>
            </div>
          )}

          {tab === 'data' && (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-ink/60">
                Bundle defaults: <code className="rounded bg-mist px-1.5 py-0.5 text-xs">conference.json</code>{' '}
                + <code className="rounded bg-mist px-1.5 py-0.5 text-xs">droidcon-london-2026.json</code>
                . Browser edits
                override them here until you export or reset.
              </p>

              <div className="grid gap-2">
                <button
                  type="button"
                  className="min-h-12 rounded-xl bg-ink px-4 text-sm font-medium text-leaf"
                  onClick={() => {
                    const blob = new Blob([onExport()], { type: 'application/json' })
                    const url = URL.createObjectURL(blob)
                    const link = document.createElement('a')
                    link.href = url
                    link.download = `${conference.id || 'agenda'}.json`
                    link.click()
                    URL.revokeObjectURL(url)
                    setMessage('Exported current agenda JSON.')
                  }}
                >
                  Download JSON
                </button>
                <button
                  type="button"
                  className="min-h-12 rounded-xl border border-line bg-white px-4 text-sm font-medium"
                  onClick={() => {
                    onReset()
                    setMessage('Reset to bundled conference defaults.')
                  }}
                >
                  Reset to defaults
                </button>
              </div>

              <Field label="Paste agenda JSON to import">
                <textarea
                  className={`${inputClass} min-h-40 font-mono text-sm`}
                  value={importText}
                  onChange={(event) => setImportText(event.target.value)}
                  placeholder='{ "conference": { ... }, "rooms": [...], "sessions": [...] }'
                />
              </Field>
              <button
                type="button"
                className="min-h-12 w-full rounded-xl border border-line bg-white px-4 text-sm font-medium"
                onClick={() => {
                  try {
                    onImport(importText)
                    setMessage('Imported agenda JSON.')
                    setImportText('')
                  } catch (error) {
                    setMessage(error instanceof Error ? error.message : 'Import failed.')
                  }
                }}
              >
                Import JSON
              </button>

              {message && <p className="text-sm font-medium text-leaf-deep">{message}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
