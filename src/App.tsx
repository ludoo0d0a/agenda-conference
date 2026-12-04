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
  }, [view, day, room, track, speakerGroupBy, speakerId, companyKey])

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

  const companySpeakers = useMemo(
    () => (companyKey ? speakersForCompany(agenda, companyKey) : []),
    [agenda, companyKey],
  )

  const rooms = useMemo(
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
              activeTrack={track}
              onTrackFilter={(name) => setTrack(track === name ? 'all' : name)}
              onSpeakerSelect={openSpeaker}
            />
          )}
        </div>
      </main>

      <footer className="border-t border-line/80 px-4 py-4 text-center text-xs text-ink/45">
        {liveMode ? 'Live agenda · ' : ''}
        Times in {timezone} · Favorites on this device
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
