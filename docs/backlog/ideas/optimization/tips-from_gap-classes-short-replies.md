# Tips from the run of gap-classes-short-replies

**Status:** IDEA, 2026-12-17

**Related:** `.claude/agents/phase-owner.md`, `scripts/hooks/context-threshold.mjs`, `docs/meta/procedures/conducting.md`, `scripts/hooks/nudge-read-before-edit.mjs`

The run cost $33.31 over four phases (6.6M weighted tokens, no subagents). Phases 1 to 3 ran on fable at `high`, and phase 4 on opus at `xhigh` (the user changed the story's effort between phases 3 and 4).

## Problem

1. **Phase 3 started C2's edits when the context warning came, and ran 52 more calls past it** (P3 `aca8d2ba`, calls 24-76). The `context-threshold` warning fired at 200k on call 24, the first edit of C2 (`cp read-reply.ts …` before rewriting it). The owner had spent its context settling C2's design (the level a reply is rebuilt at; calls 9 and 19 cost 175k and 121k of reasoning). It read the warning's *finish the cluster you are in* as covering a cluster it had only designed. It then built the first part of C2 at 200k to 326k context. Calls 24-76 cost 2.03M weighted, about 40k a call. A fresh phase that started C2 from a handoff with the design in its *Facts* would have spent about 150k getting going and about 15-20k a call, so about 1.1M in all. **Avoidable: about 900k weighted.** It also left the 26 *realized to gap* texts of `engine-diff` unexplained at 308k context, so phase 4 traced them.
2. **Phase 1 tried C1 with the readers of the value it moved left unmapped, then took it back out** (P1 `a344e414`, calls 32-62). C1 stops copying the act frame into each clause-join member. The map listed the files that write the frame (`scope.ts`, `boundaries.ts`, `frames.ts`) but none that read it from a member: `statementKind` and `forceOf` callers in `evaluate.ts`, `run.ts` and `src/game/host.ts`, plus `src/interpret/coverage.test.ts`. The owner started C1 at 141k context. Six tests failed at about 180k, and it saved the diff as a patch, restored the files and handed off. Phase 2 found those readers again with greps (calls 8-24) before landing C1. Phase 1's attempt cost 660k weighted and about 9 minutes on the critical path. The patch it left was worth perhaps 150k of that. **Avoidable: about 500k weighted and 8 minutes.** One grep of the frame's accessors at sizing would have shown that C1 did not fit the 60k left, so phase 1 would have handed off at its preflight.
3. **Phase 1 read `src/interpret/read-reply.ts` whole while mapping** (P1 call 12, 12k result carried for 57 calls: **81k weighted**). The phase never reached C2, the cluster that file belongs to. `phase-owner.md` already says *read no file whole until you edit it*. Phase 3 and phase 4 each read the file whole again when they edited it (99k and 53k), which was allowed. An `outline` plus one slice would have cost about 10k.
4. **Procedure miss** (P2 `a95fc138`, call 52, about 22k): the owner fetched `conducting.md#decision-classes` by hand before writing its handoff's decisions, because `own-phase` leaves the section out. This is under the threshold, but the pack lists it, so its fix is a tag.

## Sketch

1. **Say in the context warning that a cluster with no edit yet has not started.** In `warning()` of `scripts/hooks/context-threshold.mjs`, add a sentence: *A cluster you have designed but not yet edited is not started: put what you settled in the handoff's Facts and hand off now.* Tighten the matching sentence in `.claude/agents/phase-owner.md` (*Hand off at a cluster boundary*) in the same way. Update the hook's test for the new text. Confidence: medium.
   **Tier:** unattended
   **Probe:** `hook context-threshold`
2. **Map the readers of a value a cluster moves.** In `.claude/agents/phase-owner.md`, *Choosing your work*, widen the sentence about a spelling or form change: *A cluster that changes where a value is held (a frame no longer copied, a field moved) also lists every reader of it: one `grep -rn` of its accessors over `src` and `scripts`, tests included, before you size it.* Confidence: medium.
   **Tier:** unattended
   **Probe:** `phase-owner: report /taken back out|restored uncommitted|needed no edit/i`
3. **Nudge a phase owner's whole Read of a long source file before its first edit.** Add a new nudge-only hook beside `scripts/hooks/nudge-read-before-edit.mjs`. It fires once per agent, on a phase owner's Read with no `limit` of a file under `src/` or `scripts/` over about 6k tokens, while the owner has made no Edit or Write yet. It names `npm run -s outline` and a slice. Confidence: medium. A single read of 81k is close to the threshold, so make this only if the cause recurs.
   **Tier:** deferred: a later retro finds a phase owner's whole Read of a source file while mapping, carried for 50k weighted tokens or more, in a phase that does not edit it
   **Probe:** `phase-owner: report /read whole/i`
4. **Tag decision-classes for handoff edits.** In `docs/meta/procedures/conducting.md`, add `edits=docs/plans/active/*.md` to the `<!-- when: -->` tag of `#decision-classes`. The edit-time hook then delivers the section the first time an owner writes its handoff. Confidence: medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /procedure -- conducting#decision-classes/`

## Open questions

- **Sketch 1:** should a warning before a cluster's first edit mean hand off now? The other choice is to let the owner finish a cluster whose design it has already paid for, since that design is costly to write down. Handing off loses some reasoning but saves every later call's re-read at 200k or more. **Recommendation:** hand off, with the design in *Facts*. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the gaps after P2 and P3 (2.6 and 4.0 min) are the queue's gate, not a lingering owner
OPT-051: helped, diagnose-background fired 4 times (once per owner, the baseline verify moved to the background); P1 #27 and P2 #11 read the saved output's tail once with no rerun; no deny-stdin-read fire
OPT-065: no effect, lookup-chain fired once in each of 4 owners; P3 still made single-lookup turns after its fire at about call 34 (calls 48-50, about 104k; calls 63-66, about 112k)
OPT-071: promote, P3's one-lookup chains after its lookup-chain fire cost about 216k weighted (calls 48-50 and 63-66)
OPT-092: not exercised, no `verify --changed` ran on a clean tree; P1 #65 used `verify --since main` on its handoff-only tree
OPT-105: no effect, mean ratio 6.12 over 4 spans in 3 phases against 3.25; P3's C2 (ratio 4.2, read 64k, growth 270k) passed the 200k threshold at its first edit after being sized as fitting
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
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
