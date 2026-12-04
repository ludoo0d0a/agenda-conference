export type SpeakerLink = {
  title: string
  url: string
}

export type Speaker = {
  id: string
  name: string
  company: string
  title: string
  photo: string | null
  bio?: string
  links?: SpeakerLink[]
  tagLine?: string
  isTopSpeaker?: boolean
  websiteProfileUrl?: string
  websiteSlug?: string
  websiteSessions?: Array<{ id: string; title?: string }>
}

export type Session = {
  id: string
  title: string
  description: string
  startsAt: string
  endsAt: string
  roomId: number | null
  room: string
  speakers: Speaker[]
  tracks: string[]
  isService: boolean
  isPlenum: boolean
}

export type Room = {
  id: number
  name: string
  sort: number
}

export type Conference = {
  id: string
  name: string
  shortName: string
  tagline: string
  venue: string
  city: string
  timezone: string
  dates: string[]
  website: string
  logoUrl?: string
  source: string
  sessionizeEndpoint?: string
}

export type Agenda = {
  conference: Conference
  rooms: Room[]
  /** Optional editable roster; merged with speakers embedded on sessions. */
  speakers?: Speaker[]
  sessions: Session[]
}

export type ConferenceConfig = {
  id: string
  name: string
  shortName: string
  tagline: string
  venue: string
  city: string
  timezone: string
  dates: string[]
  website: string
  logoUrl?: string
  sessionizeEndpoint: string
  companyQuestionId?: number
  jobTitleQuestionId?: number
}

export type ViewMode = 'timeline' | 'rooms' | 'favorites'
