# Tips from hygiene-refill-2026-12-25

**Status:** IDEA, 2026-12-26 (retro of `hygiene-refill-2026-12-25.md`).
**Related:** [hygiene checks](../../../meta/hygiene-checks.md), [dependency sync](../../../meta/procedures/queues.md#dependency-sync), [`scripts/lib/node-modules-sync.ts`](../../../../scripts/lib/node-modules-sync.ts)

One phase, one owner (`cdf374b4`), no subagents, then the auditor: 1.7M weighted tokens, $5.57, 19 minutes for the phase. The effort (`high`) fitted: the epic sets the work, and the owner chose how to group the findings and write each story.

## Problem

1. **The run started without a package that its lockfile names** (P1 calls 17, 20, 21, 57 and 58): **about 80k weighted avoidable, and about 1 critical-path minute** (high confidence on the cause, medium on the amount). It should have cost the owner nothing.
   - The cause is finding 1 of `tips-from_hygiene-dead-exports-2.md`: `lockDrift` trusts the hidden lockfile, which lists `xstate`, while the main checkout has no such folder. It still had none when this retro ran.
   - The full `npm test` could not load 8 test files, so the owner traced the package through the worktree, the main checkout and the queue's logs (calls 17, 20 and 21).
   - The first `verify -- --changed` failed only on `lint meta docs`, since `npm run plan` could not start. The owner then took a baseline and ran the check again (calls 57 and 58).
   - The 8 files have no times, so this refill's `test-cost` findings leave them out.
2. **The owner read the evidence of findings before ruling their groups out** (P1): **about 70k weighted avoidable** (medium confidence on the cause, medium-low on the amount). About 20k would have done.
   - **Outside commands** (calls 26 and 27, 54k of carry): the owner read the code around the readers of several `git` commands. The refill can hold only one `one-reader` story, since each edits `scripts/lib/command-readers.ts`, and it took `git ls-files`. About 40k avoidable.
   - **`src/grammar/types.ts`** (parts of calls 34 to 36, 50 and 51): outlines and dry runs of several splits, then left out because `claims-not-follow.md` changes the claim types. The search of the open stories for the file's path (call 24) had found nothing, since that story does not name the path. About 15k avoidable.
   - **`smells` and `soft-target`** (calls 16 and 18): every line printed, about 17k characters, though both rank near the bottom and only the possible bugs among the `smells` went into a story. About 15k avoidable.

Below the threshold:

- The two gaps over 2 minutes were the full `npm test` (3.5 minutes) and `verify -- --since main` (214 s), both needed.
- The five *Procedure misses* are about 1.2k tokens together.

## Sketch

1. **For finding 1:** sketch 1 of `tips-from_hygiene-dead-exports-2.md`, which has `lockDrift` (`scripts/lib/node-modules-sync.ts`) look for each package's folder. This is one more run that paid for it. Until it lands, `node scripts/npm-ci.mjs` in the main checkout stops the cost for new worktrees (already an urgent item in `docs/backlog/follow-ups.md`).
   - **Confidence:** high
   - **Tier:** `needs-user: it changes the check the runner installs packages by, and the sketch already waits in that file`
   - **Probe:** `phase-owner: bash /npm-ci\.mjs|node_modules\/xstate/`
2. **For finding 2:** in `docs/backlog/epics/hygiene.md`, `## Refill`, *The stories*, extend step 3 (**Rank**): choose the groups to write from the counts and the messages alone, before reading any code. Print `smells` as a count per rule, and `soft-target` as a count. Take one command for `one-reader`, since each such story edits `scripts/lib/command-readers.ts`. Before outlining a file to split, ask of each open story whether its change belongs in that file, not only whether it names the path. Then read evidence for the chosen groups only.
   - **Confidence:** medium
   - **Tier:** `needs-user: it changes a standing epic's spec`
   - **Probe:** `phase-owner: bash /tmp\/logs\/hygiene\.(?:txt|json)/`

## Open questions

1. **Should sketch 2 be wording or a flag?** (a) The wording above. (b) A mode of `npm run hygiene` that prints each group's count, its files and the open stories that name them. **Recommendation:** (a), with **medium** confidence: a flag would have missed the overlap with `claims-not-follow.md`, which names no path, and the reading order is most of the saving.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; about 10 heredoc calls, none hung or timed out
OPT-101: not exercised, no parked handoff; the match is a look at earlier refills' commits (call 8)
OPT-152: not exercised, the pack has no *Machine stops* section, and both long gaps were checks running
OPT-154: not exercised, no lint fault of the story's own: the first `verify -- --changed` (54 s) failed only for want of `xstate`, and the second passed (58 s)
OPT-158: helped, after the full run the owner timed 18 test files with `test-times -- --alone` in the background, beside other work, before it wrote the `test-cost` story; 14 were within the budget
OPT-187: not exercised, the owner wrote a story for the slow tests and tuned none
OPT-190: not exercised, one timing script over the laws' parts ended within 18 s
OPT-195: not exercised, no list of examples sorted by hand; the match is a timing script and the script that wrote the stories
OPT-238: not exercised, no edit under `src/parse/`; the match is a read of `atn.ts`
OPT-243: not exercised, trigger not met: the one scratch script ended within 18 s
OPT-247: not exercised, trigger not met: one probe, for timing and not for a fault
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
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-161: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-228: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-232: not exercised, probe matched nothing
OPT-236: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-245: not exercised, probe matched nothing
OPT-246: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
