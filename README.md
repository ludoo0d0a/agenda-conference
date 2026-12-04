# Conference agenda

Searchable conference agenda (default data: **droidcon London 2026**).

- **Live:** [droidcon2026.geoking.fr](https://droidcon2026.geoking.fr)
- **Repo:** [github.com/ludoo0d0a/agenda-conference](https://github.com/ludoo0d0a/agenda-conference)

## Features

- Timeline, rooms, speakers, and favorites views
- Multi-select day / room / track filters (URL query params)
- Sticky group headers while scrolling
- Speaker & company detail sheets
- PWA (installable, offline app shell)
- Favorites stored on-device (`localStorage`)
- Times displayed in **UTC**

## Develop

```bash
npm install
npm run dev
```

## Deploy

Pushes to `main` deploy via GitHub Actions (`.github/workflows/deploy.yml`).

Repo secrets:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

Manual deploy:

```bash
npm run deploy
```

## Routes

- `/timeline`, `/rooms`, `/speakers`, `/favorites`
- `/speakers/:speakerId`
- `/companies/:companyName`

Filters live in the query string: `q`, `day`, `room`, `track`, `group`, `past` (comma-separated for multi-select).

## Data

Each conference is one JSON file under `src/data/` (default: `src/data/droidcon-london-2026.json`). Speakers store `company` and `title` directly.

Refresh Sessionize + website speaker profiles:

```bash
npm run fetch-droidcon
```

Fetch one speaker from a droidcon profile URL or slug:

```bash
npm run fetch-website-speaker -- https://london.droidcon.com/droidcon-new26-speakers/connor-hack
npm run fetch-website-speaker -- connor-hack
```

## TODO

- **Support other conferences** — pick / switch among multiple JSON bundles under `src/data/` (not only droidcon London 2026)
- Generic Sessionize fetch (conference config: endpoint, timezone, branding) without droidcon-specific website scraping
- Optional conference switcher in the UI (and deep link / subdomain per event)
- Keep favorites scoped per `conference.id` when switching
- Question / vote system per session (public → speaker and speaker → public)
- Remotely saved favorite sessions
- Remotely saved favorite speakers
- OAuth2 sign-in
