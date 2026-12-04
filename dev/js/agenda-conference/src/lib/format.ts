const londonDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})

const londonDayLong = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

const londonTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

export function dayKey(iso: string): string {
  return iso.slice(0, 10)
}

export function formatDayShort(iso: string): string {
  return londonDate.format(new Date(iso))
}

export function formatDayLong(iso: string): string {
  return londonDayLong.format(new Date(iso))
}

export function formatTime(iso: string): string {
  return londonTime.format(new Date(iso))
}

export function formatRange(start: string, end: string): string {
  return `${formatTime(start)}–${formatTime(end)}`
}

export function durationMinutes(start: string, end: string): number {
  return Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000)
}
