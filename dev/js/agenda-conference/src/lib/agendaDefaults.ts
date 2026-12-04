import conferenceConfig from '../config/conference.json' with { type: 'json' }
import bundledAgenda from '../data/agenda.json' with { type: 'json' }
import type { Agenda, Conference, ConferenceConfig } from '../types'

const config = conferenceConfig as ConferenceConfig
const agenda = bundledAgenda as Agenda

export function buildDefaultAgenda(): Agenda {
  const conference: Conference = {
    id: config.id,
    name: config.name,
    shortName: config.shortName,
    tagline: config.tagline,
    venue: config.venue,
    city: config.city,
    timezone: config.timezone,
    dates: [...config.dates],
    website: config.website,
    logoUrl: config.logoUrl ?? agenda.conference?.logoUrl,
    source:
      agenda.conference?.source ||
      `https://sessionize.com/api/v2/${config.sessionizeEndpoint}/view/All`,
    sessionizeEndpoint: config.sessionizeEndpoint,
  }

  return {
    conference,
    rooms: agenda.rooms.map((room) => ({ ...room })),
    speakers: (agenda.speakers || []).map((speaker) => ({ ...speaker })),
    sessions: agenda.sessions.map((session) => ({
      ...session,
      speakers: session.speakers.map((speaker) => ({ ...speaker })),
      tracks: [...session.tracks],
    })),
  }
}

export function storageKeyFor(conferenceId: string): string {
  return `agenda-conference:${conferenceId}:data`
}

export function favoritesKeyFor(conferenceId: string): string {
  return `agenda-conference:${conferenceId}:favorites`
}

export { config as bundledConferenceConfig }
