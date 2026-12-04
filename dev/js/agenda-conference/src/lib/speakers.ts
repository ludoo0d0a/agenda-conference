import type { Agenda, Session, Speaker } from '../types'

function mergeSpeaker(existing: Speaker | undefined, next: Speaker): Speaker {
  if (!existing) return { ...next }
  return {
    ...existing,
    ...next,
    bio: next.bio?.trim() || existing.bio,
    links: next.links?.length ? next.links : existing.links,
    websiteProfileUrl: next.websiteProfileUrl || existing.websiteProfileUrl,
    websiteSlug: next.websiteSlug || existing.websiteSlug,
    tagLine: next.tagLine || existing.tagLine,
    isTopSpeaker: next.isTopSpeaker ?? existing.isTopSpeaker,
    company: next.company || existing.company,
    title: next.title || existing.title,
    photo: next.photo ?? existing.photo,
  }
}

export function collectSpeakers(agenda: Agenda): Speaker[] {
  const map = new Map<string, Speaker>()
  for (const speaker of agenda.speakers || []) {
    map.set(speaker.id, mergeSpeaker(undefined, speaker))
  }
  for (const session of agenda.sessions) {
    for (const speaker of session.speakers) {
      map.set(speaker.id, mergeSpeaker(map.get(speaker.id), speaker))
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name))
}

export function speakerById(agenda: Agenda, speakerId: string): Speaker | undefined {
  return collectSpeakers(agenda).find((speaker) => speaker.id === speakerId)
}

export function sessionsForSpeaker(agenda: Agenda, speakerId: string): Session[] {
  return agenda.sessions
    .filter((session) => session.speakers.some((speaker) => speaker.id === speakerId))
    .slice()
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt) || a.title.localeCompare(b.title))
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
