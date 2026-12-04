import bundled from '../data/droidcon-london-2026.json' with { type: 'json' }
import type { Agenda, Conference, Speaker, Session } from '../types'

type ConferenceBundle = {
  meta?: {
    sessionize?: {
      views?: { all?: string }
      endpoint?: string
    }
  }
  conference: Omit<Conference, 'source'> & {
    sessionizeEndpoint?: string
    companyQuestionId?: number
    jobTitleQuestionId?: number
  }
  rooms: Agenda['rooms']
  speakers: Speaker[]
  sessions: Array<
    Session & {
      speakerIds?: string[]
      description: string
    }
  >
}

const bundle = bundled as ConferenceBundle

export function buildDefaultAgenda(): Agenda {
  const endpoint = bundle.conference.sessionizeEndpoint
  const sessionizeAll =
    bundle.meta?.sessionize?.views?.all ||
    (endpoint ? `https://sessionize.com/api/v2/${endpoint}/view/All` : '')

  const conference: Conference = {
    ...bundle.conference,
    source: sessionizeAll,
    sessionizeEndpoint: endpoint,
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

export { bundle as conferenceBundle }
