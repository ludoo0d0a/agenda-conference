import type { Agenda, Session, Speaker, SpeakerGroupBy } from '../types'

/** Session format / level labels — not useful as “skills” for grouping. */
const NON_SKILL_TRACKS = new Set(
  [
    'session',
    'lightning talk',
    'workshop',
    'panel discussion',
    'unconference-roundtable',
    'introductory and overview',
    'intermediate',
    'advanced',
    'expert',
  ].map((value) => value.toLowerCase()),
)

export function mergeSpeaker(existing: Speaker | undefined, next: Speaker): Speaker {
  if (!existing) return { ...next }
  return {
    ...existing,
    ...next,
    bio: next.bio?.trim() || existing.bio,
    links: next.links?.length ? next.links : existing.links,
    websiteProfileUrl: next.websiteProfileUrl || existing.websiteProfileUrl,
    websiteSlug: next.websiteSlug || existing.websiteSlug,
    websiteSessions: next.websiteSessions?.length ? next.websiteSessions : existing.websiteSessions,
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

/** Fill missing profile fields (bio, website URL, …) from a fresher default agenda. */
export function enrichAgendaSpeakers(agenda: Agenda, defaults: Agenda): Agenda {
  const defaultsById = new Map(
    collectSpeakers(defaults).map((speaker) => [speaker.id, speaker] as const),
  )
  const defaultSessionsById = new Map(
    defaults.sessions.map((session) => [session.id, session] as const),
  )

  const enrich = (speaker: Speaker) => {
    const base = defaultsById.get(speaker.id)
    return base ? mergeSpeaker(base, speaker) : speaker
  }

  return {
    ...agenda,
    speakers: (agenda.speakers || []).map(enrich),
    sessions: agenda.sessions.map((session) => {
      const bundled = defaultSessionsById.get(session.id)
      const description =
        bundled?.description &&
        bundled.description.trim().length > (session.description?.trim().length ?? 0)
          ? bundled.description
          : session.description

      return {
        ...session,
        description,
        speakers: session.speakers.map(enrich),
      }
    }),
  }
}

export function normalizeCompany(company: string | undefined): string {
  const value = company?.trim() || ''
  if (!value || value === '-' || value === '—' || value === '–') return 'Independent'
  return value
}

export function speakersForCompany(agenda: Agenda, company: string): Speaker[] {
  const key = normalizeCompany(company)
  return collectSpeakers(agenda).filter(
    (speaker) => normalizeCompany(speaker.company) === key,
  )
}

export function skillsForSpeaker(agenda: Agenda, speakerId: string): string[] {
  const skills = new Set<string>()
  for (const session of agenda.sessions) {
    if (session.isService) continue
    if (!session.speakers.some((speaker) => speaker.id === speakerId)) continue
    for (const track of session.tracks) {
      if (!track || NON_SKILL_TRACKS.has(track.toLowerCase())) continue
      skills.add(track)
    }
  }
  return [...skills].sort((a, b) => a.localeCompare(b))
}

export function matchesSpeakerQuery(
  speaker: Speaker,
  query: string,
  skills: string[],
): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const haystack = [
    speaker.name,
    speaker.company,
    speaker.title,
    speaker.tagLine,
    speaker.bio,
    ...skills,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return q.split(/\s+/).every((token) => haystack.includes(token))
}

export function groupSpeakers(
  speakers: Speaker[],
  groupBy: SpeakerGroupBy,
  skillsById: Map<string, string[]>,
): Array<{ key: string; label: string; speakers: Speaker[] }> {
  const map = new Map<string, Speaker[]>()

  for (const speaker of speakers) {
    const keys =
      groupBy === 'company'
        ? [normalizeCompany(speaker.company)]
        : skillsById.get(speaker.id)?.length
          ? (skillsById.get(speaker.id) as string[])
          : ['Other']

    for (const key of keys) {
      const list = map.get(key) ?? []
      if (!list.some((item) => item.id === speaker.id)) list.push(speaker)
      map.set(key, list)
    }
  }

  const trailer = new Set(['Other', 'Independent'])

  return [...map.entries()]
    .sort(([a], [b]) => {
      const aTrail = trailer.has(a)
      const bTrail = trailer.has(b)
      if (aTrail !== bTrail) return aTrail ? 1 : -1
      const byCount = map.get(b)!.length - map.get(a)!.length
      return byCount || a.localeCompare(b)
    })
    .map(([key, group]) => ({
      key,
      label: key,
      speakers: group.sort((a, b) => a.name.localeCompare(b.name)),
    }))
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
