# Tips from prose-in-step-judge-intermediate-1

**Status:** IDEA, 2026-12-18, retro of `prose-in-step-judge-intermediate-1.md` (one phase in two launches, 32.8M weighted tokens, $90.60, critical path 71 minutes)

**Related:** `.claude/agents/worker.md`, `docs/meta/solver.md`, `scripts/hooks/context-threshold.mjs`

## Problem

### Token findings

1. **Leaves ran one small lookup per turn.** The token report flags 86 chains of three to six one-lookup turns across 21 of the 22 leaves, 3.2M weighted in all. Examples: C1 calls 63-70 and 72-75 (216k for three chains), C2 calls 37-45 and 71-75 (197k), C3 calls 14-18 and 53-62 (221k), C8 calls 48-57 (132k). Most of these lookups do not depend on each other: a `sed` of one file, an `awk` of another, a `parse.mjs` probe. Batched as parallel calls or one chained command, they would have cost about 1.2M, so about **1.8M** was avoidable. The `lookup-chain` nudge fires only in main sessions, so no leaf was told.
2. **The translation table had to be renumbered after the C11 wave.** The settle brief let parallel leaves take table numbers with gaps, which `solve-fns.test.ts` (`TABLE_ROWS`, "rows 1 to N with none missing") refuses. After the merge, the owner `afa3a88d` renumbered rows 78 to 81, raised `TABLE_ROWS` and confirmed three stamps again (my numbering, calls 127-141, at 190k to 200k context), about **120k weighted**. It should have cost about 20k: one numbering step at the merge. `docs/meta/solver.md` *Table* says "the next free number", which several leaves working at once cannot each take.

### Time findings

3. **The C11 wave's checks queued on the one heavy slot, and shell timeouts killed and restarted them.** Eight settling leaves started at 02:44. Each ran `engine-diff -- --diff` two to four times and a scoped verify, and every run waited on the parent checkout's `heavy.lock`. Six leaves also wrapped a check in a shell `timeout 170` or `timeout 175`: C11g call 46, C11f calls 70 and 72, C11h call 123, C11c call 137, C11b call 40, and C11e's `sweep --diff`. The shell timeout killed the check while it waited for the lock, and the rerun queued again (the report flags 6 `rerun ... after a pass`). On the critical path, the C11g leaf spent 21 minutes across four `engine-diff` calls (02:48 to 03:13), and only about 3.3 minutes of that was running. Its 03:00 call blocked for 11.2 minutes. Calls that blocked for more than 5 minutes let the leaves' 5-minute cache expire, so the next call wrote the context again: C11c call 139 (216k), C11h call 126 (211k), C11g call 93 (179k) and C11f call 72 (137k), against about 20k for a normal call. That is about **610k weighted** and about **10 critical-path minutes** avoidable. One diff after each leaf's last engine edit, with no killed run, would have cost about 8 minutes of queueing. The worker file's "(Bash timeout 175000 ms)" and "calls of at most 170 s" were read as a shell `timeout` around the check itself. The pack's *Phases* line shows only 1.8 minutes of heavy-lock waiting for these runs (see the follow-up).
4. **C11k settled on the engine side first, and a second leaf redid it on the page side.** The first C11k leaf (`a3d4dc5f`, 778k, 03:26 to about 03:49) followed the researcher's recommendation and wrote parser code. It stopped when it found that the change would alter what solver fixtures derive. Running `find.mjs` on `src` first would have shown those fixtures. The page-side leaf (`ade1f161`, 692k) then ran from 03:50 to 04:01, alone on the critical path. If the first leaf had stopped early, the page side could have run beside C11i and C11j. That is about **11 critical-path minutes** and about **500k weighted** avoidable. The owner's own C11k prompt also named a file that does not exist (`src/parse/body-stand-in.ts`).

## Sketch

1. **Worker lookup chains.** `chainDue` in `scripts/hooks/context-threshold.mjs` fires once per worker transcript, keyed by agent id, as the open opportunity already says. This run is that cause at a much larger scale.
   **Tier:** opportunity: worker-lookup-chains, about 1.8M weighted tokens per run with eight or more judging or settling leaves (medium confidence)
2. **Table numbers in a wave.** One sentence on *Table* in `docs/meta/solver.md`: the numbers run 1 to N with no gap (`solve-fns.test.ts`). Leaves that add rows at the same time each take a provisional number, and the owner numbers them once at the merge. Medium confidence.
   **Tier:** deferred: a later retro finds a phase owner renumbering translation-table rows after a wave of leaves
   **Probe:** `phase-owner: bash /TABLE_ROWS/` or `phase-owner: edit src/interpret/solve-fns.test.ts`
3. **Checks under a shell timeout, and repeated diffs.** In `.claude/agents/worker.md`, tighten the check bullet (the one with "Bash timeout 175000 ms") and the wait bullet ("calls of at most 170 s"). The 175 s goes in the Bash tool's `timeout` parameter, never in a shell `timeout` around `verify`, `engine-diff` or `sweep`: a shell timeout kills the check while it waits for the heavy lock or a test slot, and the rerun queues again. The 170 s limit is for the `until grep` wait loop alone. Add one clause: run `engine-diff -- --diff` once, after your last engine or row edit, not after each edit, because every run holds the machine's one heavy slot for about 100 s while the other leaves wait. These are two sentences in a worker agent file, about 4 changed lines. High confidence on the timeout clause, medium on the once-only clause, since a leaf that settles several differences may want a diff between them.
   **Tier:** unattended
   **Probe:** `worker: bash /\btimeout 1\d\d (npm run|node scripts\/find)/`
4. **Check fixtures before an engine-side change.** In `.claude/agents/worker.md` (line 45, the `find.mjs` bullet), add: before writing engine code that changes a reading, run `node scripts/find.mjs` over `src` for the forms it touches, so the solver fixtures and tests that derive them show before the code is written. Low to medium confidence: this happened to one leaf, and the researcher that recommended the engine side did not check fixtures either.
   **Tier:** deferred: a later retro finds another leaf that wrote engine code and then stopped on fixtures or tests that `find.mjs` would have listed
   **Probe:** `report /fixture/i`

## Open questions

- Sketch 3, once-only diff. One option is a worker sentence (as sketched). The other is a nudge that fires when a leaf runs a second `engine-diff -- --diff` with no edit to `src/` between the two. **Recommendation:** the sentence, since the rerun cases here came from shell timeouts rather than repeated diffs with no edit in between (medium confidence).
- Sketch 1. The worker nudge waits on the user's call on the `regressed` OPT-065, and OPT-071 is promoted below. **Recommendation:** decide both together, one `chainDue` that fires once per transcript in workers and once again in owners after a later chain (medium confidence).

## Ledger watch

OPT-011: not exercised, the probe matched owner loops over `$p` and `$i`, but no phase-owner Bash call ran to its timeout and both owners exited right after their reports
OPT-024: helped, C11c ran `npm test -- src/closed-words.test.ts` right after each of its two `data/closed-words.csv` edits (calls 139, 142)
OPT-025: not exercised, C7 and C8 grepped `verify-last.log` to filter out the expected no-verdict lines; no leaf searched for a no-verdict sentence
OPT-040: no effect, C11e ran `sweep --diff` with no `--save`, and the diff computed the fork's counts itself (about 2 minutes); its one rerun came from a shell `timeout 170`, not from a save
OPT-046: not exercised, no verify output in the 22 leaves named an unbaselined job
OPT-051: helped, 26 `diagnose-background` fires (24 in leaves, 2 in owners); the calls after them were `until grep` waits or `engine-diff -- --wait`, and no backgrounded check was started again; no heredoc ran to its timeout
OPT-065: no effect, 2 `lookup-chain` fires: `aad391b9` made no later chain, but `afa3a88d` chained again at calls 27-32 (105k) and 88-91 (97k)
OPT-068: helped, 26 wait loops in 16 leaves; those whose line came ended within a poll (C7 87 s, C11j 29 s, C11d 15 s), and the full 170 s loops were waiting on a check still queued on the heavy lock
OPT-071: promote, `afa3a88d`'s one-lookup chains after its `lookup-chain` fire cost 202k (calls 27-32 and 88-91), past the 50k trigger
OPT-085: not exercised, the owners started 8 leaves at a leaf cap of 8, and then 3 and 1 after the earlier wave ended; no start went past the cap
OPT-089: helped, `unit-worktree merge` picked one commit for each leaf in both owners' merges with no `cherry-pick --abort` (C11g's import conflict in `read.ts` was resolved and continued); `remove` then wrongly refused C11e (see the follow-up), and the owner checked HEAD by grep before `--force`
OPT-092: not exercised, every leaf's `verify --changed` ran on a tree with edits
OPT-093: not exercised, the owner read its run's phase report but ran no `token-report --story` or triage
OPT-094: not exercised, its one fire was an advisory on the epic file for owner `aad391b9`, not a saved output; the owner then read all 158 lines with `limit`
OPT-097: not exercised, no owner started more leaves than the cap of 8
OPT-101: not exercised, no parked handoff; the owner's `git show` of the beginner story's handoff was for reusing its brief
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-105: not exercised, probe matched nothing
