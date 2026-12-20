# Tips from the run of design-search-audit

**Status:** IDEA, 2026-12-20 (retro of `design-search-audit.md`).

The run took two phases, $10.48, 3.5M weighted tokens and 41 min (P1 29 min, P2 12 min), at the story's size of 2. One cause qualifies. The others stay under the bar: P1's mapping reads of `scripts/design-search.ts` and `cost.ts` whole (calls 10 and 12, about 66k carry, of which about 33k was avoidable since `design-search.ts` was P2's C4 and P2 read it again), P2's chain at calls 20-23 (61k), and the three probe-and-fix rounds on the exceptions pass, which were design work.

## Problem

1. **An owner that is a subagent did its own cluster only after its foreground leaves returned, at high context** (tokens and time). P1's owner (a296547b) runs as a subagent of the driver, so it starts its leaves in the foreground (`conducting.md#quiet-verification`) and can do nothing while they run. It started C2 and C3 in one message (calls 30-31, context 143k), then sat for 12.3 min until both returned, and only then built C1, the exceptions pass (calls 35-56, 19:46 to 19:53). C1 shared no edited file with C2 or C3: it edited `cost.ts`, which C3 only imported. The leaf cap was 8 and two leaves ran.
   - **Time:** about 7 to 8 min on the critical path. Run as a third leaf, C1 would have finished inside C2's 12 min.
   - **Tokens:** C1's 21 calls ran at 157k to 201k context and cost about 615k weighted. A fresh leaf at about 15k to 70k would have cost about 200k, so about 400k was avoidable. It also took the owner to 200k, which pushed C4 to phase 2.
   - **Recurs:** the same cause is in `tips-from_doc-tools-and-hook-fixes.md` (6.5 min), `tips-from_engine-follow-ups-2026-12-16.md`, `tips-from_phase-cap-cut.md` (8.6 min) and `tips-from_tooling-follow-ups-2026-12-17.md`. Each was tiered `needs-user` as spending, and none has a ledger entry or an opportunity key. The unattended sentence in `tips-from_engine-follow-ups-2026-12-16.md` (keep at most one cluster for yourself) would not have helped here, since the owner kept exactly one.

## Sketch

1. **Under the driver, hand the owner's own cluster to a leaf in the same message as the others** whenever it shares no edited file with them. The owner keeps the merges, the generators, the phase's checks and the handoff. This goes in `.claude/agents/phase-owner.md`, on the *Driver worktree* bullet, and in `docs/meta/procedures/conducting.md#running-with-subagents`. Or add a wait the owner can block on, so it can work while background leaves run (see the open question). Confidence medium. This tier records the cause under a key, so its total across retros reaches the user.
   **Tier:** opportunity: owner-cluster-behind-foreground-leaves, about 7 critical-path minutes and 400k weighted tokens per run whose subagent owner keeps a cluster beside foreground leaves

## Open questions

1. **More leaves, or a way to work while they run?** One option is to hand the owner's cluster to a leaf. That needs no new tooling, but the leaf reads the cluster's files again, and the owner had already read slices of `cost.ts`. The other is to start leaves with `run_in_background` and then block on a `unit-worktree -- wait <IDs>` that returns when their reports are in. That keeps the owner's own reasoning on the cluster, but it touches runner-side waiting. **Recommendation:** the leaf hand-off, since it needs no machinery and also cuts the owner's context growth. Confidence medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; both owners are driver subagents, with no process exit to time
OPT-051: not exercised, 16 heredoc commands ran (3 in leaves, 13 in owners), none timed out, and neither `deny-stdin-read` nor `diagnose-background` fired
OPT-065: helped, it fired once per owner after the opening (P1 near call 15, P2 after the 61k chain at calls 20-23); no one-lookup chain was flagged in either owner after the fire, and P1's later lookups came as chained commands (calls 35, 36, 38, 39)
OPT-071: not exercised, trigger not met: 0k of owner one-lookup chains after either fire, against the 50k trigger
OPT-085: not exercised, trigger not met: 2 leaves ran at once against a cap of 8
OPT-094: helped, 1 fire, at P1 call 3 on a saved procedure output; the owner then read it once with `limit` 180 (call 4, 9k) and did not reread it
OPT-118: helped, 9 test-file edits (5 to `gaps.test.ts` and 2 to `structural.test.ts` in leaves, 2 in owners); no scoped verify failed the cite-backlog lint or `epic-folders.test.ts`
OPT-122: helped, both fires came after the opening (P1 near call 15, P2 at call 23), not at call 3; no chain cost followed either
OPT-123: not exercised, trigger not met: P1 was past 150k from call 32 on, but its lookups were chained commands, with no run of 10 one-search turns
OPT-024: not exercised, probe matched nothing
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
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
