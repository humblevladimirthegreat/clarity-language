#!/usr/bin/env bash
# Runs each time the dev container starts (postStartCommand), and by hand at any time: it changes nothing when
# earlyoom already runs.
#
# Starts earlyoom, the machine's last line against a runaway process. Once under 5% of the machine's memory is
# available it sends SIGTERM to the process the kernel would kill first, and SIGKILL under 3%, so a runaway costs one
# process, not a frozen machine. Swap is left out of the test (`-s 100`): by the time swap is full the machine has
# already stopped answering. A test run, a build or a verify is stopped earlier and whole by its own guard
# (scripts/lib/mem-guard.mjs), which also marks its processes to die first here; earlyoom covers everything else.
set -euo pipefail

if ! command -v earlyoom >/dev/null; then
  echo "post-start: earlyoom is not installed; run: sudo apt-get install -y earlyoom" >&2
  exit 0
fi
if pgrep -x earlyoom >/dev/null; then
  exit 0
fi
# -r 0: no line a second in the log, only its kills. No -p: the container may not raise a priority.
sudo sh -c 'nohup earlyoom -m 5,3 -s 100,100 -r 0 --avoid "^(claude|sshd)$" >>/var/log/earlyoom.log 2>&1 &'
echo "post-start: earlyoom started (log: /var/log/earlyoom.log)"
