import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { parseGroupParam } from '../lib/routes'
import type { SpeakerGroupBy } from '../types'

function parseListParam(value: string | null): string[] {
  if (!value || value === 'all') return []
  return value
    .split(',')
    .map((part) => {
      try {
        return decodeURIComponent(part.trim())
      } catch {
        return part.trim()
      }
    })
    .filter(Boolean)
}

function serializeList(values: string[]): string | null {
  if (values.length === 0) return null
  return values.map(encodeURIComponent).join(',')
}

function toggleInList(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

export function useAgendaSearchParams() {
  const [searchParams, setSearchParams] = useSearchParams()

  const query = searchParams.get('q') ?? ''
  const days = parseListParam(searchParams.get('day'))
  const rooms = parseListParam(searchParams.get('room'))
  const tracks = parseListParam(searchParams.get('track'))
  const speakerGroupBy = parseGroupParam(searchParams.get('group'))
  const showPastSessions = searchParams.get('past') === '1'

  const patch = useCallback(
    (updates: Record<string, string | null | undefined>, replace = true) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [key, value] of Object.entries(updates)) {
            if (value == null || value === '' || value === 'all') next.delete(key)
            else next.set(key, value)
          }
          return next
        },
        { replace },
      )
    },
    [setSearchParams],
  )

  const setQuery = useCallback((value: string) => patch({ q: value.trim() || null }), [patch])

  const clearDays = useCallback(() => patch({ day: null }), [patch])
  const clearRooms = useCallback(() => patch({ room: null }), [patch])
  const clearTracks = useCallback(() => patch({ track: null }), [patch])

  const toggleDay = useCallback(
    (value: string) => patch({ day: serializeList(toggleInList(days, value)) }),
    [patch, days],
  )
  const toggleRoom = useCallback(
    (value: string) => patch({ room: serializeList(toggleInList(rooms, value)) }),
    [patch, rooms],
  )
  const toggleTrack = useCallback(
    (value: string) => patch({ track: serializeList(toggleInList(tracks, value)) }),
    [patch, tracks],
  )

  const setSpeakerGroupBy = useCallback(
    (value: SpeakerGroupBy) => patch({ group: value === 'company' ? null : value }),
    [patch],
  )
  const toggleShowPast = useCallback(
    () => patch({ past: showPastSessions ? null : '1' }),
    [patch, showPastSessions],
  )

  return useMemo(
    () => ({
      query,
      days,
      rooms,
      tracks,
      speakerGroupBy,
      showPastSessions,
      setQuery,
      clearDays,
      clearRooms,
      clearTracks,
      toggleDay,
      toggleRoom,
      toggleTrack,
      setSpeakerGroupBy,
      toggleShowPast,
    }),
    [
      query,
      days,
      rooms,
      tracks,
      speakerGroupBy,
      showPastSessions,
      setQuery,
      clearDays,
      clearRooms,
      clearTracks,
      toggleDay,
      toggleRoom,
      toggleTrack,
      setSpeakerGroupBy,
      toggleShowPast,
    ],
  )
}
