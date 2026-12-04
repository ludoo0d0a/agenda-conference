#!/usr/bin/env node
/**
 * Refresh src/data/agenda.json from Sessionize using src/config/conference.json.
 *
 * Usage:
 *   npm run fetch-agenda
 *   npm run fetch-agenda -- --endpoint otherEndpointId
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const configPath = path.join(root, 'src/config/conference.json')
const outPath = path.join(root, 'src/data/agenda.json')

function parseArgs(argv) {
  const args = { endpoint: null }
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--endpoint') args.endpoint = argv[i + 1]
  }
  return args
}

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
  return String(speaker.tagLine || '').trim()
}

const args = parseArgs(process.argv.slice(2))
const config = JSON.parse(await readFile(configPath, 'utf8'))
const endpoint = args.endpoint || config.sessionizeEndpoint
if (!endpoint) {
  console.error('Missing sessionizeEndpoint in conference.json (or pass --endpoint).')
  process.exit(1)
}

const source = `https://sessionize.com/api/v2/${endpoint}/view/All`
console.log(`Fetching ${source}`)
const response = await fetch(source)
if (!response.ok) {
  console.error(`Sessionize request failed: ${response.status} ${response.statusText}`)
  process.exit(1)
}

const payload = await response.json()
const speakers = Object.fromEntries((payload.speakers || []).map((speaker) => [speaker.id, speaker]))
const rooms = Object.fromEntries((payload.rooms || []).map((room) => [room.id, room.name]))
const categoryItems = {}
for (const category of payload.categories || []) {
  for (const item of category.items || []) categoryItems[item.id] = item.name
}

const sessions = (payload.sessions || [])
  .filter((session) => session.startsAt)
  .map((session) => ({
    id: String(session.id),
    title: session.title,
    description: String(session.description || '').trim().slice(0, 800),
    startsAt: session.startsAt,
    endsAt: session.endsAt,
    roomId: session.roomId ?? null,
    room: rooms[session.roomId] || 'TBA',
    speakers: (session.speakers || [])
      .map((speakerId) => speakers[speakerId])
      .filter(Boolean)
      .map((speaker) => ({
        id: speaker.id,
        name:
          speaker.fullName ||
          `${speaker.firstName || ''} ${speaker.lastName || ''}`.trim(),
        company: companyOf(speaker, config.companyQuestionId),
        title: titleOf(speaker, config.jobTitleQuestionId),
        photo: speaker.profilePicture || null,
        bio: String(speaker.bio || '').trim() || undefined,
        links: (speaker.links || [])
          .map((link) => ({
            title: String(link.title || link.linkType || 'Link').trim(),
            url: String(link.url || '').trim(),
          }))
          .filter((link) => link.url),
      })),
    tracks: (session.categoryItems || [])
      .map((id) => categoryItems[id])
      .filter(Boolean),
    isService: Boolean(session.isServiceSession),
    isPlenum: Boolean(session.isPlenumSession),
  }))
  .sort((a, b) => a.startsAt.localeCompare(b.startsAt) || a.room.localeCompare(b.room))

const agenda = {
  conference: {
    id: config.id,
    name: config.name,
    shortName: config.shortName,
    tagline: config.tagline,
    venue: config.venue,
    city: config.city,
    timezone: config.timezone,
    dates: config.dates,
    website: config.website,
    ...(config.logoUrl ? { logoUrl: config.logoUrl } : {}),
    source,
    sessionizeEndpoint: endpoint,
  },
  rooms: (payload.rooms || [])
    .slice()
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .map((room) => ({ id: room.id, name: room.name, sort: room.sort ?? 0 })),
  sessions,
}

await mkdir(path.dirname(outPath), { recursive: true })
await writeFile(outPath, `${JSON.stringify(agenda, null, 2)}\n`)
console.log(`Wrote ${sessions.length} sessions → ${path.relative(root, outPath)}`)
