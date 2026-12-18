# Tips from rulings-realizer-labels

**Status:** IDEA, 2026-12-18, the retro of `rulings-realizer-labels.md` (2 phases, $14.88, 5.2M weighted).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), [context-threshold.mjs](../../../../scripts/hooks/context-threshold.mjs)

## Problem

1. **Phase 1's map explored the leaves' clusters, then carried that past the context warning.** Before its first commit, the P1 owner (`aac3c75d`) went into C2 and C3: it read `src/realize/numbers.ts` whole (call 20, 66k carry), broke down the variants gap log (calls 13-16), probed number stems (21-26), and searched `details.ts`, `lists.ts` and the `NAME[` path (33-48). Those calls cost about 550k weighted, and the preflight commit came at 195k context (call 57). The owner then built C1 and merged the leaves with that context, through call 89 at 269k. The context hook had fired by then. Both clusters went to leaves, which read the same files again: *Shared reads* gives 10 files the owner read first, with 272k carry. Three of the owner's lookup chains (calls 43-45, 49-51 and 61-63, 214k together) were part of this work. The rule is already in `phase-owner.md` (*Choosing your work*, *Hand off leaves*: "read no file whole until you edit it", "decide which clusters go to leaves … before you read any of their bodies"), but nothing reminds the owner of it while it maps. Avoidable: about 450k in the reads and probes, plus about 350k for carrying about 100k of extra context through calls 54-89. A map built from `grep` and `outline --cluster` would have cost about 200k.
2. **Both leaves built a "before" gap log again.** Leaf C2 (`a3346662`, calls 61-64) and leaf C3 (`af1697ef`, calls 56-59) each saved their edits, reverted them, reran `round-trip -- --variants --all-gaps`, and put the edits back, to get a per-key diff. The owner had run that same pass at its call 13, but neither brief gave its path. Avoidable: about 130k weighted, plus a few minutes inside each leaf, both running beside each other. It should have cost one `diff` against a log the brief named.

There is no time finding. The 16.2-minute gap in P1 was the owner waiting on its two leaves, which ran side by side. P2 waited 1.1 minutes on the heavy lock, and its `verify --since main` rerun after a full verify cost about 2 minutes. Both are under the threshold.

## Sketch

1. **A map-context nudge.** In `scripts/hooks/context-threshold.mjs`, add a nudge for a phase owner that has made no `git commit` yet. The first time its context passes 100k, tell it once: "your map is at Nk before your first commit: size the clusters you have not started from `grep` and `outline --cluster`, and leave their bodies to the leaf or the phase that edits them (`phase-owner.md`, *Choosing your work*)". Log it as `map-context`, kind `nudge`, add a test, and never deny. The rule stays where it is; the hook only delivers it while the owner maps. Confidence medium.
   **Tier:** `unattended`
   **Probe:** `hook map-context`
2. **Name the before log in a leaf's brief.** In `.claude/agents/phase-owner.md`, *Hand off leaves*, after "A slice you have already read goes into the leaf's brief", add: "So does a before log you ran, such as `round-trip -- --variants --all-gaps`'s: copy it to `tmp/scratch/` under the run worktree and name its path, or a leaf reverts its edits to build it again." Confidence medium.
   **Tier:** `unattended`
   **Probe:** `worker: bash /--all-gaps/`

## Open questions

1. **Which carrier for sketch 1.** The options are the context nudge before the first commit (sketch 1), or a wider `guard-long-read` owner nudge that also covers a whole Read of a long `src/` file. The Read nudge would have caught only call 20 (66k of carry). Most of the cost came from greps, `sed` slices and probes. **Recommendation:** the context nudge, at 100k. Confidence medium. Raise the threshold if later retros show owners reaching 100k on a map that was needed.

## Ledger watch

- OPT-011: not exercised, no phase-owner Bash call ran to its timeout; the probe matched only `$` variables in heredocs and loops
- OPT-051: not exercised, the 2 `diagnose-background` fires were on the owners' `verify --baseline` calls (P1, P2); no heredoc call hung and no `deny-stdin-read` fired
- OPT-065: no effect, `lookup-chain` fired at about call 8 of P1's owner, and its one-lookup chains still cost 259k after it (4 chains, calls 33-63); P2's owner had no chain after its fire
- OPT-071: promote, after its `lookup-chain` fire P1's owner ran three one-lookup chains of 50k or more (calls 43-45 70k, 49-51 58k, 61-63 86k)
- OPT-085: not exercised, phase 1 started only 2 leaves, under the cap, and `nudge-leaf-cap` did not fire
- OPT-092: not exercised, every `verify --changed` (P1 owner call 72, the C2 and C3 leaves) ran on uncommitted edits, never on a clean tree
- OPT-105: helped, mean ratio 3.52 over 3 spans in 2 phases, beside 3.25; no owner split a cluster that would have fit, and P1's handoff came from its map, not from a cluster that was sized too small
- OPT-024: not exercised, probe matched nothing
- OPT-025: not exercised, probe matched nothing
- OPT-026: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-055: not exercised, probe matched nothing
- OPT-059: not exercised, probe matched nothing
- OPT-060: not exercised, probe matched nothing
- OPT-062: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-068: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-074: not exercised, probe matched nothing
- OPT-075: not exercised, probe matched nothing
- OPT-080: not exercised, probe matched nothing
- OPT-081: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-083: not exercised, probe matched nothing
- OPT-084: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-089: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-093: not exercised, probe matched nothing
- OPT-094: not exercised, probe matched nothing
- OPT-095: not exercised, probe matched nothing
- OPT-096: not exercised, probe matched nothing
- OPT-097: not exercised, probe matched nothing
- OPT-098: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-101: not exercised, probe matched nothing
- OPT-103: not exercised, probe matched nothing
- OPT-104: not exercised, probe matched nothing
- OPT-106: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
