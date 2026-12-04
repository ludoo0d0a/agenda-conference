#!/usr/bin/env bash
# Push main to https://github.com/ludoo0d0a/agenda-conference.git
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

REMOTE="${GITHUB_REMOTE:-https://github.com/ludoo0d0a/agenda-conference.git}"
BRANCH="${1:-main}"

token="${GITHUB_TOKEN:-}"
if [[ -z "$token" ]] && command -v gh >/dev/null 2>&1; then
  if gh auth status >/dev/null 2>&1; then
    token="$(gh auth token)"
  fi
fi

if [[ -z "$token" ]]; then
  echo "Missing GitHub credentials. Set GITHUB_TOKEN or run: gh auth login" >&2
  exit 1
fi

export GIT_TERMINAL_PROMPT=0
git push "https://x-access-token:${token}@${REMOTE#https://}" "$BRANCH"