#!/usr/bin/env bash
# Runs once when the dev container is created (postCreateCommand).
# `bash .devcontainer/post-create.sh --npmrc-only` runs only the npmrc move.
set -euo pipefail

# Move the `allow-scripts=` line from the user npmrc to the global one.
# The claude-code feature writes it to ~/.npmrc, where every `npm install` in
# the repo reads it and fails with EALLOWSCRIPTS. In the global npmrc the
# setting then holds for global installs only (`npm install -g`), which keeps
# the feature's intent: claude-code's own install scripts may run.
# A container that already ran this step is left unchanged.
move_allow_scripts() {
  local user_rc global_rc line
  user_rc="$(npm config get userconfig)"
  global_rc="$(npm config get globalconfig)"
  [[ -f "$user_rc" ]] || return 0
  line="$(grep -m1 '^allow-scripts=' "$user_rc" || true)"
  [[ -n "$line" ]] || return 0
  mkdir -p "$(dirname "$global_rc")"
  if ! { [[ -f "$global_rc" ]] && grep -qxF "$line" "$global_rc"; }; then
    printf '%s\n' "$line" >>"$global_rc"
  fi
  local tmp
  tmp="$(mktemp)"
  grep -v '^allow-scripts=' "$user_rc" >"$tmp" || true
  cat "$tmp" >"$user_rc"
  rm -f "$tmp"
}

if [[ "${1:-}" == "--npmrc-only" ]]; then
  move_allow_scripts
  exit 0
fi

sudo chown -R node:node /home/node/.claude
# The claude-code feature installs as root; let `node` own the npm global
# folder so Claude Code's auto-updater can replace itself.
sudo chown -R node /usr/local/share/npm-global

move_allow_scripts

sudo apt-get update
# earlyoom: started by post-start.sh, it ends a runaway process before the machine freezes.
# poppler-utils: pdftoppm, so the Read tool can show the pages of a cheat-sheet PDF.
sudo apt-get install -y python3-venv earlyoom poppler-utils
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

npm install

# Chromium and its system libraries, for the cheat-sheet print lint and the
# site's browser checks. Playwright calls sudo itself for the libraries.
npx playwright install --with-deps chromium

node scripts/echo-pronunciation.ts
