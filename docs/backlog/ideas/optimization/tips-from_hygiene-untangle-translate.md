# Tips from the run of `hygiene-untangle-translate.md`

**Status:** IDEA, 2026-12-23. No finding reached the threshold; this file holds only the ledger's watch lines.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires in P1, and no heredoc call hung or timed out
OPT-129: helped, P1 ran its one `verify -- --changed` (call 28, 70 s, 17 test files) on C3's uncommitted file, before C3's commit, and none on a committed tree; C1 and C2 were committed on their tests alone and the full `verify` covered them (199 s, passed)
OPT-152: not exercised, the pack has no *Machine stops* section, and the 5.5 min lock wait was another story's baseline (`forms-subsets-as-job-lists`, 332 s)
OPT-154: not exercised, no cluster added a file or edited a page, and the one scoped check passed first time
OPT-168: not exercised, `outline --cluster` (call 5) printed open follow-ups, one of them on `universalBody` in `translate-body.ts`, but the split changes no output and fixed none, and the owner did not widen the story
OPT-170: not exercised, no test run failed ahead of a check; the scoped check (call 28) started after C3's tests had passed (call 24), and no `--since … --reuse` ran
OPT-172: not exercised, P1 edited no parser, realizer or `read*.ts` file; `round-trip -- --check` ran once, as a Done item, and passed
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
OPT-128: not exercised, probe matched nothing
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
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-159: not exercised, probe matched nothing
OPT-161: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-167: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-171: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
