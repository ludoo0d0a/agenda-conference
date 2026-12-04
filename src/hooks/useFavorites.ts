import { useCallback, useEffect, useState } from 'react'
import { favoritesKeyFor } from '../lib/agendaDefaults'

function readFavorites(storageKey: string): Set<string> {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return new Set()
    return new Set(parsed.filter((id): id is string => typeof id === 'string'))
  } catch {
    return new Set()
  }
}

export function useFavorites(conferenceId: string) {
  const storageKey = favoritesKeyFor(conferenceId)
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() =>
    typeof window === 'undefined' ? new Set() : readFavorites(storageKey),
  )

  useEffect(() => {
    setFavoriteIds(readFavorites(storageKey))
  }, [storageKey])

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify([...favoriteIds]))
  }, [favoriteIds, storageKey])

  const isFavorite = useCallback((id: string) => favoriteIds.has(id), [favoriteIds])

  const toggleFavorite = useCallback((id: string) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  return { favoriteIds, isFavorite, toggleFavorite, count: favoriteIds.size }
}
