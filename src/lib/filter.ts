import type { Session } from '../types'
import { asDate, dayKey } from './format'

export function matchesQuery(session: Session, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true

  const haystack = [
    session.title,
    session.description,
    session.room,
    ...session.tracks,
    ...session.speakers.flatMap((s) => [s.name, s.company, s.title]),
  ]
    .join(' ')
    .toLowerCase()

  return q.split(/\s+/).every((token) => haystack.includes(token))
}

export function filterSessions(
  sessions: Session[],
  opts: {
    query: string
    days: string[]
    rooms: string[]
    tracks: string[]
    favoritesOnly: boolean
    favoriteIds: Set<string>
    hideService: boolean
    nowMs?: number
    hidePast?: boolean
  },
): Session[] {
  return sessions.filter((session) => {
    if (opts.hideService && session.isService) return false
    if (opts.hidePast && opts.nowMs !== undefined) {
      const ends = asDate(session.endsAt)
      if (ends && ends.getTime() < opts.nowMs) return false
    }
    if (opts.days.length > 0 && !opts.days.includes(dayKey(session.startsAt))) return false
    if (opts.rooms.length > 0 && !opts.rooms.includes(session.room)) return false
    if (
      opts.tracks.length > 0 &&
      !session.tracks.some((track) => opts.tracks.includes(track))
    ) {
      return false
    }
    if (opts.favoritesOnly && !opts.favoriteIds.has(session.id)) return false
    return matchesQuery(session, opts.query)
  })
}

export function groupByTime(sessions: Session[]): Array<{ start: string; sessions: Session[] }> {
  const map = new Map<string, Session[]>()
  for (const session of sessions) {
    const list = map.get(session.startsAt) ?? []
    list.push(session)
    map.set(session.startsAt, list)
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([start, group]) => ({
      start,
      sessions: group.sort((a, b) => a.room.localeCompare(b.room)),
    }))
}

export function groupByRoom(sessions: Session[]): Array<{ room: string; sessions: Session[] }> {
  const map = new Map<string, Session[]>()
  for (const session of sessions) {
    const list = map.get(session.room) ?? []
    list.push(session)
    map.set(session.room, list)
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([room, group]) => ({
      room,
      sessions: group.sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
    }))
}
