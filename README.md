# Conference agenda

Configurable searchable agenda web app (default data: droidcon London 2026).

**Remote:** [github.com/ludoo0d0a/agenda-conference](https://github.com/ludoo0d0a/agenda-conference)

```bash
npm install
npm run dev
```

Production: [https://droidcon2026.geoking.fr](https://droidcon2026.geoking.fr)

Pushes to `main` deploy via GitHub Actions (`.github/workflows/deploy.yml`). Required repo secrets:

- `CLOUDFLARE_API_TOKEN` — Workers edit token
- `CLOUDFLARE_ACCOUNT_ID` — Cloudflare account id

```bash
npm run deploy
```

Routable pages (bookmark / reload safe):

- `/timeline`, `/rooms`, `/speakers`, `/favorites`
- `/speakers/:speakerId`
- `/companies/:companyName`

Filters live in the query string (`q`, `day`, `room`, `track`, `group`, `past`).

Refresh Sessionize + all website speaker profiles into one JSON:

```bash
npm run fetch-droidcon
```

Fetch one speaker from a droidcon profile URL or slug:

```bash
npm run fetch-website-speaker -- https://london.droidcon.com/droidcon-new26-speakers/connor-hack
npm run fetch-website-speaker -- connor-hack
```

Each conference lives in one JSON file under `src/data/` (default:
`src/data/droidcon-london-2026.json`).

Push `main` to GitHub (requires `gh auth login` or `GITHUB_TOKEN` with `repo` scope):

```bash
chmod +x scripts/push-to-github.sh
./scripts/push-to-github.sh
```
