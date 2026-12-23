# Tips from store-taxonomy

**Status:** IDEA, 2026-12-23 (retro of `store-taxonomy.md`).

One phase, one phase owner (`9db8fe82`), no subagents: 832k weighted tokens, $2.78, 19 min. No cause reached 50k weighted tokens or 5 critical-path minutes, so this file holds only the watch lines. The baseline waited 6.3 min for the heavy lock, but the owner built C1 meanwhile and stood waiting on it for only 3.2 min.

## Ledger watch

OPT-051: not exercised, the owner's heredoc calls ran with no hang or timeout; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-148: helped, the `npm-test-file` warning fired at call 24, and the next run of several test files (call 25, 4 files) carried `timeout 300` and `--test-timeout=60000`; it passed, its slowest shard in 34 s, so no hang tested the bound
OPT-152: not exercised, no *Machine stops* section; the one long lock wait (6.3 min) names its holder, the baseline of `engine-follow-ups-2026-12-23`
OPT-154: harm, by its **Harm:** line: `--changed --lints` passed first time (call 27, 94 s), then the scoped check passed at once (call 28, 55 s, 21k weighted), so the lint round caught nothing. The net cost is small and not measured: the scoped check took less time than the lints alone, so it probably ran them warm
OPT-155: helped, the owner typechecked its scripted edits (calls 24 and 25) before the scoped verify (call 28), which passed with no `tsc` error
OPT-161: not exercised, trigger not met: the recording step (call 25) named no failing test, and the full `verify` passed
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
OPT-093: not exercised, probe matched nothing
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
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-147: not exercised, probe matched nothing
OPT-149: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-159: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
