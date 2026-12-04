const WEBSITE = 'https://london.droidcon.com'

export function mapLinks(links) {
  return (links || [])
    .map((link) => ({
      title: String(link.title || link.linkType || 'Link').trim(),
      url: String(link.url || '').trim(),
    }))
    .filter((link) => link.url)
}

/**
 * Parse a london.droidcon.com speaker profile HTML page (Wix warmup JSON).
 * @param {string} html
 * @param {string} [pageUrl] canonical profile URL (used when CMS link field is missing)
 */
export function parseWebsiteSpeaker(html, pageUrl) {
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
  let websiteProfileUrl = pageUrl || null
  if (typeof profilePath === 'string' && profilePath.startsWith('/')) {
    websiteProfileUrl = `${WEBSITE}${profilePath}`
  }

  const websiteSessions = (row.sessions || [])
    .map((session) => ({
      id: session?.id != null ? String(session.id) : null,
      title: String(session?.name || '').trim() || undefined,
    }))
    .filter((session) => session.id)

  return {
    sessionizeId: row.id,
    websiteProfileUrl,
    websiteSlug: websiteProfileUrl?.split('/').filter(Boolean).pop() ?? null,
    name: String(row.fullName || `${row.firstName || ''} ${row.lastName || ''}`).trim(),
    company: String(row.company || '').trim(),
    jobTitle: String(row.jobTitle || '').trim(),
    bio: String(row.bio || '').trim() || undefined,
    tagLine: String(row.tagLine || '').trim() || undefined,
    photo: row.profilePicture || null,
    links: mapLinks(row.links),
    isTopSpeaker: Boolean(row.isTopSpeaker),
    categories: row.categories ?? row.category ?? undefined,
    questionAnswers: row.questionAnswers ?? undefined,
    websiteSessions,
  }
}

export async function fetchWebsiteSpeakerProfile(profileUrl) {
  const response = await fetch(profileUrl, {
    headers: {
      'user-agent': 'agenda-conference-fetch/1.0 (+https://london.droidcon.com)',
    },
  })
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`)
  }
  const html = await response.text()
  const parsed = parseWebsiteSpeaker(html, profileUrl)
  if (!parsed) {
    throw new Error('Could not parse speaker profile (missing Wix warmup data)')
  }
  return parsed
}

export function sessionIdsFromSessionize(sessions) {
  return (sessions || [])
    .map((session) => {
      if (session == null) return null
      if (typeof session === 'object') return session.id != null ? String(session.id) : null
      return String(session)
    })
    .filter((id) => id && id !== 'undefined')
}