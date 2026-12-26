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
