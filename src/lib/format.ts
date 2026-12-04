const formatterCache = new Map<string, Intl.DateTimeFormat>()

function formatter(timezone: string, options: Intl.DateTimeFormatOptions) {
  const key = `${timezone}:${JSON.stringify(options)}`
  let cached = formatterCache.get(key)
  if (!cached) {
    cached = new Intl.DateTimeFormat('en-GB', { timeZone: timezone, ...options })
    formatterCache.set(key, cached)
  }
  return cached
}

/** Sessionize wall times arrive without offset — treat those as UTC. */
export function asDate(iso: string): Date | null {
  const raw = iso.trim()
  if (!raw) return null
  const normalized =
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(raw) ? `${raw}Z` : raw
  const date = new Date(normalized)
  return Number.isNaN(date.getTime()) ? null : date
}

export function isValidDateKey(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && asDate(`${value}T12:00:00`) !== null
}

export function dayKey(iso: string): string {
  return iso.slice(0, 10)
}

export function formatDayShort(iso: string, timezone: string): string {
  const date = asDate(iso)
  if (!date) return iso.slice(0, 10) || '—'
  return formatter(timezone, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(date)
}

export function formatDayLong(iso: string, timezone: string): string {
  const date = asDate(iso)
  if (!date) return iso.slice(0, 10) || '—'
  return formatter(timezone, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date)
}

export function formatTime(iso: string, timezone: string): string {
  const date = asDate(iso)
  if (!date) return '--:--'
  return formatter(timezone, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}

export function formatRange(start: string, end: string, timezone: string): string {
  return `${formatTime(start, timezone)}–${formatTime(end, timezone)}`
}

export function durationMinutes(start: string, end: string): number {
  const a = asDate(start)
  const b = asDate(end)
  if (!a || !b) return 0
  return Math.round((b.getTime() - a.getTime()) / 60000)
}

export function formatDateSpan(dates: string[], timezone: string): string {
  const valid = dates.filter(isValidDateKey)
  if (valid.length === 0) return dates.join(', ') || 'Dates TBD'
  if (valid.length === 1) {
    return formatter(timezone, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(`${valid[0]}T12:00:00`))
  }

  const first = new Date(`${valid[0]}T12:00:00`)
  const last = new Date(`${valid[valid.length - 1]}T12:00:00`)
  const sameMonth =
    first.getUTCFullYear() === last.getUTCFullYear() && first.getUTCMonth() === last.getUTCMonth()

  if (sameMonth) {
    const monthYear = formatter(timezone, { month: 'short', year: 'numeric' }).format(first)
    const startDay = formatter(timezone, { day: 'numeric' }).format(first)
    const endDay = formatter(timezone, { day: 'numeric' }).format(last)
    return `${startDay}–${endDay} ${monthYear}`
  }

  const startLabel = formatter(timezone, {
    day: 'numeric',
    month: 'short',
  }).format(first)
  const endLabel = formatter(timezone, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(last)
  return `${startLabel} – ${endLabel}`
}
