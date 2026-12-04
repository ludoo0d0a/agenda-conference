# Conference agenda

Configurable searchable agenda web app (default data: droidcon London 2026).

**Remotes**

| Remote | URL |
| --- | --- |
| Origin (Cursor) | `https://origin.cursor.com/ludovic-valente/agenda-conference.git` |
| GitHub | `https://github.com/ludoo0d0a/agenda-conference.git` |

```bash
cd dev/js/agenda-conference
npm install
npm run dev
```

Push `main` to GitHub (requires `gh auth login` or `GITHUB_TOKEN` with `repo` scope):

```bash
chmod +x scripts/push-to-github.sh
./scripts/push-to-github.sh
```

Change place, dates, and speakers in:

- `dev/js/agenda-conference/src/config/conference.json`
- `dev/js/agenda-conference/src/data/agenda.json`
- or the in-app **Configure** panel

Details: [`dev/js/agenda-conference/README.md`](dev/js/agenda-conference/README.md).
