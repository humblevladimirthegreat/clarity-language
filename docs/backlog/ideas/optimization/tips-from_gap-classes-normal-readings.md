# Tips from the run of gap-classes-normal-readings

**Status:** IDEA, 2026-12-18.

**Related:** `src/grammar/expand-rows.test.ts`, `src/grammar/fixtures/expand-rows.jsonl`, `scripts/hooks/context-threshold.mjs`

The run took two phases, each a phase owner with no subagents: $14.88 and 5.3M weighted tokens over 57 minutes (P1 25 min, P2 32 min). It waited 0 minutes on the heavy lock. One token cause reaches 50k weighted tokens. The largest cost, one-lookup chains after the `lookup-chain` fire (P1 374k, P2 245k), is OPT-071's trigger, so it is judged under *Ledger watch* (`promote`) and not repeated here. No time cause reaches 5 critical-path minutes. P1's `verify -- --changed` run just before its full `verify` (1.4 min) and P2's second `sweep -- --texts denied:left` run (call 110, 1.6 min, only to save the output of call 109) are each under 2 minutes.

## Problem

1. **The `expand-rows` golden rewrites the whole file when one row changes.** In P2, `UPDATE_GOLDEN=1 npm test -- … src/grammar/expand-rows.test.ts` (call 60) wrote `src/grammar/fixtures/expand-rows.jsonl` again in the order the test builds its rows, so the diff showed every row moved. The owner then spent calls 61 to 65 finding the one row that changed (`sakeSlot`) with `git diff` greps and two Python scripts, and rebuilt the file from `HEAD` with only that row replaced. That came to about 108k weighted tokens at 171k to 175k of context. With a writer that keeps the golden's own order, the diff would have shown the one row and needed one `git diff` look, about 20k. So about 90k could have been saved, and the same cost comes back each time a run changes a row the golden holds.

## Sketch

1. In `src/grammar/expand-rows.test.ts`, have the `UPDATE_GOLDEN` branch (line 32) write each row back where the golden had it: rows found in the golden keep their place with their new content, new rows go at the end, and dropped rows are left out. The alternative is to sort both the written file and the comparison by row id, so the order no longer depends on how the rows were built. Either way, a one-row change gives a one-row diff. Confidence: high.
   **Tier:** needs-user: a change under `src/`
   **Probe:** `phase-owner: bash /UPDATE_GOLDEN=1[^|]*expand-rows/` or `worker: bash /UPDATE_GOLDEN=1[^|]*expand-rows/`

## Open questions

1. Keep the golden's own order, or sort it by row id? Keeping the order gives the smallest first diff, and the file needs no rewrite now. Sorting by id makes the file's order fixed for good, but its first rewrite moves every row once. **Recommendation:** keep the golden's order. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call in either owner ran to its timeout; the probe matched only `f=…` variables set in the same command and heredoc scripts, with no `tail -f` or `kill`; both owners ended right after their report (P1 call 104, P2 call 118)
OPT-051: helped, diagnose-background fired once in each owner at the start baseline (P1 19:20:04, P2 19:45:46, call 4); each went on with its work, with no poll, kill or rerun; 0 deny-stdin-read fires; none of the 30-odd heredoc calls ran to a timeout
OPT-065: no effect, lookup-chain fired in P1 at 19:20:47 (near call 10) and in P2 at 19:46:10 (near call 10); after the fire, P1 still made one-lookup chains costing 374k (calls 16-18, 34-36, 38-40, 41-44, 53-57) and P2 chains costing 245k (calls 42-45, 73-75, 82-85, 86-88)
OPT-071: promote, after their lookup-chain fire the phase owners' one-lookup chains cost P1 374k and P2 245k, over the 50k trigger; a second fire per session is outside the *Unattended* envelope, so it goes to the user, as in its earlier promotes
OPT-098: not exercised, no leaves; the probe matched only P1's report line naming the context threshold
OPT-105: no effect, mean ratio 2.19 over 2 spans in 2 phases (P1 C1 1.4, P2 C3 3.0) against CLUSTER_FACTOR 3.25; no owner split or handed off a cluster that would have fit (P1 handed off C2 at 260k of context)
OPT-109: no effect, size-before-reading fired in P1 at 19:23:35 (near call 29), and P1 made about 15 more code reads (calls 30-43) before `outline --cluster` (call 44); in P2 it fired at 19:47:16 (near call 25), and P2 edited C2 without sizing it and first ran `outline --cluster` at call 73
OPT-113: no effect, P1 ran `verify -- --changed` (call 97, 1.4 min) and then the full `verify` (call 100) with only a commit between; P2 ran no scoped verify before its full `verify` (call 113)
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

## Sizes

The story was sized 4 and ran in 2 phases. Phase 1's forecast (4 phases) matched that size, so the map missed too. It counted the map and the close as phases of their own, but the map shared phase 1 with C1, and C2, C3, C4 and the close all fit in phase 2.

- `gap-classes-realizer-writers`: 4 to 3. It is the same kind of work, a refactor threaded through engine call paths (the frame slots and the claim writer taking one set of writers). The ratio gives 2. It gets 3 because its Definition of Done adds work this story did not have: four realize cases and the nested-content `noRule` trips (27 on 2026-12-17), each needing its own look.
- `gap-classes-context-variants`: left at 3. A new variant generator and triage report in `src/round-trip/variants.ts` is not the work this story did.
- The open stories outside the epic: left alone. None threads a pass through interpreter or realizer call paths.
