import { useCallback, useEffect, useMemo, useState } from 'react'
import { buildDefaultAgenda, storageKeyFor } from '../lib/agendaDefaults'
import {
  applySpeakerUpdate,
  collectSpeakers,
  createSpeakerId,
  enrichAgendaSpeakers,
  removeSpeaker,
} from '../lib/speakers'
import type { Agenda, Conference, Speaker } from '../types'

function isAgenda(value: unknown): value is Agenda {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Agenda
  return (
    !!candidate.conference &&
    typeof candidate.conference.id === 'string' &&
    Array.isArray(candidate.sessions) &&
    Array.isArray(candidate.rooms)
  )
}

function readStored(conferenceId: string): Agenda | null {
  try {
    const raw = localStorage.getItem(storageKeyFor(conferenceId))
    if (!raw) return null
    const parsed = JSON.parse(raw) as unknown
    return isAgenda(parsed) ? parsed : null
  } catch {
    return null
  }
}

function sameAgenda(a: Agenda, b: Agenda): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

function hasAnySpeakerBio(agenda: Agenda): boolean {
  return collectSpeakers(agenda).some((speaker) => Boolean(speaker.bio?.trim()))
}

/** Prefer the bundled agenda when localStorage is an old stripped copy without bios. */
function loadInitialAgenda(defaults: Agenda): Agenda {
  if (typeof window === 'undefined') return defaults
  const stored = readStored(defaults.conference.id)
  if (!stored) return defaults

  // Older saves only kept id/name/company/title/photo — drop them for the fresh bundle.
  if (hasAnySpeakerBio(defaults) && !hasAnySpeakerBio(stored)) {
    localStorage.removeItem(storageKeyFor(defaults.conference.id))
    return defaults
  }

  return enrichAgendaSpeakers(stored, defaults)
}

export function useAgendaStore() {
  const defaults = useMemo(() => buildDefaultAgenda(), [])
  const [agenda, setAgenda] = useState<Agenda>(() => loadInitialAgenda(defaults))

  // Keep profile fields filled from the bundle even if in-memory state is stale.
  const resolved = useMemo(() => enrichAgendaSpeakers(agenda, defaults), [agenda, defaults])

  const dirty = useMemo(() => !sameAgenda(resolved, defaults), [resolved, defaults])

  useEffect(() => {
    const key = storageKeyFor(resolved.conference.id)
    if (sameAgenda(resolved, defaults)) {
      localStorage.removeItem(key)
      return
    }
    localStorage.setItem(key, JSON.stringify(resolved))
  }, [resolved, defaults])

  const speakers = useMemo(() => collectSpeakers(resolved), [resolved])

  const updateConference = useCallback((patch: Partial<Conference>) => {
    setAgenda((prev) => ({
      ...prev,
      conference: { ...prev.conference, ...patch },
    }))
  }, [])

  const updateSpeaker = useCallback((speaker: Speaker) => {
    setAgenda((prev) => applySpeakerUpdate(prev, speaker))
  }, [])

  const addSpeaker = useCallback((partial?: Partial<Speaker>) => {
    const name = partial?.name?.trim() || 'New speaker'
    const speaker: Speaker = {
      id: createSpeakerId(name),
      name,
      company: partial?.company ?? '',
      title: partial?.title ?? '',
      photo: partial?.photo ?? null,
      bio: partial?.bio,
    }
    setAgenda((prev) => ({
      ...prev,
      speakers: [...collectSpeakers(prev), speaker],
    }))
    return speaker
  }, [])

  const deleteSpeaker = useCallback((speakerId: string) => {
    setAgenda((prev) => removeSpeaker(prev, speakerId))
  }, [])

  const replaceAgenda = useCallback((next: Agenda) => {
    setAgenda(next)
  }, [])

  const resetToDefaults = useCallback(() => {
    localStorage.removeItem(storageKeyFor(agenda.conference.id))
    localStorage.removeItem(storageKeyFor(defaults.conference.id))
    setAgenda(buildDefaultAgenda())
  }, [agenda.conference.id, defaults.conference.id])

  const exportJson = useCallback(() => JSON.stringify(resolved, null, 2), [resolved])

  const importJson = useCallback(
    (raw: string) => {
      const parsed = JSON.parse(raw) as unknown
      if (!isAgenda(parsed)) {
        throw new Error('JSON must include conference, rooms, and sessions.')
      }
      if (!parsed.conference.tagline) {
        parsed.conference.tagline = defaults.conference.tagline
      }
      if (!parsed.conference.id) {
        parsed.conference.id = defaults.conference.id
      }
      setAgenda(enrichAgendaSpeakers(parsed, defaults))
    },
    [defaults],
  )

  return {
    agenda: resolved,
    speakers,
    dirty,
    updateConference,
    updateSpeaker,
    addSpeaker,
    deleteSpeaker,
    replaceAgenda,
    resetToDefaults,
    exportJson,
    importJson,
  }
}
