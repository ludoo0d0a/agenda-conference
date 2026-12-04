#!/usr/bin/env node
/**
 * Fetch one speaker profile from london.droidcon.com and print JSON.
 *
 * Usage:
 *   npm run fetch-website-speaker -- https://london.droidcon.com/droidcon-new26-speakers/connor-hack
 *   npm run fetch-website-speaker -- connor-hack
 */
import { fetchWebsiteSpeakerProfile } from './lib/website-speaker.mjs'

const arg = process.argv[2]
if (!arg) {
  console.error('Usage: fetch-website-speaker <profile-url|slug>')
  process.exit(1)
}

const url = arg.startsWith('http')
  ? arg
  : `https://london.droidcon.com/droidcon-new26-speakers/${arg.replace(/^\//, '')}`

const profile = await fetchWebsiteSpeakerProfile(url)
console.log(JSON.stringify(profile, null, 2))