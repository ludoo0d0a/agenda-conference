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

Each conference lives in one JSON file under `src/data/` (default:
`src/data/droidcon-london-2026.json`).
