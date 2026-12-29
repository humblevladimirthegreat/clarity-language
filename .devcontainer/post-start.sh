#!/usr/bin/env bash
# Runs each time the dev container starts (postStartCommand), and by hand at any time: it changes nothing when
# earlyoom and the grant launcher already run.
#
# Starts earlyoom, the machine's last line against a runaway process. Once under 5% of the machine's memory is
# available it sends SIGTERM to the process the kernel would kill first, and SIGKILL under 3%, so a runaway costs one
# process, not a frozen machine. Swap is left out of the test (`-s 100`): by the time swap is full the machine has
# already stopped answering. A test run, a build or a verify is stopped earlier and whole by its own guard
# (.runner/node_modules/story-runner/src/lib/mem-guard.mjs), which also marks its processes to die first here; earlyoom covers everything else.
#
# Then starts the grant launcher (.runner/node_modules/story-runner/src/run-queue-grants.ts), which runs the runner commands the user grants with
# `authorize run-queue [flags]` (.runner/node_modules/story-runner/docs/queues.md#granted-commands), detached and logging to
# tmp/logs/queue/grants.log; it exits at once when one already runs.
set -euo pipefail

start_earlyoom() {
  if ! command -v earlyoom >/dev/null; then
    echo "post-start: earlyoom is not installed; run: sudo apt-get install -y earlyoom" >&2
    return 0
  fi
  if pgrep -x earlyoom >/dev/null; then
    return 0
  fi
  # -r 0: no line a second in the log, only its kills. No -p: the container may not raise a priority.
  sudo sh -c 'nohup earlyoom -m 5,3 -s 100,100 -r 0 --avoid "^(claude|sshd)$" >>/var/log/earlyoom.log 2>&1 &'
  echo "post-start: earlyoom started (log: /var/log/earlyoom.log)"
}

start_grant_launcher() {
  local root
  root="$(cd "$(dirname "$0")/.." && pwd)"
  if pgrep -f "/run-queue-grants\.ts" >/dev/null; then
    return 0
  fi
  if [ ! -x "$root/.runner/node_modules/.bin/story-runner" ]; then
    echo "post-start: the queue runner is not installed, so no grant launcher; run: npm ci --prefix .runner"
    return 0
  fi
  mkdir -p "$root/tmp/logs/queue"
  # The hangup is ignored before the launcher forks: this script is the container's last start step, and its terminal
  # closes as it exits, which otherwise kills the launcher before setsid and nohup have run.
  (trap '' HUP; cd "$root" && setsid nohup .runner/node_modules/.bin/story-runner run-queue-grants >>tmp/logs/queue/grants.log 2>&1 </dev/null &)
  echo "post-start: grant launcher started (log: tmp/logs/queue/grants.log)"
}

start_earlyoom
start_grant_launcher
