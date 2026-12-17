# Tips from the run of rulings-sakes-restrictors

**Status:** IDEA, 2026-12-16.

The run had four phases with one phase owner each and one subagent (P4's style-editor): $25.91, 4.7M weighted tokens, 63 min of phases, with no wait on the heavy lock. Its six gaps over 2 min each followed a scoped or full `verify`, so nothing sat idle. No time cause reaches 5 critical-path minutes. P2's second scoped verify for C1, after the stale read-by blocks, cost about 3 min, and P4's style-editor verify on a tree with no edits cost about 2 min. Every token cause below is in a phase owner.

## Problem

1. **Engine check moved by hand-probing, not by `engine-diff`.** In P3 (a2c32903), C4's engine check went in at call 41. The owner then tested each placement with `parse.mjs` and `rejection-of` one turn at a time (calls 47 to 58, about 380k at 181k to 210k context). It moved the check twice (`c4-engine2`, `c4-engine3`). It ran `engine-diff -- --diff` only at call 70, and that run showed where the check belonged (`c4-engine4`, calls 70 to 71, about 76k). That is about 455k in all. One `engine-diff -- --diff` right after call 41 lists every sentence the check changes, and would have left one move: about 200k. Avoidable: **about 250k**. The work also passed P3's context threshold in the middle of the cluster.
2. **Phase 1 read every cluster's bodies to build its map, then handed off without starting one.** P1 (a3c9287a) read the slices of all five clusters: `restrictors/core.ts` whole (call 13), `sakes.md`, `bars.md`, `more-occasions.md` 28-300 and `restrictors.md` 174-386 (calls 18 to 22), and `sakes/core.ts` and `bars.ts` (calls 29 to 31). These reads carried about 126k and pushed P1's context from 88k to 152k. Its context threshold fired at about call 34, with no file edited. Its handoff says so: "Phase 1 read every slice named here to build the map and edited none." P2 then read the same slices again to edit them (calls 12 to 18, 41 to 46 and 54 to 55, about 104k), and P3 read `restrictors/core.ts` whole once more (call 12, 46k). *Choosing your work* in `.claude/agents/phase-owner.md` already says to size a cluster you may not finish from `grep` and `outline --cluster` alone. `tips-from_rulings-spans-causation.md` #2 found the same cause. A map built from `grep` and `outline --cluster` costs about 40k, and C1 could then have started in P1. Avoidable: **about 200k**, out of P1's 942k.
3. **Each phase read the same reference pages again.** `docs/meta/grammar-tables.md` was read in P1 (call 9, whole, carry 19k), P2 (call 11, lines 7-137, 26k) and P3 (call 10, lines 7-137, 35k). The epic's decisions and Open decisions slices of `grammar-rulings.md` were read in P1 (calls 6-7, 34k), P2 (calls 7 and 9, 21k) and P3 (call 7, 21k). That is about 156k in all. The handoff's *Facts* hold only what closed files say, so the few rules the remaining clusters apply never reached the next owner. P1 reading them once, with about 2k of them quoted in *Facts*, would cost about 55k. Avoidable: **about 100k**.

## Sketch

1. Add one sentence to `docs/meta/procedures/conducting.md#harness-diff`: when a cluster adds or moves an engine check, run `npm run engine-diff -- --diff` after the first edit that type-checks, before probing sentences one by one, since its list shows each sentence the check changes. Confidence: low. Moving a check is partly design work, and `engine-diff` takes a few minutes on the heavy lock. **Tier:** `deferred: a later retro finds a phase owner probing an engine check's placement one sentence at a time for 200k weighted or more before its first engine-diff` **Probe:** `phase-owner: bash /engine-diff -- --diff/`
2. Add a nudge for a phase owner that maps without editing, in `scripts/hooks/context-threshold.mjs`, with a test in `scripts/hooks/context-threshold.test.ts`. It fires once per agent and logs as `map-no-edit`. It fires when the owner's context first passes half its threshold and the owner has written no file outside `docs/plans/active/` and `tmp/`. It says: "You are past half your context and have edited nothing. Size the clusters you have not read from `grep` and `outline --cluster`, commit the map, and start the first cluster now. A slice read only to map is read again by the next phase." It never denies. Confidence: medium. The rule is already in the agent file, and two runs in a row broke it, so a nudge is the next carrier. **Tier:** `unattended` **Probe:** `phase-owner: hook map-no-edit`
3. In the *Facts* row of the handoff table in `docs/meta/procedures/conducting.md#consolidate`, add: "and the lines of reference pages (the epic's settled decisions, `docs/meta/grammar-tables.md`) that the remaining clusters apply, quoted, so the next owner does not read them again". Confidence: low. Quoted lines are carried too, and the saving depends on how few lines a cluster needs. **Tier:** `deferred: a later retro finds two or more later phases reading the same reference page for 50k weighted or more in all` **Probe:** `phase-owner: read docs/meta/grammar-tables.md`

## Open questions

- Should sketch 2 fire on a fixed context, such as 100k, rather than on half the threshold? Half the threshold follows the runner's `contextThreshold` setting, and P1 passed 100k at call 23, before most of its slice reads. **Recommendation:** half the threshold (medium).

## Ledger watch

OPT-011: not exercised, no Bash call reached its timeout (0 flags); the probe matched `$f` loops and heredoc scripts that set their own variables
OPT-051: no effect, 5 diagnose-background fires, each on an owner's intended background verify (P1, P2 ×2, P3, P4); no heredoc reached its timeout and no deny-stdin-read fired
OPT-065: no effect, lookup-chain fired in all 4 owners; after the fire, P3 made one lookup per turn at calls 28-40 (about 365k, 139k to 163k context) and P1 at calls 33-37 (about 213k)
OPT-071: promote, the one-lookup chains of three or more turns after the fire cost about 365k (P3 calls 28-40) and about 213k (P1 calls 33-37), both over the 50k trigger
OPT-092: not exercised, each owner's `verify -- --changed` (P1 call 43, P2 calls 35, 38 and 63) ran with uncommitted edits; none hit the clean-tree FAIL
OPT-094: not exercised, the 2 guard-long-read fires were the owner page nudge on Reads of `more-occasions.md` (P1, P3), not a refused saved tool output
OPT-098: not exercised, no phase gave a test-rewriting cluster to a leaf; the one subagent was a style-editor
OPT-102: no effect, P1 (call 27) and P2 (call 21, 14k carry) ran `find.mjs --help` before their first probe file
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
