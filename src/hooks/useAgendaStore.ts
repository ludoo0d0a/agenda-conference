import { useCallback, useEffect, useMemo, useState } from 'react'
import { buildDefaultAgenda, storageKeyFor } from '../lib/agendaDefaults'
import {
  applySpeakerUpdate,
  collectSpeakers,
  createSpeakerId,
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

export function useAgendaStore() {
  const defaults = useMemo(() => buildDefaultAgenda(), [])
  const [agenda, setAgenda] = useState<Agenda>(() => {
    if (typeof window === 'undefined') return defaults
    return readStored(defaults.conference.id) ?? defaults
  })

  const dirty = useMemo(() => !sameAgenda(agenda, defaults), [agenda, defaults])

  useEffect(() => {
    const key = storageKeyFor(agenda.conference.id)
    if (sameAgenda(agenda, defaults)) {
      localStorage.removeItem(key)
      return
    }
    localStorage.setItem(key, JSON.stringify(agenda))
  }, [agenda, defaults])

  const speakers = useMemo(() => collectSpeakers(agenda), [agenda])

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

  const exportJson = useCallback(() => JSON.stringify(agenda, null, 2), [agenda])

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
      setAgenda(parsed)
    },
    [defaults.conference.id, defaults.conference.tagline],
  )

  return {
    agenda,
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
