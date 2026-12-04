export type Speaker = {
  id: string
  name: string
  company: string
  title: string
  photo: string | null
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
  name: string
  shortName: string
  venue: string
  city: string
  timezone: string
  dates: string[]
  website: string
  source: string
}

export type Agenda = {
  conference: Conference
  rooms: Room[]
  sessions: Session[]
}

export type ViewMode = 'timeline' | 'rooms' | 'favorites'
