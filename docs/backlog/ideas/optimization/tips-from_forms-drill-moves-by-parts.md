# Tips from forms-drill-moves-by-parts

**Status:** IDEA, 2026-12-23 (retro of `forms-drill-moves-by-parts.md`).
**Related:** `scripts/run-queue.ts`, `scripts/lib/run-queue-reload.ts`, [queues.md](../../../meta/procedures/queues.md#reload)

Two phases, one phase owner each (P1 `367e31ec`, P2 `5d8c114e`), no subagents: 115 tool calls, 63 API calls, 3.0M weighted, $9.32, 49 min in the phases and 29.7 min between them. The story's effort (`xhigh`) fitted: a move rule that misses a word makes the drill pass on a trade that changes readings, and no other check would show it.

## Problem

Tokens:

1. **P1 read the bodies of the next phase's cluster while mapping, and P2 read them again** (`owner-reads-code-whole-while-mapping`): **about 80k weighted avoidable** (medium confidence on the amount).
   - P1 read C2's files before its first code edit: `word-codes.ts` (calls 17 and 25), `word-reads.ts` (25), `code-respell.ts` (26), `closed-stems.ts` (22), and `respell.ts` (37, 38). C1 edited none of them. The C2 part of those reads carried about 75k; outlines and the named functions would have cost about 25k.
   - P2 read all five again, whole (calls 11 to 14). C2 edited four of them, so those reads were needed. It did not edit `respell.ts`, whose share was about 39k, where the functions it needed would have cost about 10k.
   - P1's map took its context from 28k to 245k, so only C1 fitted.
2. **Wide greps printed every hit, and P2 searched again for what P1 had found** (`wide-greps-while-mapping`): **about 55k weighted avoidable** (low confidence on the amount).
   - P1 calls 23, 27 and 32 carried 14k, 21k and 8k. P2 call 17 carried 36k: it searched again for `senseForm`, `stemParts` and `senseParts`, though the handoff named the files of C2's callers, without their lines.
   - Counting hits by file first, and keeping the call lines in the handoff, would have cost about 25k in all.

Time:

3. **An automatic reload held the story for 29 minutes between its phases** (P1 to P2, 19:50 to 20:19 ET, in `tmp/logs/queue/runner.log`): **about 29 critical-path minutes**, no tokens.
   - `autoReload` was on, and `scripts/lib/run-queue-modes.ts` had changed on `main` (`a7d8d065a`, which only changes how a refused push is logged). At P1's handoff the runner logged *starting again before forms-drill-moves-by-parts phase 2* and held the story. It restarted only once the other slot was free, and `forms-follow-ups-2026-12-23` was partway through a phase: that ran 19 more minutes, then came its retro, merge and optimize.
   - Phase 2 could have started within a minute: the rebase before it took 3 s.
   - It is not a single case: the same day `summaries-data-homes` waited from 18:32 to 18:48 before its phase 2 in the same way, for a change to `backlog-cli.ts` and `backlog-commands.ts`. That time is not counted here.

## Sketch

1. **Map a later cluster by its outline only.** The same cause as the open opportunity. `phase-owner.md` already says to read no file whole until it is edited, so another sentence will not help; the read hook the opportunity proposes would have met calls 25 and 26. Confidence: low on the hook's shape.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 80k weighted tokens`
2. **Count hits by file before printing them.** As the open opportunity says. This run also shows that a handoff which names a cluster's caller files should give their lines. Confidence: low.
   **Tier:** `opportunity: wide-greps-while-mapping, about 55k weighted tokens`
3. **Do not hold a story between its phases for an automatic reload while another slot is busy.** In `scripts/run-queue.ts`, when the reload comes only from `autoReload` (`codeChanged`) and another slot is under way, start the next phase on the launch code and keep the stale-code note; take the reload before a new story starts, or at a boundary where no other slot is busy. A reload somebody asked for, a story's `"reload": true` and a raised store version keep today's boundaries. Update `queues.md#reload` with it, and add a test with two slots. Confidence: medium.
   **Tier:** `needs-user: the runner's machinery`

## Open questions

1. **When should an automatic reload happen with two slots busy?** (a) Before a new story starts, or at a boundary where no other slot is busy: a story under way never waits, and the runner may run on old code for a few phases more. (b) As today, but the other slot also ends at its next step boundary (after its owner returns): this would have saved about 10 of the 29 minutes. **Recommendation:** (a) (medium confidence): each phase starts its agents and scripts fresh, so only the runner's own loop stays on the old code, and a fix that cannot wait has `--reload`.

## Ledger watch

OPT-051: not exercised, heredoc calls by both phase owners, none hung; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for P2's 4.3 min of lock waits (179 s and 76 s, beside `summaries-data-homes`), and the runner's log for the 29.7 min between the phases (a reload)
OPT-154: no effect, P1's C1 added a file, but neither owner ran `--changed --lints`; both scoped checks (P1 call 52, P2 call 39) passed first time
OPT-156: helped, 1 `guard-wait-loop` deny (P2 call 46, a wait on `pgrep -f`); the next wait (call 47) was one foreground `until` loop on the task's output file, and so was the wait on the full `verify` (call 56)
OPT-161: not exercised, trigger not met: both full `verify` runs passed (230 s and 304 s)
OPT-168: not exercised, `outline --cluster` printed one open follow-up in P1 (`follow-ups.md` line 47, on `grammar-rows --summary-only`), which the change did not touch; neither owner widened the story or met an item late
OPT-175: not exercised, the matched greps looked for removed function names and doc anchors; no row id was removed or renamed and no file was added under `src/grammar/`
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
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-177: not exercised, probe matched nothing
