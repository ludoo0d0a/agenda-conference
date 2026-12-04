import type { Agenda, Speaker } from '../types'

export function collectSpeakers(agenda: Agenda): Speaker[] {
  const map = new Map<string, Speaker>()
  for (const speaker of agenda.speakers || []) {
    map.set(speaker.id, { ...speaker })
  }
  for (const session of agenda.sessions) {
    for (const speaker of session.speakers) {
      map.set(speaker.id, { ...speaker })
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name))
}

export function applySpeakerUpdate(agenda: Agenda, speaker: Speaker): Agenda {
  const roster = agenda.speakers || []
  const hasRosterEntry = roster.some((item) => item.id === speaker.id)

  return {
    ...agenda,
    speakers: hasRosterEntry
      ? roster.map((item) => (item.id === speaker.id ? { ...speaker } : item))
      : [...roster, { ...speaker }],
    sessions: agenda.sessions.map((session) => ({
      ...session,
      speakers: session.speakers.map((item) => (item.id === speaker.id ? { ...speaker } : item)),
    })),
  }
}

export function removeSpeaker(agenda: Agenda, speakerId: string): Agenda {
  return {
    ...agenda,
    speakers: (agenda.speakers || []).filter((item) => item.id !== speakerId),
    sessions: agenda.sessions.map((session) => ({
      ...session,
      speakers: session.speakers.filter((item) => item.id !== speakerId),
    })),
  }
}

export function createSpeakerId(name: string): string {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `speaker-${slug || 'new'}-${Math.random().toString(36).slice(2, 7)}`
}
