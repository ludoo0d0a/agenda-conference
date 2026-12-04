import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { parseGroupParam } from '../lib/routes'
import type { SpeakerGroupBy } from '../types'

function paramOrAll(value: string | null): string | 'all' {
  return value && value !== 'all' ? value : 'all'
}

export function useAgendaSearchParams() {
  const [searchParams, setSearchParams] = useSearchParams()

  const query = searchParams.get('q') ?? ''
  const day = paramOrAll(searchParams.get('day'))
  const room = paramOrAll(searchParams.get('room'))
  const track = paramOrAll(searchParams.get('track'))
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
  const setDay = useCallback((value: string | 'all') => patch({ day: value }), [patch])
  const setRoom = useCallback((value: string | 'all') => patch({ room: value }), [patch])
  const setTrack = useCallback((value: string | 'all') => patch({ track: value }), [patch])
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
      day,
      room,
      track,
      speakerGroupBy,
      showPastSessions,
      setQuery,
      setDay,
      setRoom,
      setTrack,
      setSpeakerGroupBy,
      toggleShowPast,
    }),
    [
      query,
      day,
      room,
      track,
      speakerGroupBy,
      showPastSessions,
      setQuery,
      setDay,
      setRoom,
      setTrack,
      setSpeakerGroupBy,
      toggleShowPast,
    ],
  )
}
