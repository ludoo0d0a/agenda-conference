# droidcon London 2026 Agenda

Searchable conference agenda for **droidcon London 2026** (10–11 Dec, Business Design Centre).

## Features

- Browse by **time** or **room**
- Filter by day and room
- Full-text search across titles, speakers, companies, tracks, and rooms
- **Favorites** saved in `localStorage` on this device
- Session data sourced from the public Sessionize feed

## Run locally

```bash
cd dev/js/agenda-conference
npm install
npm run dev
```

Open the URL Vite prints (default port **4721**).

```bash
npm run build
npm run preview
```

## Data

Agenda JSON lives in `src/data/agenda.json`, generated from:

`https://sessionize.com/api/v2/quzwtqk1/view/All`
