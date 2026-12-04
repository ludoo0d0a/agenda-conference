import { useEffect, useMemo, useState } from 'react'
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom'
import { AgendaViews } from './components/AgendaViews'
import { BottomNav } from './components/BottomNav'
import { CompanyDetailSheet } from './components/CompanyDetailSheet'
import { Filters } from './components/Filters'
import { SpeakerDetailSheet } from './components/SpeakerDetailSheet'
import { SpeakersView } from './components/SpeakersView'
import { useAgendaSearchParams } from './hooks/useAgendaSearchParams'
import { useAgendaStore } from './hooks/useAgendaStore'
import { useFavorites } from './hooks/useFavorites'
import { filterSessions } from './lib/filter'
import { formatDayShort } from './lib/format'
import { isConferenceDay, isPastSession } from './lib/liveSchedule'
import {
  companyPath,
  parseCompanyParam,
  parseSpeakerParam,
  speakerPath,
  viewFromPathname,
  VIEW_PATHS,
  withSearch,
} from './lib/routes'
import {
  collectSpeakers,
  groupSpeakers,
  matchesSpeakerQuery,
  sessionsForSpeaker,
  skillsForSpeaker,
  speakerById,
  speakersForCompany,
} from './lib/speakers'
import type { ViewMode } from './types'

const LIVE_TICK_MS = 60_000

function AgendaApp() {
  const { agenda } = useAgendaStore()
  const { favoriteIds, isFavorite, toggleFavorite } = useFavorites(agenda.conference.id)
  const navigate = useNavigate()
  const location = useLocation()
  const params = useParams<{ speakerId?: string; companyKey?: string }>()
  const {
    query,
    days: selectedDays,
    rooms: selectedRooms,
    tracks: selectedTracks,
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
  } = useAgendaSearchParams()

  const [nowMs, setNowMs] = useState(() => Date.now())

  const { conference } = agenda
  const timezone = conference.timezone || 'UTC'
  const view: ViewMode = viewFromPathname(location.pathname)
  const speakersMode = view === 'speakers'
  const speakerId = parseSpeakerParam(params.speakerId)
  const companyKey = parseCompanyParam(params.companyKey)

  useEffect(() => {
    document.title = `${conference.shortName} Agenda`
  }, [conference.shortName])

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), LIVE_TICK_MS)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' })
  }, [
    view,
    selectedDays.join(','),
    selectedRooms.join(','),
    selectedTracks.join(','),
    speakerGroupBy,
    speakerId,
    companyKey,
  ])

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
      days: selectedDays,
      rooms: selectedRooms,
      tracks: selectedTracks,
      favoritesOnly: view === 'favorites',
      favoriteIds,
      hideService: false,
      nowMs,
    }),
    [query, selectedDays, selectedRooms, selectedTracks, view, favoriteIds, nowMs],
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

  const dayOptions = useMemo(() => {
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

  const companySpeakers = useMemo(
    () => (companyKey ? speakersForCompany(agenda, companyKey) : []),
    [agenda, companyKey],
  )

  const roomOptions = useMemo(
    () =>
      [...new Set(agenda.sessions.map((session) => session.room))]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [agenda.sessions],
  )

  const openSpeaker = (id: string) => {
    navigate(withSearch(speakerPath(id), location.search))
  }

  const openCompany = (company: string) => {
    navigate(withSearch(companyPath(company), location.search))
  }

  const closeSpeaker = () => {
    navigate(withSearch(VIEW_PATHS.speakers, location.search), { replace: true })
  }

  const closeCompany = () => {
    navigate(withSearch(VIEW_PATHS.speakers, location.search), { replace: true })
  }

  return (
    <div className="min-h-dvh overflow-x-clip pb-[calc(5rem+env(safe-area-inset-bottom))]">
      <main className="mx-auto w-full max-w-6xl min-w-0">
        <Filters
          conferenceName={conference.shortName}
          conferenceLogoUrl={conference.logoUrl}
          conferenceWebsite={conference.website}
          query={query}
          onQueryChange={setQuery}
          selectedDays={selectedDays}
          days={dayOptions}
          onClearDays={clearDays}
          onToggleDay={toggleDay}
          selectedRooms={selectedRooms}
          rooms={roomOptions}
          onClearRooms={clearRooms}
          onToggleRoom={toggleRoom}
          selectedTracks={selectedTracks}
          onClearTracks={clearTracks}
          onToggleTrack={toggleTrack}
          resultCount={speakersMode ? filteredSpeakers.length : filtered.length}
          speakersMode={speakersMode}
          liveMode={liveMode}
          showPastSessions={showPastSessions}
          pastHiddenCount={pastHiddenCount}
          onToggleShowPast={toggleShowPast}
        />

        <div className="px-3 pt-3 pb-6 sm:px-6 sm:pt-4 lg:px-8">
          {speakersMode ? (
            <SpeakersView
              groups={speakerGroups}
              groupBy={speakerGroupBy}
              onGroupByChange={setSpeakerGroupBy}
              speakerCount={filteredSpeakers.length}
              onSpeakerSelect={openSpeaker}
              onCompanySelect={openCompany}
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
              activeTracks={selectedTracks}
              onTrackFilter={toggleTrack}
              onSpeakerSelect={openSpeaker}
            />
          )}
        </div>
      </main>

      <footer className="border-t border-line/80 px-4 py-4 text-center text-xs text-ink/45">
        <p>
          {liveMode ? 'Live agenda · ' : ''}
          Times in {timezone} · Favorites on this device
        </p>
        <p className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <a
            href="https://geoking.fr"
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-2 transition hover:text-ink/70 hover:underline"
          >
            Build by Ludo - geoking.fr
          </a>
          <a
            href="https://github.com/ludoo0d0a/agenda-conference"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition hover:text-ink/70"
            aria-label="GitHub project"
          >
            <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8" />
            </svg>
            <span className="underline-offset-2 hover:underline">GitHub</span>
          </a>
        </p>
      </footer>

      <BottomNav view={view} />

      <CompanyDetailSheet
        open={companyKey !== null}
        onClose={closeCompany}
        company={companyKey}
        speakers={companySpeakers}
        onSpeakerSelect={openSpeaker}
        skillsById={skillsById}
      />

      <SpeakerDetailSheet
        open={speakerId !== null && Boolean(selectedSpeaker)}
        onClose={closeSpeaker}
        speaker={selectedSpeaker ?? null}
        sessions={speakerSessions}
        timezone={timezone}
        nowMs={nowMs}
        isFavorite={isFavorite}
        onToggleFavorite={toggleFavorite}
        onCompanySelect={openCompany}
        onSpeakerSelect={openSpeaker}
      />
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/timeline" replace />} />
      <Route path="/timeline" element={<AgendaApp />} />
      <Route path="/rooms" element={<AgendaApp />} />
      <Route path="/speakers" element={<AgendaApp />} />
      <Route path="/speakers/:speakerId" element={<AgendaApp />} />
      <Route path="/companies/:companyKey" element={<AgendaApp />} />
      <Route path="/favorites" element={<AgendaApp />} />
      <Route path="*" element={<Navigate to="/timeline" replace />} />
    </Routes>
  )
}
