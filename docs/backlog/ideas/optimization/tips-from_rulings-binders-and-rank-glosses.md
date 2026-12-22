# Tips from the run of `rulings-binders-and-rank-glosses.md`

**Status:** IDEA, 2026-12-22

## Problem

One phase, 978k weighted tokens, 29 minutes, no subagents. One cause qualified.

1. **Two scoped verifies in C1 that failed on the `grammar rows` job alone** (phase 1, owner, calls 37 to 40): about **6 critical-path minutes and 60k to 80k weighted tokens**. Three `verify -- --changed` runs of about 3 minutes each checked C1, where one would have done.
   - **A missing teaching witness** (call 37). The owner had added a quoted cite to the row `slot.boundJoin`, and the section it quotes showed none of the row's teaching witnesses. It had refreshed the golden and the row blocks and run `--prose` and `--summaries`, but none of these looks for a teaching witness, and no warning names the check that does (`grammar-rows -- --check`).
   - **A stale section stamp** (call 39). Adding the witness changed the row again. The generators and the verify ran in one command, so the `confirm (1):` line the render printed was seen only after the verify had failed on it. The `grammar-row-edit` warning, delivered at call 32, says to start the verify in a later call; the owner did not follow it on this second round.

   The failing job takes about 10 seconds alone.

## Sketch

1. **Put the row check in front of the scoped verify, in the same command.** In `scripts/hooks/procedure-at-edit.mjs`, change the end of the `grammar-row-edit` warning. In place of *start `npm run verify -- --changed` only in a later call*, have it say: after each row edit, a fix after a failed verify included, start the verify as `npm run -s grammar-rows -- --check --render --prose > tmp/scratch/grammar-rows.log && npm run -s verify -- --changed`. The first command takes about 10 seconds and fails on a cite with no teaching witness, a stale stamp or a sentence with no verdict, so the verify starts only when they are settled. Say to redirect the first command and not pipe it: a pipe to `tail` hides its exit code, and it prints about 45 KB. Update the warning's assertions in `scripts/hooks/procedure-at-edit.test.ts`. The new text refines OPT-134. Confidence: high on the cause, medium on the owner following it.
   - **Tier:** unattended
   - **Probe:** `phase-owner: edit src/grammar/**/*.ts` or `phase-owner: bash /grammar-rows -- --check --render --prose/`

## Open questions

1. **Should `verify -- --changed` itself stop early when `grammar rows` fails?** (a) No, keep the warning only. (b) Yes: run that job first and stop on a failure, which needs no agent to remember it but hides the other jobs' errors until the next run. **Recommendation:** (a), confidence medium; take (b) to the user if a later retro finds the warning ignored.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; about 11 heredoc calls, none ran to its timeout
OPT-127: helped, P1 ran `verify -- --changed` and `npm test -- FILE` before the commits of C1 (calls 37 to 40) and C2 (calls 44 and 45); its one full `verify` (call 49) passed first time, and `verify --since main` came only after it (call 50)
OPT-133: helped, P1 ran `grammar-rows -- --summaries` (calls 33 and 36) before its first scoped verify, found and fixed 1 summary sentence with no verdict, and no verify failed on one
OPT-134: no effect, P1 refreshed the golden and the row blocks before its first scoped verify (calls 32 to 37), but at call 39 ran the generators and the verify in one command, which failed on a stale stamp and cost a third verify (about 3 minutes)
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
OPT-120: not exercised, probe matched nothing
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
