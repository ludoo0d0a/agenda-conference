import conferenceConfig from '../config/conference.json' with { type: 'json' }
import bundled from '../data/droidcon-london-2026.json' with { type: 'json' }
import type { Agenda, Conference, ConferenceConfig, Speaker, Session } from '../types'

const config = conferenceConfig as ConferenceConfig

type DroidconBundle = {
  meta: { sessionize: { views: { all: string } } }
  conference: Omit<Conference, 'source'>
  rooms: Agenda['rooms']
  speakers: Speaker[]
  sessions: Array<
    Session & {
      speakerIds?: string[]
      description: string
    }
  >
}

const bundle = bundled as DroidconBundle

export function buildDefaultAgenda(): Agenda {
  const sessionizeAll = bundle.meta?.sessionize?.views?.all

  const conference: Conference = {
    ...bundle.conference,
    logoUrl: bundle.conference.logoUrl ?? config.logoUrl,
    source: sessionizeAll || `https://sessionize.com/api/v2/${config.sessionizeEndpoint}/view/All`,
    sessionizeEndpoint: bundle.conference.sessionizeEndpoint ?? config.sessionizeEndpoint,
  }

  return {
    conference,
    rooms: bundle.rooms.map((room) => ({ ...room })),
    speakers: bundle.speakers.map((speaker) => ({ ...speaker })),
    sessions: bundle.sessions.map((session) => {
      const { speakerIds: _ignored, ...rest } = session
      return {
        ...rest,
        description: rest.description.slice(0, 800),
        speakers: rest.speakers.map((speaker) => ({ ...speaker })),
        tracks: [...rest.tracks],
      }
    }),
  }
}

export function storageKeyFor(conferenceId: string): string {
  return `agenda-conference:${conferenceId}:data`
}

export function favoritesKeyFor(conferenceId: string): string {
  return `agenda-conference:${conferenceId}:favorites`
}

export { config as bundledConferenceConfig }
export { bundle as droidconBundle }