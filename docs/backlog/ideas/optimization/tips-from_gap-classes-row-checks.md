# Tips from the run of gap-classes-row-checks

**Status:** IDEA, 2026-12-17

**Related:** `.claude/agents/worker.md`, `docs/meta/procedures/conducting.md`, `scripts/grammar-rows.ts`, `scripts/hooks/context-threshold.mjs`, `scripts/verify.ts`

The run: 5 phases, 7 leaves, 11.4M weighted tokens, $33.03, effort `xhigh` (fitted: grammar row changes with their parser and pages).

## Problem

Token findings:

1. **Leaves' foreground scoped verify ran past the 5-minute prompt cache.** In P2 the owner's three briefs said "each long check in its own Bash call, with a 600000 ms timeout", which is the owner's own rule (`conducting.md` line 76), not the worker's (`worker.md` asks for 175000 ms). So the C3, C4 and C5 leaves ran `verify -- --changed` in the foreground for 6.1, 5.4 and 5.9 minutes, their prompt caches expired, and the next call wrote the whole context again: C3 call 62 cost 160k, C4 call 28 71k, C5 call 83 141k, 372k in all. In P4, whose briefs named no timeout, the four leaves used 175000 ms, the call moved to the background, they waited with the 170 s `until grep` loop, and the call after cost 9k to 12k. Should have cost about 35k; about 335k avoidable.
2. **The run worktree's `AGENTS.md` loaded again as nested memory** in every phase owner (P1 twice, P4 measured it at about 10k), carried to each phase's end over 45 to 80 calls: about 300k weighted (estimated from about 10k a load, 6 loads). The open opportunity `worktree-agents-md-reloaded`, seen again.
3. **Worker lookup chains.** One small lookup per turn: C5 calls 9-15, 17-20, 51-54, 59-63 (198k); C3 calls 6-8, 18-23, 26-30 (105k); C2N, C4, C6H, C6K, C6M about 96k more. About 400k flagged; batched, about 130k. The open opportunity `worker-lookup-chains`, seen again.
4. **Owners gather the stale stamp ids by hand.** `grammar-rows --render` writes each stale stamp's `confirm:` line to `tmp/logs/grammar-rows-stamps.txt`, but nothing prints the ids as one list for `--confirm`. P2 calls 80-81 grepped the verify log for them (41k); P4 calls 40-42 read `--help`, ran `--render` and printed the whole 8k-token stamps file (86k with its carry); P5 calls 51-53 read `--help` twice and ran `--render` (about 50k). About 180k; one call each would have cost about 60k.
5. **Leaves triage an expected stale-block FAIL.** After a scoped verify that failed only on stale generated blocks (which `worker.md` already counts as expected), leaves spent 3 to 5 calls in `verify-last.log` to learn that nothing else failed: C2N calls 39-43 (64k), C6K 41-43 (30k), C6H 29-30 (21k), C4 29-30 (16k). About 130k; about 40k if verify's tail said so.

No time finding: the heavy-lock waits (5.2 minutes in P3 to P5) come from stories running at once, and the 15-minute slot hand-back before phase 3 is the queue's `parallel` setting.

## Sketch

1. **Worker check timeout.** In `.claude/agents/worker.md`, replace the scoped-check line's "(Bash timeout 175000 ms)" and the third rule's "as a subagent's Bash call always is after 180 s, whatever timeout it asks for" with: use a Bash timeout of 175000 ms for every check even when the prompt names a longer one, since a foreground call past 5 minutes lets the prompt cache expire and the next call writes the whole context again. In `conducting.md` line 76, add that a leaf's brief names no Bash timeout for its checks, since `worker.md` sets one. Confidence high.
   **Tier:** unattended
   **Probe:** `worker: bash /verify -- --changed/`
2. **AGENTS.md reload.** As the ledger's fix size says, either a `claudeMdExcludes` pattern for `.claude/worktrees/*/AGENTS.md` or launching the driver's owners with the run worktree as their cwd. Confidence medium on the cause, low on which fix works.
   **Tier:** opportunity: worktree-agents-md-reloaded, about 300k weighted tokens per run
3. **Worker lookup chains.** `chainDue` in `scripts/hooks/context-threshold.mjs` fires once per worker transcript as well, keyed by agent id. Confidence medium.
   **Tier:** opportunity: worker-lookup-chains, about 270k weighted tokens per run
4. **A stale-stamp id list.** In `scripts/grammar-rows.ts`, a `--stale-stamps` flag that prints the `PAGE#ID` of each block whose stamp no longer matches its rows, on one line, ready to paste after `--confirm`; the stale-stamps header line (about line 765) names the flag. The owner still reads each section before confirming it. Confidence medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /grammar-rows-stamps|grammar-rows -- --(help|render)|--stale-stamps/`
5. **Expected-only FAIL in verify's tail.** When a scoped verify's only new lines are stale generated blocks (read-by, grammar-rows, cheat-sheet), its last line says so and names the `--write` the owner runs after the merge, so a leaf stops at its `tail`. It changes the verify output that the runner's gate and the hooks read. Confidence low.
   **Tier:** opportunity: leaf-verify-stale-block-triage, about 90k weighted tokens per run

## Open questions

- **Worker timeout: hook or sentence?** A PreToolUse nudge on a worker's Bash call that runs a check with a timeout over 180000 ms would catch every brief that carries one, but nothing like it exists yet; the sentence in `worker.md` and `conducting.md` costs nothing per run. **Recommendation:** the sentences first, and a hook only if a later retro finds a leaf over 5 minutes again (high).

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout on an empty variable; the owners run as subagents, with no process exit to time
OPT-025: not exercised, the leaves' `verify-last.log` reads (C2N, C4, C6H, C6K) looked for stale grammar-rows blocks, not a `no verdict` sentence
OPT-046: not exercised, no unbaselined-keys note; the leaves searched the log for stale blocks
OPT-051: helped, 9 `diagnose-background` fires (5 on the owners' background baselines, 4 on the P4 leaves' scoped verifies moved to the background), each leaf then waited with one 170 s loop and did not rerun; no `deny-stdin-read` fire
OPT-065: no effect, `lookup-chain` fired once per owner early in each phase, and one-lookup chains still came after it: P1 calls 37-39 (56k), P2 33-35 (40k) and 56-59 (60k), P5 51-54 (51k)
OPT-071: promote, after the fire P1 (56k), P2 (60k) and P5 (51k) each had a one-lookup chain of 50k weighted or more
OPT-085: not exercised, the owners started their leaves in the foreground within the cap of 8 (3 in P2, 4 in P4)
OPT-092: not exercised, every `verify -- --changed` ran on a dirty tree or with `--since HEAD~N`
OPT-097: not exercised, each phase started all its leaves in one wave
OPT-101: not exercised, no phase parked; the `docs/plans/active` reads were the P3 owner rebuilding its own handoff from `git show`
OPT-105: no effect, mean ratio 2.69 over 5 spans in 4 phases against 3.25; P3 still passed the threshold inside C1 (ratio 2.4, 171k of growth)
OPT-068: helped, the 4 P4 leaves each waited for the scoped verify with the 170 s loop and read its line with no rerun; the call after cost 9k to 12k, against 71k to 160k for the P2 leaves' foreground verifies
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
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
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
