# Tips from the run of rulings-roles-intention

**Status:** IDEA, 2026-12-15 (retro of `rulings-roles-intention.md`)

**Related:** [session-builds.md](../../../meta/procedures/session-builds.md), [planning.md](../../../meta/procedures/planning.md), [conducting.md](../../../meta/procedures/conducting.md)

The run cost $22.62 and 8.5M weighted tokens. A session build (`77d27936`, 42 min, 6.41M) did items 1–10 and decision 9. The user stopped it and it rewrote the story. The queue then ran P1 (`97333f5f`, decisions 6 and 7, 19 min, 1.69M), a rebase (`78a7c97c`, 1 min), and P2 (`92ce8620`, the landing, 8 min, 305k).

## Problem

**Tokens**

1. **The session build looked things up one call per turn at 150–360k context.** By design it has no context hook and does not stop as its context grows (`session-builds.md#building`). Its context rose from 46k to 359k by call ~165 before a compaction. Of its 153 exploration calls (3.89M weighted), 91 ran at 150k context or more and cost 2.9M: about 30–45k each, almost all of it the context read again. Examples are calls 36–52 (decision investigation), 80–104 (C1), 107–160 (C2 and decision 6). The `lookup-chain` hook fired once, at call ~10 (15:17). After that the pack flags 11 one-lookup chains in this transcript worth 621k (calls 40–43, 47–50, 71–73, 83–85, 109–111, 118–120, 131–133, 187–191, 208–210, 214–216, 222–224). If independent lookups had gone into one call, and each multi-step code question (such as *how the reader places an `/h/` frame*, calls 108–160) had gone to an `Explore` subagent at ~30k context, this would have cost about 1.2M. **Avoidable: ~1.7M weighted.**
2. **Procedure sections the stage loads left out, so they were found by hand.** P2 calls 18–20 (~36k) grepped the epics and `backlog.md` for the *Decided by agent* entry format, which `conducting.md#settling-a-decision` gives but the `land-story` stage leaves out. The session build loaded `#decision-classes` by id (call 43, 29k at 166k context) and grepped `#open-decisions` (call 229, 19k). Total ~84k. Had the stage delivered them, it would have been ~30k. **Avoidable: ~55k.**

**Time**

3. **The landing ran as a phase of its own.** The rewritten story says *decisions 6 and 7 in one phase; the close (`find.mjs`, `engine-diff`, the build, the landing) in the next.* P1 still ran the whole close itself: `engine-diff --diff` and the full verify both passed (calls 83–87). It then handed off only because "the story plans the landing for the next phase" (call 88), with ~30k context left. P2 and its rebase then took 9 min on the critical path (P2 8 min, the merger 1 min). That included a fresh `--baseline --harness` (a 2.5 min wait, call 15) only so P2's one full verify had something to compare against (the P2 report says so). If P1 had landed, it would have needed a rebase check, the epic Status edit and the `git rm`: about 2 min. **Avoidable: ~7 min of critical path.** Tokens come out about even: P2 plus the merger was 394k, and landing at P1's ~170k context would cost about as much.

## Sketch

1. **`docs/meta/procedures/session-builds.md`, *Building*, the *No hand-off* bullet:** add one sentence after "Do not stop at a cluster boundary because the context has grown". Since the context keeps growing, each lookup turn reads all of it again. So past about 150k, put independent lookups in one call, and send any question that needs more than two dependent lookups to an `Explore` subagent that returns the lines that answer it. The re-armed `lookup-chain` nudge (OPT-071, promoted below) covers the chains. This sentence covers the rest, at the context sizes only a session build reaches. Confidence **medium**.
   **Tier:** unattended
   **Probe:** `bash /procedure -- session-builds/`
2. **`docs/meta/procedures/conducting.md`, `#settling-a-decision`:** add `land-story` to its `<!-- when: task=settle-decision -->` tag. A landing phase moves the handoff's *Decided by agent* entries and needs their shape. Confidence **medium**.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /Decided by agent/`
3. **`docs/meta/procedures/planning.md#phases` and `conducting.md#a-plan-that-lands`:** do not plan the close and the landing as a phase of their own. They belong to the last build phase. Add a rule: an owner whose phase has passed the close's checks (the full verify, `engine-diff --diff`) and has context for the landing steps lands the story, even when the story planned the landing for the next phase. Confidence **medium**.
   **Tier:** needs-user: it changes how stories are split into phases and lets an owner override the story's phase plan
   **Probe:** `report /landing for the next phase|only lands the story/i`

## Open questions

- **Sketch 3's shape.** (a) The last build phase lands, as sketched. (b) Keep landing phases, but let a phase that only lands skip the baseline when the previous handoff records a passing full verify, so its one full verify runs with no baseline to compare against. (b) is narrower, but it changes what a check compares against. **Recommendation:** (a), **medium**. It removes the phase, the rebase step and the baseline together, and P1 had already done the close's work.

## Ledger watch

OPT-011: not exercised, no phase owner's Bash call ran to its timeout; the matches were JS heredocs holding `${`
OPT-045: no effect, P1 owner ran `lint:cheat-sheet-print` 4 times with no edit between (calls 67–71, ~66k), piped through `tail`/`grep`, never saved a `--json` report
OPT-051: helped, 4 `diagnose-background` fires (session build 2, P1 1, P2 1), 0 `deny-stdin-read`; after the P2 fire on its moved baseline the owner carried on and waited with `verify --wait`, with no `ps` and no polling
OPT-065: no effect, `lookup-chain` fired early in each owner, yet one-lookup chains still cost 621k in the session build, 49k in P1 (calls 25–27) and 68k in P2 (calls 8–13, 18–20) after it
OPT-071: promote, trigger met: P2 owner's one-lookup chains after its fire cost 68k (P1 49k, session build 621k)
OPT-077: helped, 12 `procedure-at-edit` fires in P1 before its Bash edits of `docs/grammar/`; K1 and K2 each passed their page checks at the first scoped verify (calls 56, 81)
OPT-078: helped, P1 and the worker ran `lint:ageben` with `grammar-rows --prose` before their scoped verify; one scoped verify per grammar cluster passed the page checks
OPT-085: not exercised, one worker in the whole run
OPT-092: not exercised, every `verify --changed` (session build 105, 176; P1 56, 81; the worker) ran on uncommitted edits
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-064: not exercised, probe matched nothing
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
OPT-094: not exercised, probe matched nothing
