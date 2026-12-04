import { useEffect, useMemo, useState } from 'react'
import { AgendaViews } from './components/AgendaViews'
import { BottomNav } from './components/BottomNav'
import { Filters } from './components/Filters'
import { SpeakerDetailSheet } from './components/SpeakerDetailSheet'
import { SpeakersView } from './components/SpeakersView'
import { useAgendaStore } from './hooks/useAgendaStore'
import { useFavorites } from './hooks/useFavorites'
import { filterSessions } from './lib/filter'
import { formatDayShort } from './lib/format'
import { isConferenceDay, isPastSession } from './lib/liveSchedule'
import {
  collectSpeakers,
  groupSpeakers,
  matchesSpeakerQuery,
  sessionsForSpeaker,
  skillsForSpeaker,
  speakerById,
} from './lib/speakers'
import type { SpeakerGroupBy, ViewMode } from './types'

const LIVE_TICK_MS = 60_000

export default function App() {
  const { agenda } = useAgendaStore()
  const { favoriteIds, isFavorite, toggleFavorite } = useFavorites(agenda.conference.id)

  const [query, setQuery] = useState('')
  const [day, setDay] = useState<string | 'all'>('all')
  const [room, setRoom] = useState<string | 'all'>('all')
  const [track, setTrack] = useState<string | 'all'>('all')
  const [view, setView] = useState<ViewMode>('timeline')
  const [speakerGroupBy, setSpeakerGroupBy] = useState<SpeakerGroupBy>('company')
  const [speakerId, setSpeakerId] = useState<string | null>(null)
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [showPastSessions, setShowPastSessions] = useState(false)

  const { conference } = agenda
  const timezone = conference.timezone || 'UTC'
  const speakersMode = view === 'speakers'

  useEffect(() => {
    document.title = `${conference.shortName} Agenda`
  }, [conference.shortName])

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), LIVE_TICK_MS)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' })
  }, [view, day, room, track, speakerGroupBy])

  const sessionDays = useMemo(
    () =>
      [...new Set(agenda.sessions.map((session) => session.startsAt.slice(0, 10)))]
        .filter(Boolean)
        .sort(),
    [agenda.sessions],
  )

  const liveMode = useMemo(
    () => isConferenceDay(conference.dates, sessionDays, timezone, new Date(nowMs)),
    [conference.dates, sessionDays, timezone, nowMs],
  )

  const filterBase = useMemo(
    () => ({
      query,
      day,
      room,
      track,
      favoritesOnly: view === 'favorites',
      favoriteIds,
      hideService: false,
      nowMs,
    }),
    [query, day, room, track, view, favoriteIds, nowMs],
  )

  const filtered = useMemo(
    () =>
      filterSessions(agenda.sessions, {
        ...filterBase,
        hidePast: liveMode && !showPastSessions,
      }),
    [agenda.sessions, filterBase, liveMode, showPastSessions],
  )

  const pastHiddenCount = useMemo(() => {
    if (!liveMode || showPastSessions) return 0
    return filterSessions(agenda.sessions, filterBase).filter((session) =>
      isPastSession(session, nowMs),
    ).length
  }, [agenda.sessions, filterBase, liveMode, showPastSessions, nowMs])

  const days = useMemo(() => {
    const keys = [...new Set(agenda.sessions.map((session) => session.startsAt.slice(0, 10)))]
      .filter(Boolean)
      .sort()
    return keys.map((key) => ({
      key,
      label: formatDayShort(`${key}T12:00:00`, timezone),
    }))
  }, [agenda.sessions, timezone])

  const allSpeakers = useMemo(() => collectSpeakers(agenda), [agenda])

  const skillsById = useMemo(() => {
    const map = new Map<string, string[]>()
    for (const speaker of allSpeakers) {
      map.set(speaker.id, skillsForSpeaker(agenda, speaker.id))
    }
    return map
  }, [agenda, allSpeakers])

  const filteredSpeakers = useMemo(
    () =>
      allSpeakers.filter((speaker) =>
        matchesSpeakerQuery(speaker, query, skillsById.get(speaker.id) ?? []),
      ),
    [allSpeakers, query, skillsById],
  )

  const speakerGroups = useMemo(
    () => groupSpeakers(filteredSpeakers, speakerGroupBy, skillsById),
    [filteredSpeakers, speakerGroupBy, skillsById],
  )

  const selectedSpeaker = useMemo(
    () => (speakerId ? speakerById(agenda, speakerId) : undefined),
    [agenda, speakerId],
  )

  const speakerSessions = useMemo(
    () => (speakerId ? sessionsForSpeaker(agenda, speakerId) : []),
    [agenda, speakerId],
  )

  const rooms = useMemo(
    () =>
      [...new Set(agenda.sessions.map((session) => session.room))]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [agenda.sessions],
  )

  return (
    <div className="min-h-dvh pb-[calc(4.75rem+env(safe-area-inset-bottom))]">
      <main className="mx-auto max-w-6xl">
        <Filters
          conferenceName={conference.shortName}
          conferenceLogoUrl={conference.logoUrl}
          query={query}
          onQueryChange={setQuery}
          day={day}
          days={days}
          onDayChange={setDay}
          room={room}
          rooms={rooms}
          onRoomChange={setRoom}
          track={track}
          onTrackChange={setTrack}
          resultCount={speakersMode ? filteredSpeakers.length : filtered.length}
          speakersMode={speakersMode}
          liveMode={liveMode}
          showPastSessions={showPastSessions}
          pastHiddenCount={pastHiddenCount}
          onToggleShowPast={() => setShowPastSessions((value) => !value)}
        />

        <div className="px-3 pt-3 pb-6 sm:px-6 sm:pt-4 lg:px-8">
          {speakersMode ? (
            <SpeakersView
              groups={speakerGroups}
              groupBy={speakerGroupBy}
              onGroupByChange={setSpeakerGroupBy}
              speakerCount={filteredSpeakers.length}
              onSpeakerSelect={setSpeakerId}
              skillsById={skillsById}
            />
          ) : (
            <AgendaViews
              sessions={filtered}
              timezone={timezone}
              nowMs={nowMs}
              view={view}
              isFavorite={isFavorite}
              onToggleFavorite={toggleFavorite}
              liveMode={liveMode}
              activeTrack={track}
              onTrackFilter={(name) => setTrack((current) => (current === name ? 'all' : name))}
              onSpeakerSelect={setSpeakerId}
            />
          )}
        </div>
      </main>

      <footer className="border-t border-line/80 px-4 py-4 text-center text-xs text-ink/45">
        {liveMode ? 'Live agenda · ' : ''}
        Times in {timezone} · Favorites on this device
      </footer>

      <BottomNav view={view} onViewChange={setView} />

      <SpeakerDetailSheet
        open={speakerId !== null && Boolean(selectedSpeaker)}
        onClose={() => setSpeakerId(null)}
        speaker={selectedSpeaker ?? null}
        sessions={speakerSessions}
        timezone={timezone}
        nowMs={nowMs}
        isFavorite={isFavorite}
        onToggleFavorite={toggleFavorite}
      />
    </div>
  )
}
