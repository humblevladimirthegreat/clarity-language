# Tips from the run of phase-cap-cut

**Status:** IDEA, 2026-12-18.

The run took two phases, $13.61, 4.8M weighted tokens and 50 min (P1 34 min, P2 16 min, with no heavy-lock wait). Most of the avoidable cost came from P1's preflight, which built the work map one lookup per turn inside the owner's own growing context.

## Problem

1. **P1 built its map one lookup per turn in its own context and read the bodies of C3's files, then handed C3 off; P2 researched them again** (owner a084f7c8, calls 8-52; owner a3eafa5e, calls 9-32). Before its first edit the P1 owner made about 45 single-lookup turns at 46k to 188k of context, at about 1.0M weighted in total and about 13 min. Many of them were reads of C3's bodies: `run-queue-phases.ts` 1-260 (call 10, 53k carry), `run-queue.test.ts` (calls 19-20, 33k), `backlog-commands.ts` and the staged priority (calls 23, 26-29, about 60k), and `run-queue-world.ts` (calls 21-22). `lookup-chain` fired at about call 24, and the chain went on through call 52 (the flagged chain at calls 43-45 cost 64k). The map left too little context for C3, so C3 went to P2. P2 read the same ground again: `run-queue-phases.ts` whole and the staged priority's store path (calls 9-32, about 480k at 56k to 137k of context). `phase-owner.md` already sends a read-only search to `Explore`, and OPT-061 (kept) says to size a cluster you may not finish from `grep` and `outline --cluster` alone. This owner followed neither. A map built from `outline --cluster` and `grep`, plus one or two `Explore` questions sent in one message ("how does a story's priority get staged and written", "where does the runner read a phase's report and merge"), would have cost about 300k and left the owner near 80k at its first edit. Avoidable: about 800k weighted (P1 about 600k, P2 about 200k), and P2's restart if C3 had then fit.
2. **P2 read `run-queue-phases.ts` whole when the handoff named the ranges it needed** (owner a3eafa5e, call 9: 16k result, 134k carry). The handoff's `Clusters left` gave C3's six ranges in that file (48-182, 192-207, 251-258, 361-411, 413-430, 553-571), about 5k tokens, or about 40k of carry. `conducting.md` tells a later phase to read only named ranges when it resumes a parked preflight (`#resuming`), but not when it takes over from an ordinary `HANDOFF`. Avoidable: about 90k weighted.
3. **The P1 owner sat idle for 8.6 min on three foreground leaves and only afterwards did its own C5 docs** (owner a084f7c8, calls 84-86, then calls 91-111). C5 (`conducting.md`, `phase-owner.md`) shared no file with C1, C2 or C4. The owner is a subagent of the driver session, so it has to start its leaves in the foreground and is blocked while they run. About 8 critical-path minutes of the C5 edits, and their checks, could have run alongside the leaves. `tips-from_doc-tools-and-hook-fixes.md` found the same cause, at 6.5 min.

## Sketch

1. **Make the `lookup-chain` nudge name the `Explore` route and the sizing rule.** In `scripts/hooks/context-threshold.mjs`, add a sentence to `CHAIN_TEXT`: "A question that takes more than two dependent lookups (how a value flows through several files) goes to an `Explore` subagent, several in one message; size a cluster you may not finish this phase from `grep` and `outline --cluster`, without reading its bodies." Update `scripts/hooks/context-threshold.test.ts` if it pins the text. This changes the wording of an existing once-per-agent advisory nudge, which is the first carrier that can hold the fix. Confidence: medium.
   **Tier:** `unattended`
   **Probe:** `hook lookup-chain`
2. **A later phase reads the ranges `Clusters left` names.** In `docs/meta/procedures/conducting.md`, line 51 (**A later phase**), change "the files of its own clusters" to "the line ranges `Clusters left` names for its own clusters (the whole file only where it names none)". This is procedure wording about how an agent reads. Confidence: medium.
   **Tier:** `unattended`
   **Probe:** `phase-owner: read docs/plans/active/*.md` or `phase-owner: bash /docs\/plans\/active\//`
3. **When an owner that is a subagent starts leaves, it hands them a docs cluster that shares none of their files.** This is the sketch in `tips-from_doc-tools-and-hook-fixes.md` (`conducting.md`, the paragraph that begins "An owner that runs as a subagent of the driver session"). This run is the second retro to find the cause. Confidence: medium.
   **Tier:** `needs-user: changes how many workers a phase runs at once (spending)`
   **Probe:** `phase-owner: bash /unit-worktree -- add/`

## Open questions

- **Fix 1's shape.** The nudge fired at call 24, and the owner made about 28 more single lookups after it. Changing the wording alone may not stop that. The other option is a new once-per-agent nudge, `preflight-reads`, that fires when a phase owner passes about 120k of context before its first Edit or Write and names `Explore` and `outline --cluster`. **Recommendation:** change the wording first, and add the preflight nudge only if a later retro finds a preflight above 150k after a `lookup-chain` fire (medium).
- **OPT-094's harm.** Its deny hit a phase owner, a subagent of the driver, that needed the whole saved answer (the `own-phase` procedure). A refinement that leaves out the `phase-owner` agent type would keep the guard for workers. **Recommendation:** refine rather than drop the guard (medium).

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched `for c in C1 C2 C4` loops and heredoc edit scripts that set their own variables
OPT-051: no effect, diagnose-background fired 5 times (the start baseline in both owners, and each of the 3 workers' `verify --changed` moved to the background), each followed by an ordinary wait; 0 deny-stdin-read fires and no heredoc call ran to a timeout
OPT-059: helped, after P1's verify failed a `lint meta docs` key on `phase-owner.md`, the owner checked its rewording with `lint:meta-docs` (call 110) rather than a second verify, and the closing `verify --since main` passed (call 114)
OPT-065: no effect, lookup-chain fired once on each owner; P1 kept making single lookups through call 52 (chain at calls 43-45, 64k), and P2 through calls 17-32
OPT-068: helped, all three workers' (C1, C2, C4) `until grep` loops ended on the verify's line, about 3 min after each verify started (the heavy run took 3 min), with no loop running to its 170 s cap
OPT-071: promote, P1's single-lookup chain at calls 43-45 cost 64k weighted after its lookup-chain fire at about call 24, over the 50k trigger
OPT-085: not exercised, P1 started its three workers in one message after `unit-cap` (call 57), and no leaf started while others ran beyond the cap
OPT-092: not exercised, every `verify --changed` (P1 call 101, P2 calls 60 and 88, workers C1, C2 and C4) ran on uncommitted work
OPT-094: harm, guard-long-read refused P2's whole Read of its saved `own-phase` output (call 3), which the owner needed whole; it read it again with `limit` 245 (call 4, 11k), costing one turn (about 6k)
OPT-101: not exercised, no preflight parked; P1's preflight, which did not park, still searched `git log` and `docs/plans/active/` for an earlier handoff (calls 13-15, about 33k), which falls outside the sentence's scope
OPT-105: harm, mean ratio 1.49 over 5 spans in 2 phases (P1 C3 0.6, C1 3.1, C5 1.0; P2 C3 2.3, C5 0.4), well under 3.25 for the second exercised run in a row (gap-classes-member-claims 1.70), which is the entry's Harm line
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
