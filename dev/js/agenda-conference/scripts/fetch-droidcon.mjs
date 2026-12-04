#!/usr/bin/env node
/**
 * Fetch droidcon London data from Sessionize + speaker profiles on london.droidcon.com
 * into a single JSON bundle.
 *
 * Usage: npm run fetch-droidcon
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const configPath = path.join(root, 'src/config/conference.json')
const outPath = path.join(root, 'src/data/droidcon-london-2026.json')

const SPEAKER_SITEMAP =
  'https://london.droidcon.com/dynamic-droidcon-new26-speakers_p_b9990d41_de6a_491b_8591_2391f10f41d4_0_5000-sitemap.xml'
const WEBSITE = 'https://london.droidcon.com'
const CONCURRENCY = 10

function companyOf(speaker, companyQuestionId) {
  for (const answer of speaker.questionAnswers || []) {
    if (answer.questionId === companyQuestionId && answer.answerValue) {
      return String(answer.answerValue).trim()
    }
  }
  const tag = String(speaker.tagLine || '').trim()
  for (const sep of [' at ', ' @ ', ' – ', ' — ']) {
    if (tag.includes(sep)) return tag.split(sep).at(-1).split('&')[0].trim()
  }
  if (tag.includes(',')) {
    const left = tag.split(',')[0].trim()
    if (left.split(/\s+/).length <= 4) return left
  }
  return tag
}

function titleOf(speaker, jobTitleQuestionId) {
  for (const answer of speaker.questionAnswers || []) {
    if (answer.questionId === jobTitleQuestionId && answer.answerValue) {
      return String(answer.answerValue).trim()
    }
  }
  return String(speaker.jobTitle || speaker.tagLine || '').trim()
}

function mapLinks(links) {
  return (links || [])
    .map((link) => ({
      title: String(link.title || link.linkType || 'Link').trim(),
      url: String(link.url || '').trim(),
    }))
    .filter((link) => link.url)
}

function parseWebsiteSpeaker(html) {
  const match = html.match(
    /<script type="application\/json" id="wix-warmup-data">([\s\S]*?)<\/script>/,
  )
  if (!match) return null
  const data = JSON.parse(match[1])
  const records =
    data?.appsWarmupData?.dataBinding?.dataStore?.recordsByCollectionId
      ?.droidcon_new26_Speakers ?? {}
  const row = Object.values(records)[0]
  if (!row) return null
  const profilePath = row['link-droidcon-new26-speakers-fullName']
  const websiteProfileUrl =
    typeof profilePath === 'string' && profilePath.startsWith('/')
      ? `${WEBSITE}${profilePath}`
      : null
  return {
    sessionizeId: row.id,
    websiteProfileUrl,
    websiteSlug: websiteProfileUrl?.split('/').pop() ?? null,
    bio: String(row.bio || '').trim() || undefined,
    company: String(row.company || '').trim(),
    jobTitle: String(row.jobTitle || '').trim(),
    tagLine: String(row.tagLine || '').trim() || undefined,
    photo: row.profilePicture || null,
    links: mapLinks(row.links),
    isTopSpeaker: Boolean(row.isTopSpeaker),
    categories: row.categories ?? row.category ?? undefined,
    questionAnswers: row.questionAnswers ?? undefined,
    sessionizeSessionIds: (row.sessions || []).map((session) => session.id).filter(Boolean),
  }
}

async function fetchText(url) {
  const response = await fetch(url, {
    headers: { 'user-agent': 'agenda-conference-fetch/1.0 (+https://london.droidcon.com)' },
  })
  if (!response.ok) throw new Error(`${response.status} ${response.statusText} for ${url}`)
  return response.text()
}

async function mapPool(items, limit, fn) {
  const results = new Array(items.length)
  let index = 0
  async function worker() {
    while (index < items.length) {
      const current = index
      index += 1
      results[current] = await fn(items[current], current)
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()))
  return results
}

async function speakerUrlsFromSitemap() {
  const xml = await fetchText(SPEAKER_SITEMAP)
  return [...xml.matchAll(/<loc>(https:\/\/london\.droidcon\.com\/droidcon-new26-speakers\/[^<]+)</g)].map(
    (m) => m[1],
  )
}

const config = JSON.parse(await readFile(configPath, 'utf8'))
const endpoint = config.sessionizeEndpoint
const sessionizeSource = `https://sessionize.com/api/v2/${endpoint}/view/All`

console.log(`Fetching Sessionize ${sessionizeSource}`)
const sessionizePayload = await fetch(sessionizeSource).then((response) => {
  if (!response.ok) throw new Error(`Sessionize ${response.status}`)
  return response.json()
})

const speakerById = Object.fromEntries(
  (sessionizePayload.speakers || []).map((speaker) => [speaker.id, speaker]),
)
const rooms = Object.fromEntries(
  (sessionizePayload.rooms || []).map((room) => [room.id, room.name]),
)
const categoryItems = {}
for (const category of sessionizePayload.categories || []) {
  for (const item of category.items || []) categoryItems[item.id] = item.name
}

console.log('Fetching speaker profiles from droidcon website sitemap…')
const profileUrls = await speakerUrlsFromSitemap()
console.log(`  ${profileUrls.length} profile URLs`)

const websiteBySessionizeId = new Map()
const websiteErrors = []

await mapPool(profileUrls, CONCURRENCY, async (url) => {
  try {
    const html = await fetchText(url)
    const parsed = parseWebsiteSpeaker(html)
    if (parsed?.sessionizeId) {
      websiteBySessionizeId.set(parsed.sessionizeId, { ...parsed, websiteProfileUrl: url })
    }
  } catch (error) {
    websiteErrors.push({ url, error: error instanceof Error ? error.message : String(error) })
  }
})

function buildSpeaker(sessionizeSpeaker) {
  const website = websiteBySessionizeId.get(sessionizeSpeaker.id)
  const bio =
    (website?.bio && website.bio.length > (sessionizeSpeaker.bio || '').length
      ? website.bio
      : String(sessionizeSpeaker.bio || '').trim()) || undefined
  const company =
    companyOf(sessionizeSpeaker, config.companyQuestionId) || website?.company || ''
  const title =
    titleOf(sessionizeSpeaker, config.jobTitleQuestionId) || website?.jobTitle || ''

  return {
    id: sessionizeSpeaker.id,
    name:
      sessionizeSpeaker.fullName ||
      `${sessionizeSpeaker.firstName || ''} ${sessionizeSpeaker.lastName || ''}`.trim(),
    company,
    title,
    photo: sessionizeSpeaker.profilePicture || website?.photo || null,
    bio,
    links: mapLinks(sessionizeSpeaker.links).length
      ? mapLinks(sessionizeSpeaker.links)
      : website?.links,
    tagLine: website?.tagLine || String(sessionizeSpeaker.tagLine || '').trim() || undefined,
    isTopSpeaker: Boolean(sessionizeSpeaker.isTopSpeaker || website?.isTopSpeaker),
    websiteProfileUrl: website?.websiteProfileUrl,
    websiteSlug: website?.websiteSlug,
    categories: website?.categories,
    questionAnswers: sessionizeSpeaker.questionAnswers ?? website?.questionAnswers,
    sessionIds: (sessionizeSpeaker.sessions || []).map((session) => String(session.id)),
  }
}

const sessions = (sessionizePayload.sessions || [])
  .filter((session) => session.startsAt)
  .map((session) => ({
    id: String(session.id),
    title: session.title,
    description: String(session.description || '').trim(),
    startsAt: session.startsAt,
    endsAt: session.endsAt,
    roomId: session.roomId ?? null,
    room: rooms[session.roomId] || 'TBA',
    speakerIds: (session.speakers || []).map(String),
    speakers: (session.speakers || [])
      .map((speakerId) => speakerById[speakerId])
      .filter(Boolean)
      .map(buildSpeaker),
    tracks: (session.categoryItems || [])
      .map((id) => categoryItems[id])
      .filter(Boolean),
    isService: Boolean(session.isServiceSession),
    isPlenum: Boolean(session.isPlenumSession),
  }))
  .sort((a, b) => a.startsAt.localeCompare(b.startsAt) || a.room.localeCompare(b.room))

const speakers = (sessionizePayload.speakers || [])
  .map(buildSpeaker)
  .sort((a, b) => a.name.localeCompare(b.name))

const bundle = {
  meta: {
    fetchedAt: new Date().toISOString(),
    conferenceId: config.id,
    website: config.website,
    sessionize: {
      endpoint,
      views: {
        all: sessionizeSource,
        speakers: `https://sessionize.com/api/v2/${endpoint}/view/Speakers`,
      },
    },
    websiteSources: {
      base: WEBSITE,
      speakerSitemap: SPEAKER_SITEMAP,
      speakerProfilesFetched: profileUrls.length,
      speakerProfilesMatched: websiteBySessionizeId.size,
      speakerProfileErrors: websiteErrors,
    },
  },
  conference: {
    id: config.id,
    name: config.name,
    shortName: config.shortName,
    tagline: config.tagline,
    venue: config.venue,
    city: config.city,
    timezone: config.timezone,
    dates: [...config.dates],
    website: config.website,
    ...(config.logoUrl ? { logoUrl: config.logoUrl } : {}),
    sessionizeEndpoint: endpoint,
  },
  sessionize: {
    categories: sessionizePayload.categories ?? [],
    questions: sessionizePayload.questions ?? [],
  },
  rooms: (sessionizePayload.rooms || [])
    .slice()
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .map((room) => ({ id: room.id, name: room.name, sort: room.sort ?? 0 })),
  speakers,
  sessions,
}

await mkdir(path.dirname(outPath), { recursive: true })
await writeFile(outPath, `${JSON.stringify(bundle, null, 2)}\n`)

console.log(
  `Wrote ${sessions.length} sessions, ${speakers.length} speakers → ${path.relative(root, outPath)}`,
)
if (websiteErrors.length) {
  console.warn(`  ${websiteErrors.length} website profile fetch errors (see meta.websiteSources)`)
}