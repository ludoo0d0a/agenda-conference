# Configurable conference agenda

Searchable agenda UI for any conference. Ships with **droidcon London 2026** data; switch place, dates, and speakers via config files or the in-app **Configure** panel.

## Features

- Browse by **time** or **room**
- Filter by day and room; search titles, speakers, companies, tracks
- **Favorites** saved per conference id in `localStorage`
- **Configure** panel: edit venue/city/dates/timezone, manage speakers, import/export JSON
- Optional Sessionize import script

## Run locally

```bash
cd dev/js/agenda-conference
npm install
npm run dev
```

Dev server defaults to port **4721**.

```bash
npm run build
npm run preview
```

## Configure a conference

### 1. File-based (bundled defaults)

Edit:

- `src/config/conference.json` — id, name, venue, city, dates, timezone, website, Sessionize endpoint
- `src/data/droidcon-london-2026.json` — single bundle: conference, rooms, sessions, speakers (Sessionize + droidcon website profiles)

Refresh from Sessionize and [london.droidcon.com](https://london.droidcon.com) speaker pages:

```bash
npm run fetch-droidcon
```

(`npm run fetch-agenda` runs the same script.)

Fetch one speaker from a [droidcon profile URL](https://london.droidcon.com/droidcon-new26-speakers/connor-hack) (Wix CMS embedded in the page):

```bash
npm run fetch-website-speaker -- https://london.droidcon.com/droidcon-new26-speakers/connor-hack
npm run fetch-website-speaker -- connor-hack
```

### 2. In the browser

Open **Configure** in the header:

- **Place & dates** — venue, city, dates, timezone, names, tagline
- **Speakers** — edit name / company / title, add or remove
- **Import / export** — download JSON, paste an agenda, or reset to bundled defaults

Browser edits override the bundled files on that device only until you export them back into the repo.

## Data shape

```json
{
  "conference": {
    "id": "my-conf-2026",
    "name": "My Conf 2026",
    "shortName": "My Conf",
    "tagline": "…",
    "venue": "Venue name",
    "city": "City",
    "timezone": "Europe/Paris",
    "dates": ["2026-06-01", "2026-06-02"],
    "website": "https://example.com",
    "source": "https://sessionize.com/api/v2/…/view/All",
    "sessionizeEndpoint": "…"
  },
  "rooms": [{ "id": 1, "name": "Main", "sort": 0 }],
  "speakers": [{ "id": "…", "name": "…", "company": "…", "title": "…", "photo": null }],
  "sessions": [
    {
      "id": "1",
      "title": "Talk",
      "description": "",
      "startsAt": "2026-06-01T09:00:00",
      "endsAt": "2026-06-01T09:40:00",
      "roomId": 1,
      "room": "Main",
      "speakers": [],
      "tracks": [],
      "isService": false,
      "isPlenum": false
    }
  ]
}
```
