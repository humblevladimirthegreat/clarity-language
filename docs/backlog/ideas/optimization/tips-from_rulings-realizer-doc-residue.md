# Tips from rulings-realizer-doc-residue

**Status:** IDEA, 2026-12-17 (retro of `rulings-realizer-doc-residue.md`, a queue run of 2 phases with 8 leaves in P1, 6.1M weighted tokens, $23.16)

**Related:** [settings.json](../../../../.claude/settings.json), [context-threshold.mjs](../../../../scripts/hooks/context-threshold.mjs), [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Problem

1. **Every phase owner and every leaf carried a second copy of `AGENTS.md`** (about 480k weighted tokens; it should cost nothing). The owners run as subagents of the driver session, and the leaves as subagents of the owners, so each one's cwd is the main checkout. Each agent's first Read under its own worktree added that worktree's `AGENTS.md` as a `hook_additional_context` attachment, the same text its system prompt already held.
   - P1 owner: about 16k tokens at call 27 (context 105k to 119k by call 29), carried over its last 33 API calls, about 85k. Its phase report names it ("a hook printed `AGENTS.md` whole").
   - P2 owner: the same at about call 10, about 75k.
   - The 8 leaves: about 8k each from their own `tmp/worktrees/rulings-realizer-doc-residue.C*/AGENTS.md`. The costs ran from about 20k (C9, which stopped early) to about 80k (C10, loaded at its 4th call and carried through 80 API calls), about 325k in all.
   - This is the open opportunity `worktree-agents-md-reloaded`. It is new that leaves in `tmp/worktrees/` load it too: earlier retros counted only owners, so a fix that excludes only `.claude/worktrees/*/AGENTS.md` would leave about two thirds of this run's cost in place.
2. **Leaves made one small lookup per turn** (about 490k weighted tokens in 18 chains; about 200k avoidable). The pack flags chains of 3 to 5 turns in 7 of the 8 leaves, at 50k to 130k context:
   - C10 (a3c75410): calls 4-7, 10-12, 15-17, 25-27 and 30-34, 141k
   - C7 (ab24e865): calls 6-8, 22-24, 32-35 and 45-48, 127k
   - C8 (a0b22a61): calls 11-15 and 25-27, 66k
   - C3 (ad90c0f2): calls 4-6, 11-14 and 21-23, 52k
   - C9 (a164944d): calls 10-14, 53k
   - C4 (a4bc0e0f): calls 7-9 and 10-13, 40k
   - C5 (ac35799e): calls 2-4, 9k

   Some turns trace code and depend on the one before (C10 30-34 follows `tokenize`, then `tryParseWithTables`, then `nestedKinds`). Others are independent, such as C7 45-48's greps of `frames.ts` and `src/grammar`, or C4 7-9's three greps for `linker`. Batched, about 60% of the cost would remain. This is the open opportunity `worker-lookup-chains`: the `lookup-chain` nudge fires only in main sessions and owners (`chainDue` in `scripts/hooks/context-threshold.mjs`), and no leaf got it.

No time finding. P1's 36 minutes went to the owner's preflight (9 min), 8 leaves at once (18.8 min, ending with C10, the largest), and the merge. P2 ran its one cluster alone in 14 minutes. Every gap over 2 minutes was a scoped or full verify that the work needed.

## Sketch

1. Keep the opportunity open, with this run's measure added. The fix that ends both copies is a `claudeMdExcludes` pattern in `.claude/settings.json` for `.claude/worktrees/*/AGENTS.md` and also `tmp/worktrees/*/AGENTS.md`. Launching the owners with the run worktree as their cwd (`scripts/lib/launch-requests.ts`) would not reach the leaves. Either is the user's, as the ledger says. Confidence high on the cause, medium that the exclude leaves a worktree's own `claude -p` session its copy.
   **Tier:** opportunity: worktree-agents-md-reloaded, about 480k weighted tokens per run with 2 driver-launched owners and 8 leaves
2. Keep the opportunity open, with this run's measure added. Its fix is to let `chainDue` in `scripts/hooks/context-threshold.mjs` fire once per worker transcript, keyed by agent id. It waits on the user's call on the `regressed` OPT-065. Confidence medium: in this run, perhaps 40% of the chained turns depended on the one before.
   **Tier:** opportunity: worker-lookup-chains, about 200k weighted tokens per run with 8 leaves

## Open questions

1. Sketch 1: settings exclude or launch cwd? Only the exclude reaches the leaves, which bore about two thirds of this run's copy. **Recommendation (medium):** the exclude, with both patterns, checked once in a `claude -p` session started inside a worktree to confirm it still loads that worktree's own `AGENTS.md`.

## Ledger watch

OPT-011: not exercised, the probe matched only loop variables set in the same command (`$c`, `$W`) and heredocs; no Bash call ran to its timeout, and both owners ended on their handbacks
OPT-051: no effect, 5 diagnose-background fires (both owners on their start baselines, C2 twice and C7 on a scoped verify), each followed by a wait on the task's output; no deny-stdin-read fire, and none of the workers' heredoc calls ran to its timeout
OPT-065: helped, one lookup-chain fire per owner early on (P1 at about call 24, P2 at about call 10); after them the pack flags no chain in P1 and one in P2 (calls 33 to 35, 3 turns, 43k)
OPT-068: helped, all 3 until-grep waits (C2 calls 57 and one later, C7 call 84) ended on the verify line, and none ran its 170 s
OPT-071: no effect, P2's one-lookup chain after its fire cost 43k (calls 33 to 35), under the 50k trigger; P1's owner did not chain
OPT-085: not exercised, the P1 owner started 8 leaves at the cap of 8 (`unit-cap`) and no further worker while they ran; no nudge-leaf-cap fire and no memory shortage
OPT-092: not exercised, every `verify --changed` (both owners and 7 leaves) ran on uncommitted work
OPT-097: not exercised, P1 started all 8 leaves in one wave at the cap of 8, so no later wave ran
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-105: not exercised, probe matched nothing
