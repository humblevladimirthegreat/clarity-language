# Tips from the run of doc-tools-and-hook-fixes

**Status:** IDEA, 2026-12-16.

**Related:** `docs/meta/procedures/conducting.md` (quiet verification: the owner that is a subagent), `.claude/agents/phase-owner.md`

The run used one phase, $3.07, 1.0M weighted tokens and 19 min. No token cause reaches 50k weighted tokens: the saved-output reread (~17k), the second C4 verify (~15k) and the C3 worker's lookup chain (~10k) are all under it. The owner's lookup chains after its `lookup-chain` fire are judged under OPT-065 and OPT-071 below.

## Problem

### Time

1. **A phase owner that is a subagent did its own clusters only after its foreground leaves returned** (phase 1, owner a5effde3, calls 12-13, then 14-42). About 6.5 min on the critical path. An owner that is a subagent has to start its leaves in the foreground (`conducting.md`, quiet verification), so it can do nothing while they run. The owner started C3 and C5 as workers in one message at 22:16. It then sat blocked for 7 min until both returned at 22:23, with nothing of its own running except the start baseline. Only after that did it do its own C1, C2 and C4 (22:23:11 to 22:30:27, about 7 min including two scoped verifies), and then the full verify. If C1/C2/C4 had gone to a third leaf in the same message, or had been made into one leaf, the phase would have run all three side by side. Critical path ~12 min instead of 19, less ~0.5 min for one more merge. The clusters shared no files (the work map says so), and `unit-cap` printed 8, so a third leaf was allowed.

## Sketch

1. **Owner that is a subagent: hand its own clusters to a leaf when it starts leaves.** Add one sentence to the paragraph on an owner that runs as a subagent (`docs/meta/procedures/conducting.md`, the paragraph that begins "An owner that runs as a subagent of the driver session"). The sentence: since its foreground Agent calls block it, an owner that starts leaves and keeps clusters of its own that take more than a few minutes starts those clusters as one more leaf in the same message, within the leaf cap. It keeps on its own work only the work that has to wait for the leaves' results. Mirror it in one clause of the subagent bullet in `.claude/agents/phase-owner.md`. Confidence: medium. A leaf's brief costs some tokens (~10-20k for a worker's start and handback). The owner's own clusters here were small enough that the saving is mostly time, not tokens.
   **Tier:** `needs-user: changes how many workers a phase runs at once (spending)`
   **Probe:** `phase-owner: bash /unit-worktree -- add/`

## Open questions

1. **Third leaf, or owner work first?** The other option is for the owner to do its own short clusters before it starts the leaves. That only helps when its clusters are shorter than the leaves' startup, so it does not save the overlap. **Recommendation:** the third leaf, when the owner's clusters would take over ~3 min. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout on an empty variable; the owner is a subagent, so it has no process exit to time
OPT-051: helped, diagnose-background fired 3 times (owner 1, workers C3 and C5 1 each); after its fire, each worker waited with one bounded `until grep` call that ended on the verify line (~1.5 min), not a rerun
OPT-059: not exercised, no scoped verify failed a `lint meta docs` key; C4's failure was the epic-folders test
OPT-065: no effect, lookup-chain fired on the owner at call 16; after it came three more one-lookup chains of three turns (calls 18-20 ~38k, 27-29 ~51k, 38-40 ~39k)
OPT-071: promote, the owner's one-lookup chains of three or more turns after its lookup-chain fire cost ~128k weighted (calls 18-20, 27-29, 38-40), over the 50k trigger
OPT-068: helped, both workers' `until grep` loops (C3 call 22, C5 call 21) ended on the verify line well inside their 170 s timeout
OPT-085: not exercised, the owner started only two workers, in one message
OPT-092: not exercised, all three of the owner's `verify --changed` and both of the workers' ran with uncommitted changes
OPT-094: harm, guard-long-read refused the owner's whole Read of its saved `procedure conducting own-phase` output (call 2, ~16k). The owner needed all of it and read it whole with `limit: 248` on the next turn (call 3, 9k result), so the refusal cost one extra turn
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
OPT-101: not exercised, probe matched nothing
OPT-102: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
