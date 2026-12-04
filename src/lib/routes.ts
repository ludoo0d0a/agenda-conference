import type { SpeakerGroupBy, ViewMode } from '../types'
import { normalizeCompany } from './speakers'

export const VIEW_PATHS: Record<ViewMode, string> = {
  timeline: '/timeline',
  rooms: '/rooms',
  speakers: '/speakers',
  favorites: '/favorites',
}

export function viewFromPathname(pathname: string): ViewMode {
  if (pathname.startsWith('/rooms')) return 'rooms'
  if (pathname.startsWith('/speakers')) return 'speakers'
  if (pathname.startsWith('/favorites')) return 'favorites'
  if (pathname.startsWith('/companies')) return 'speakers'
  return 'timeline'
}

export function companyPath(company: string): string {
  return `/companies/${encodeURIComponent(normalizeCompany(company))}`
}

export function speakerPath(speakerId: string): string {
  return `/speakers/${encodeURIComponent(speakerId)}`
}

export function parseCompanyParam(value: string | undefined): string | null {
  if (!value) return null
  try {
    return normalizeCompany(decodeURIComponent(value))
  } catch {
    return normalizeCompany(value)
  }
}

export function parseSpeakerParam(value: string | undefined): string | null {
  if (!value) return null
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function parseGroupParam(value: string | null): SpeakerGroupBy {
  return value === 'skills' ? 'skills' : 'company'
}

/** Keep filter query params when changing path. */
export function withSearch(path: string, search: string): string {
  if (!search || search === '?') return path
  return `${path}${search.startsWith('?') ? search : `?${search}`}`
}
