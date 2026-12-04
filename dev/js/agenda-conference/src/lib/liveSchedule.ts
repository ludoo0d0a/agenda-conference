import type { Session } from '../types'

export function todayKeyInTimezone(timezone: string, when = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(when)
}

export function isConferenceDay(
  conferenceDates: string[],
  sessionDays: string[],
  timezone: string,
  when = new Date(),
): boolean {
  const today = todayKeyInTimezone(timezone, when)
  if (conferenceDates.includes(today)) return true
  if (conferenceDates.length === 0) return sessionDays.includes(today)
  return false
}

export function sessionEndMs(session: Session): number {
  return new Date(session.endsAt).getTime()
}

export function sessionStartMs(session: Session): number {
  return new Date(session.startsAt).getTime()
}

/** Session has fully ended. */
export function isPastSession(session: Session, nowMs: number): boolean {
  return sessionEndMs(session) < nowMs
}

/** Session is on stage now. */
export function isLiveSession(session: Session, nowMs: number): boolean {
  return sessionStartMs(session) <= nowMs && nowMs < sessionEndMs(session)
}

/** Current or upcoming (not ended yet). */
export function isCurrentOrUpcoming(session: Session, nowMs: number): boolean {
  return sessionEndMs(session) >= nowMs
}