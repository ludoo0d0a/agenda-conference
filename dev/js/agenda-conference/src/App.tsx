import { useEffect, useMemo, useState } from 'react'
import agenda from './data/agenda.json' with { type: 'json' }
import { AgendaViews } from './components/AgendaViews'
import { Filters } from './components/Filters'
import { useFavorites } from './hooks/useFavorites'
import { filterSessions } from './lib/filter'
import { formatDayShort } from './lib/format'
import type { Agenda, ViewMode } from './types'

const data = agenda as Agenda

export default function App() {
  const [query, setQuery] = useState('')
  const [day, setDay] = useState<string | 'all'>('all')
  const [room, setRoom] = useState<string | 'all'>('all')
  const [view, setView] = useState<ViewMode>('timeline')
  const { favoriteIds, isFavorite, toggleFavorite, count } = useFavorites()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' })
  }, [view, day, room])

  const days = useMemo(() => {
    const keys = [...new Set(data.sessions.map((session) => session.startsAt.slice(0, 10)))].sort()
    return keys.map((key) => ({
      key,
      label: formatDayShort(`${key}T12:00:00`),
    }))
  }, [])

  const rooms = useMemo(
    () =>
      [...new Set(data.sessions.map((session) => session.room))]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [],
  )

  const filtered = useMemo(
    () =>
      filterSessions(data.sessions, {
        query,
        day,
        room,
        favoritesOnly: view === 'favorites',
        favoriteIds,
        hideService: false,
      }),
    [query, day, room, view, favoriteIds],
  )

  const { conference } = data

  return (
    <div className="min-h-screen">
      <header className="relative overflow-hidden border-b border-line/80">
        <div
          className="brand-sheen pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              'linear-gradient(120deg, rgba(125,255,179,0.35), transparent 40%, rgba(31,154,90,0.18), transparent 75%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%230b0f0c\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          }}
        />

        <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <p className="mb-3 text-xs font-semibold tracking-[0.22em] text-leaf-deep uppercase">
            {conference.venue} · {conference.city}
          </p>
          <h1 className="font-display text-4xl leading-[0.95] font-extrabold tracking-tight text-ink sm:text-6xl">
            {conference.shortName}
            <span className="mt-2 block text-leaf-deep sm:mt-3">2026 Agenda</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink/65 sm:text-lg">
            Searchable schedule across every room — star the talks you want, filter by day or room,
            and keep your plan on this device.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-ink/55">
            <span className="rounded-full border border-line bg-white/70 px-3 py-1.5 font-medium text-ink">
              10–11 Dec 2026
            </span>
            <span>{data.sessions.length} sessions</span>
            <span aria-hidden="true">·</span>
            <span>{rooms.length} rooms</span>
            <a
              href={conference.website}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-leaf-deep underline-offset-4 hover:underline"
            >
              Official site
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <Filters
          query={query}
          onQueryChange={setQuery}
          day={day}
          days={days}
          onDayChange={setDay}
          room={room}
          rooms={rooms}
          onRoomChange={setRoom}
          view={view}
          onViewChange={setView}
          favoriteCount={count}
          resultCount={filtered.length}
        />

        <div className="mt-8">
          <AgendaViews
            sessions={filtered}
            view={view}
            isFavorite={isFavorite}
            onToggleFavorite={toggleFavorite}
          />
        </div>
      </main>

      <footer className="border-t border-line/80 py-8 text-center text-xs text-ink/45">
        Schedule data from Sessionize · Times in Europe/London · Favorites stored locally
      </footer>
    </div>
  )
}
