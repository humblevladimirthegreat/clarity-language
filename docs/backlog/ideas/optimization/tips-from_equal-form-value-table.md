# Tips from equal-form-value-table

**Status:** IDEA, 2026-12-23 (retro of `equal-form-value-table.md`).

One phase, its owner alone (`ebfe4d15`): 630k weighted, $2.07, 21 min. No cause of avoidable cost reached 50k weighted tokens or 5 critical-path minutes, so this file holds only the ledger's watch lines.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; none of the owner's heredoc calls hung or ran to its timeout
OPT-060: not exercised, no follow-ups refill; the owner only read the top of `follow-ups.md` before adding two items
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the 3.7 min of slot waits (baseline 69 s, `engine-diff --diff` 153 s behind the baseline of `tooling-follow-ups-2026-12-23`) and `shared-holds.jsonl` for the 2.7 min of `verify -- --wait`
OPT-153: not exercised, the owner edited no grammar page and wrote no foreign-word fence; the probe matched a grep pattern
OPT-154: no effect, C2 edited `docs/meta/interpreter.md` and the owner did not run `--changed --lints`; it ran `lint:meta-docs` by name instead, which caught a dead link (call 29), and the one scoped check after the fix passed (call 30), so no full scoped check failed on a lint job
OPT-161: not exercised, trigger not met: `test-doc-reads -- --write` (calls 28 to 30) named no failing test, and the full `verify` passed
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-148: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-159: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-164: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-167: not exercised, probe matched nothing
