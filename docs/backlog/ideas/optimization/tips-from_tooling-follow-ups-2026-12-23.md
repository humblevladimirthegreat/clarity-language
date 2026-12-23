# Tips from tooling-follow-ups-2026-12-23

**Status:** IDEA, 2026-12-23 (retro of `tooling-follow-ups-2026-12-23.md`). No finding reached the threshold; this file holds only the ledger watch.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; the probe matched heredoc calls, none of which hung
OPT-093: not exercised, no `full-runs.jsonl` line was corrected; the probe matched a grep and an edit script
OPT-136: helped, the `site-probe` warning fired at C3's first component edit (17:30:21), before both probes; the owner started the preview server through `node` after the last build (call 42), and 0 probe reruns came from faults in a probe or its server (call 36 reran the dev probe as a control on the old config)
OPT-137: not exercised, trigger not met: 0 browser probe reruns for probe or server faults, with OPT-136's warning in place
OPT-148: not exercised, the one run of several test files (call 26, 3 files) carried `timeout 300` and `--test-timeout=20000`, and no test run hung
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the lock waits (45 s and 158 s, behind other stories' runs)
OPT-154: not exercised, no scoped check failed on a lint job; C3 added a file and the owner ran no `--lints` round, and its scoped check passed first time (call 37, 168 s)
OPT-161: not exercised, trigger not met: the recording steps (calls 18, 27, 37) named no failing test, and the full `verify` passed
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-147: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-159: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-164: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-167: not exercised, probe matched nothing
