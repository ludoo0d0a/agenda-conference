import { useEffect, useMemo, useState } from 'react'
import { AgendaViews } from './components/AgendaViews'
import { BottomNav } from './components/BottomNav'
import { ConfigPanel } from './components/ConfigPanel'
import { Filters } from './components/Filters'
import { useAgendaStore } from './hooks/useAgendaStore'
import { useFavorites } from './hooks/useFavorites'
import { filterSessions } from './lib/filter'
import { formatDayShort } from './lib/format'
import type { ViewMode } from './types'

export default function App() {
  const {
    agenda,
    speakers,
    dirty,
    updateConference,
    updateSpeaker,
    addSpeaker,
    deleteSpeaker,
    resetToDefaults,
    exportJson,
    importJson,
  } = useAgendaStore()
  const { favoriteIds, isFavorite, toggleFavorite, count } = useFavorites(agenda.conference.id)

  const [query, setQuery] = useState('')
  const [day, setDay] = useState<string | 'all'>('all')
  const [room, setRoom] = useState<string | 'all'>('all')
  const [view, setView] = useState<ViewMode>('timeline')
  const [configOpen, setConfigOpen] = useState(false)

  const { conference } = agenda
  const timezone = conference.timezone || 'UTC'

  useEffect(() => {
    document.title = `${conference.shortName} Agenda`
  }, [conference.shortName])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' })
  }, [view, day, room])

  const days = useMemo(() => {
    const keys = [...new Set(agenda.sessions.map((session) => session.startsAt.slice(0, 10)))]
      .filter(Boolean)
      .sort()
    return keys.map((key) => ({
      key,
      label: formatDayShort(`${key}T12:00:00`, timezone),
    }))
  }, [agenda.sessions, timezone])

  const rooms = useMemo(
    () =>
      [...new Set(agenda.sessions.map((session) => session.room))]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [agenda.sessions],
  )

  const filtered = useMemo(
    () =>
      filterSessions(agenda.sessions, {
        query,
        day,
        room,
        favoritesOnly: view === 'favorites',
        favoriteIds,
        hideService: false,
      }),
    [agenda.sessions, query, day, room, view, favoriteIds],
  )

  return (
    <div className="min-h-dvh pb-[calc(4.75rem+env(safe-area-inset-bottom))]">
      <main className="mx-auto max-w-6xl">
        <Filters
          conferenceName={conference.shortName}
          query={query}
          onQueryChange={setQuery}
          day={day}
          days={days}
          onDayChange={setDay}
          room={room}
          rooms={rooms}
          onRoomChange={setRoom}
          resultCount={filtered.length}
        />

        <div className="px-3 pt-3 pb-6 sm:px-6 sm:pt-4 lg:px-8">
          <AgendaViews
            sessions={filtered}
            timezone={timezone}
            view={view}
            isFavorite={isFavorite}
            onToggleFavorite={toggleFavorite}
          />
        </div>
      </main>

      <footer className="border-t border-line/80 px-4 py-4 text-center text-xs text-ink/45">
        Times in {timezone} · Favorites on this device
      </footer>

      <BottomNav
        view={view}
        onViewChange={setView}
        favoriteCount={count}
        onOpenConfig={() => setConfigOpen(true)}
        dirty={dirty}
      />

      <ConfigPanel
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        conference={conference}
        speakers={speakers}
        dirty={dirty}
        onUpdateConference={updateConference}
        onUpdateSpeaker={updateSpeaker}
        onAddSpeaker={() => {
          addSpeaker({ name: 'New speaker', company: '', title: '' })
        }}
        onDeleteSpeaker={deleteSpeaker}
        onReset={resetToDefaults}
        onExport={exportJson}
        onImport={importJson}
      />
    </div>
  )
}