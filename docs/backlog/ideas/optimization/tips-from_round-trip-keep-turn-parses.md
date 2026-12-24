# Tips from the run of `round-trip-keep-turn-parses.md`

**Status:** IDEA, 2026-12-24. Written by the retro of the run (1 phase, $1.45, 40 minutes, 457k weighted tokens, no subagents).

## Problem

Time:

1. **Before and after figures taken as two separate batches, then measured again as pairs** (P1, calls 8, 9, 18 and 21): **about 13 critical-path minutes avoidable** of the 27 spent measuring.
   - Batch "before" (call 9, 08:10 to 08:18, 8.3 minutes idle) ran on the unedited tree of a cold worktree. The owner held every edit until it ended.
   - Batch "after" (call 18, 08:25 to 08:31, 6.7 minutes idle) ran with warm caches. The two were not comparable: `grammar-rows` took 21.5 s of user CPU in the first cold run and 12.4 s in the second, and the largest shard peak was 2,455 MB cold against 2,274 MB for the same source warm.
   - `ab.sh` (call 21, 08:32 to 08:44, 11.7 minutes) then ran the old and new source in turn on the committed tree, with a memory run of each. Its figures are the ones the story reports.
   - That third run alone, started once C2 was committed and also keeping each side's outputs for the byte comparison, would have cost about 13 to 14 minutes. The edits would have needed no wait.
   - The Definition of Done asks for figures "before and after the change", which reads as an order of work. The machine was shared, so two of the three pairs were swamped by load even so; pairs limit that error and do not remove it.

## Sketch

1. **Warn when a call writes or runs a timing batch** (finding 1, about 13 minutes). Add a `command` entry, `timed-pairs`, to `WARNINGS` in `scripts/hooks/procedure-at-edit.mjs`, with a case in `scripts/hooks/procedure-at-edit.test.ts`. It tests the raw command, heredoc bodies included, for `TIMEFORMAT` or `npm test -- --memory`, since the batch was written as a script in a heredoc (call 8). Text, roughly: "timed-pairs: before and after figures need no run before the first edit: commit the change, warm the caches with one run, then run the old source (`git restore --source=<base> --worktree -- FILES`, restored on exit) and the new in turn in one script that also keeps each side's output to compare. A batch on a cold worktree is not comparable." Confidence: high on the cause, medium on the fix: calls 8 and 9 went out in one message, so here the warning would have come as the batch started, and the owner would have had to stop it.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /TIMEFORMAT|npm test -- --memory/`

## Open questions

1. **Should the stories' wording change too?** The refills of `optimization.md` write "before and after" into each Definition of Done (`page-lint-one-parse.md` asks for "three runs before and three after"). Options: (a) the warning alone; (b) also a line in that epic's refill steps asking for "old and new source in turn". **Recommendation:** (a) first, and (b) if a later retro finds the cause again (medium confidence), since the epic is outside what the applier may edit unattended.

## Ledger watch

OPT-051: not exercised, 5 heredoc Bash calls, none hung or ran to its timeout; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the one lock wait (45 s, behind the build of `page-lint-one-parse`)
OPT-154: not exercised, C1 and C2 added no file and edited no docs; both scoped checks (calls 15 and 16, 123 s and 86 s) passed first time, with no `--lints` run
OPT-161: not exercised, trigger not met: the recording step (call 15) named no failing test, and the full `verify` passed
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
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-175: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
