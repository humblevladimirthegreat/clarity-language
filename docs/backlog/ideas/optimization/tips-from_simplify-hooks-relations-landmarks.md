# Tips from the simplify-hooks-relations-landmarks run

**Status:** IDEA, 2026-12-11. Written by the retro of `simplify-hooks-relations-landmarks.md`, which `npm run run-queue` ran in four phases (20:52 to 23:09 UTC, $23.72, 8.9M weighted tokens): P1 1.19M, P2 1.79M, P3 3.87M, P4 1.93M with one `style-editor`, and a run-merger before P4. The pack's *Ledger triage* matched no session, so the watch lines below judge the entries whose probes the transcripts and the run worktree's `tmp/state/hook-fires.jsonl` do match (see `follow-ups.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), [conducting.md, bulk edits](../../../meta/procedures/conducting.md), [cluster-size.ts](../../../../scripts/lib/cluster-size.ts)

## Problem

Token findings:

1. **A respelling cluster sized from its own files, not from where the old spelling occurs.** The story respells a hook's plain `/b/` landmark as a `bl-` word. Its clusters were sized from the code and doc files they change, but the old spelling also sits in string literals of tests and fixtures across `src/find`, `src/interpret`, `src/game`, `src/english-helper`, `src/realize` and `src/spec` (the pack's *Areas*: 74 paths in areas the story did not declare). C3 was sized at 35k read and grew 225k (ratio 6.4 against `CLUSTER_FACTOR` 2.5), so P3 did the whole cluster in one phase: its calls 96 to 169 ran at 205k to 272k of context and cost 2.04M weighted. The context hook warned at 22:09 (about call 110), but the owner was mid-cluster. P3 found the remaining tests one grep at a time (calls 111 to 127 and 153 to 161), and its second full verify (4.6 min) caught tests the scoped verify had not covered. P2 hit the same cause: C2 grew past its plan (its *Inefficient* line), and the phase ended at 170k. If C3's test-and-fixture respell had been its own cluster in a fresh phase, those calls would have run at about 40k to 110k: about 0.8M, plus about 0.25M to start the phase. **About 1.0M weighted avoidable.**
2. **A hand-written respell regex ran over string literals without a dry run first.** In P3, `tmp/scratch/c3-respell.mjs` (calls 88 and 89) also changed English text ("or both", "in backticks"). The owner reverted it with `git checkout` (call 90), fixed the regex twice (calls 93 and 94) and ran it again (call 92), then re-checked the diff (call 95). Calls 89 to 95 cost 209k, plus 47k of carry from call 89's output. A dry run that printed the changed lines, and one read of a sample of them, would have cost about 60k. **About 190k weighted avoidable.**

Time findings:

3. **The gate reruns the tests and a verify that the owner's full verify had just passed** (open opportunity `gate-reruns-owner-verify`). After P1, P2 and P3, the queue's gate ran `npm run test` and `verify --since main`: 5.1, 4.1 and 12.4 min (`tmp/logs/queue/runner.log`). Each owner had ended with a passing full `npm run verify` (P1 call 69, P2 call 105, P3 calls 151 to 163). P3's gate test waited about 7.4 min of its 9.5 min for the heavy slot, which `proto-lean-git`'s `scripts/test.mjs` held. **Up to about 21.6 critical-path minutes.**

## Sketch

1. **Size a respelling cluster by where the old form occurs.** In `.claude/agents/phase-owner.md`, *Choosing your work*, tighten the sentence that sizes a cluster with `outline --cluster`: *A cluster that changes a spelling or a form also edits every file that holds the old one: list them with one `grep -rlE` over `src`, `scripts`, `data` and `docs`, tests and fixtures included, before you size it, and make their respell its own cluster when they are not the cluster's own files.* The existing *Split a cluster over about 100k* rule then applies to the real size. Confidence **medium**: P2 and P3 both overran this way, and the grep costs one call.
   **Tier:** unattended
   **Probe:** `phase-owner: report /grew (well )?past its (plan|size)|had not mapped|found late/i`
2. **Dry-run a pattern rewrite before it writes.** In `docs/meta/procedures/conducting.md`, add one clause after the bulk-edit paragraph's *Have the script assert that each anchor matches exactly once*: *a rewrite by pattern rather than anchor (a respell across string literals) gets a `--dry` mode that prints each changed line, and you read a sample before writing.* The same section already sends words found by parse through `find.mjs --map/--replace --write --tests`. Confidence **medium** for the clause, **low** on how often it recurs (one occurrence).
   **Tier:** deferred: a later retro finds another scripted rewrite that was reverted or rerun because it changed text it should not have
   **Probe:** `phase-owner: report /revert\w* .{0,40}(script|respell)|respell script|ran it again stricter/i`
3. **Gate reuse.** This is the same cause as the open opportunity, with no new fix shape.
   **Tier:** opportunity: gate-reruns-owner-verify, about 21.6 critical-path minutes per run (an upper bound, about 7.4 of it a heavy-slot wait behind another checkout)

## Open questions

- **`CLUSTER_FACTOR`** (`scripts/lib/cluster-size.ts`, 2.5). OPT-064's runs now hold 9 phases. Their span-weighted mean ratio is about 5.1, or about 4.0 without this run's C4, whose 24.0 comes from a span that read 0k. Options: raise the factor to 3.75, the most an unattended threshold move allows; or hold it until sketch 1 lands, since this run's spread (C1 2.0, C3 6.4, C5 1.2) is too wide for any one factor and C3's overrun is sketch 1's cause. **Recommendation:** hold, and judge it again once two runs have sized respelling clusters by grep (**low** confidence).

## Ledger watch

OPT-011: not exercised, its `kill` clause matched P2 call 45, which stopped a slow `find.mjs` loop (six queries, about 7 s each with stdin closed) with no empty file variable; no owner idled after its report
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, a queue run with no runner session
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-051: helped, 5 `diagnose-background` fires (each owner's start baseline, and P2's `find.mjs` loop at 21:27:55); after P2's fire the owner killed the loop in its next call (45); 0 `deny-stdin-read` fires and no heredoc call hit its timeout
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: no effect, P1 read slices of C3's `src/parse/hook-jobs.ts` while mapping (call 8, 3k, carry 21k) and was at 107k before C1's first edit, then handed off C2 and C3; P3 read `hook-jobs.ts` again whole (call 7, carry 66k)
OPT-062: not exercised, probe matched nothing
OPT-064: no verdict, mean ratio 8.40 over 4 spans in 3 phases (C1 2.0, C3 6.4, C5 1.2, C4 24.0 on a 0k read) against 2.5; 3 of the 4 spans are under half or over twice the mean, so the spread is the **Harm:** shape; runs recorded now hold 9 phases, span-weighted mean about 5.1 (about 4.0 without C4); see *Open questions*
OPT-065: no effect, `lookup-chain` fired once in each owner (P1 20:54, P2 21:18, P3 21:57, P4 22:45; the pack missed them, as `follow-ups.md` notes); later one-lookup chains still cost P3 159k (calls 65 to 69, 107 to 109, 144 to 146), P1 35k (calls 20 to 22) and P4 19k (calls 22 to 24); P2 made none
OPT-066: not exercised, probe matched nothing
OPT-067: not exercised, no interactive session; all its `lookup-chain` fires were in phase owners and the run-merger
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-070: helped, P4's `verify --changed` at 22:59 ran on a clean tree (113 s) and printed the nothing-checked line; the owner did not take the PASS as its verdict (its report says it checked nothing) and ran the full verify; the probe misses this case because no `--since` ran
OPT-071: promote, P3's one-lookup chains after its 21:57 `lookup-chain` fire cost 159k weighted (calls 65 to 69, 107 to 109, 144 to 146), over the 50k trigger
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
