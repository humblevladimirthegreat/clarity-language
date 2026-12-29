#!/usr/bin/env bash
# Runs once when the dev container is created (postCreateCommand).
# `bash .devcontainer/post-create.sh --npmrc-only` runs only the npmrc move, and
# `--runner-clone-only [FOLDER ADDRESS]` only the clone of the queue runner.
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

# The queue runner's clone, for a story that changes the runner
# (docs/meta/code-layout.md#runner-edge). It is on the volume that is mounted at
# the machine's folder, with the file that names it and the login that pushes
# it, so a rebuild of the container keeps all three. What is there stays.
runner_clone() {
  local folder="$1" address="$2"
  local clone="$folder/clone"
  if [[ ! -e "$clone" ]]; then
    # With no terminal to ask on, a clone that needs a login fails and says so.
    if ! GIT_TERMINAL_PROMPT=0 git clone --quiet "$address" "$clone"; then
      echo "post-create: no clone of the queue runner in $clone; run this again with --runner-clone-only once git can read $address" >&2
      return 0
    fi
    # Only this clone and its worktrees use this login, and no other helper answers for it.
    git -C "$clone" config --add credential.helper ""
    git -C "$clone" config --add credential.helper "store --file=$folder/login"
  fi
  [[ -e "$folder/runner-clone.json" ]] || printf '{ "clone": "%s" }\n' "$clone" >"$folder/runner-clone.json"
}

RUNNER_FOLDER=/home/node/.local/state/story-runner
RUNNER_ADDRESS="$(sed -n 's/.*"story-runner": "git+\(https[^#"]*\).*/\1/p' .runner/package.json)"

case "${1:-}" in
  --npmrc-only)
    move_allow_scripts
    exit 0
    ;;
  --runner-clone-only)
    runner_clone "${2:-$RUNNER_FOLDER}" "${3:-$RUNNER_ADDRESS}"
    exit 0
    ;;
esac

sudo chown -R node:node /home/node/.claude
# The claude-code feature installs as root; let `node` own the npm global
# folder so Claude Code's auto-updater can replace itself.
sudo chown -R node /usr/local/share/npm-global
# Docker makes a new volume, and the folders above where it is mounted, root's.
sudo chown node:node /home/node/.local /home/node/.local/state "$RUNNER_FOLDER"

move_allow_scripts
runner_clone "$RUNNER_FOLDER" "$RUNNER_ADDRESS"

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
