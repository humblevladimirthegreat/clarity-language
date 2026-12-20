# Tips from the run of rulings-zone-stance-words

**Status:** IDEA, 2026-12-20.

The run used one phase in one session (phase owner `a5c429f9`), $7.86, 3.08M weighted tokens and 30 min, with no subagents. The heavy lock was waited on for 2.4 min over 7 runs. Cluster growth was 2.07 against `CLUSTER_FACTOR` 3.25 over one span (C2, 89k of file tokens read, 120 calls). Effort high fitted: the owner made three choices within decision 4 (a), where row 93 is called and how an offset and a digitless label are written, and no phase was redone. The four flagged lookup chains (calls 9-11, 31-34, 50-52 and 90-93, 143k weighted in all) are judged under OPT-071 below and are not a finding of their own.

## Problem

1. **The checks that read every row file ran only inside the full verify, so a second full verify ran** (~4.6 critical-path min, ~55k weighted tokens). C1 added translation-table row 93 and C2 changed the zone row. Their scoped tests (`translate-holder.test.ts`, `frames-stance.test.ts` and the others at call 101) passed. The first full `verify` (call 128, 3.6 min) then failed on the expand-rows golden, `TABLE_ROWS` in `solve-fns.test.ts`, the `translate.test.ts` golden, read-by blocks and two stale stamps. Each of these reads every row file through `GRAMMAR_FILES` or is a generated block, so no scoped check picks it up. The owner worked them out from `tmp/logs/verify-last.log` over calls 129-141 (about 110k weighted, of which the log reads at calls 129, 138 and 140, about 55k, a direct `npm test` on the three files would have made unneeded). It then ran the full `verify` again (call 142, 274 s). `conducting.md#quiet-verification` step 6 says that in a run, fixes are checked with the `rerun:` line and `verify --changed`, since the runner's gate runs the full verify. But `phase-owner.md` asks for "your final `verify` line" in the report, which reads as a passing full run. It should have cost one `npm test` on the three files before call 128 (about 1 min) and one full verify.

## Sketch

1. **A path warning for grammar row files** in `scripts/hooks/procedure-at-edit.mjs`. Add a `grammar-row-tests` entry that applies to `src/grammar/**/*.ts`, leaving out `*.test.ts`, `fixtures/` and `forms/`. Its text: a row change is read by tests that read every row file, and a scoped check does not select them. So before the full verify, run `timeout 200 npm test -- --test-timeout=20000 src/interpret/solve-fns.test.ts src/grammar/expand-rows.test.ts src/interpret/translate.test.ts`, with `UPDATE_GOLDEN=1` once a golden's diff is the row's own. A new translation-table row also raises `TABLE_ROWS` in `solve-fns.test.ts`. Then run `grammar-rows -- --render --write` and `page-readers -- --write`. Add a test for the warning beside the hook's other warnings. Confidence: medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /expand-rows\.test|solve-fns\.test|TABLE_ROWS/`
2. **Tighten the report's Checks line** in `.claude/agents/phase-owner.md`. Change "`- Checks:` your final `verify` line" to say that after a failed full `verify` in a run, this is the `verify --changed` line that checked the fixes, and that the runner's gate runs the full one (`conducting.md#quiet-verification`, step 6). Confidence: medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /npm run -s verify 2>&1|npm run -s verify$/`

## Open questions

1. Should the three tests go into `verify --changed` itself, so that it selects the tests that read every row file whenever a row file changes, rather than living in a warning? That is the scoped check's own gap, which `scoped-verify-before-full-verify` and the story `verify-changed-owner-gaps` named. **Recommendation:** use the path warning now, and consider the selector only if a later retro finds the gap again after the warning has fired. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout and the report (call 150) went straight to the hand-back (call 151); the probe matched only two heredocs
OPT-051: not exercised, 16 heredoc Bash calls, none ran to its timeout, no `deny-stdin-read` or `diagnose-background` fire
OPT-065: no effect, `lookup-chain` fired once (14:04, chain 9-11); three later chains (calls 31-34, 50-52, 90-93) still cost 124k weighted
OPT-071: promote, after the one `lookup-chain` fire the phase owner's chains of three or more turns cost 124k weighted (39k + 36k + 49k), past the 50k trigger
OPT-107: not exercised, no leaves; the owner raised `TABLE_ROWS` once (92 to 93, call 133)
OPT-122: helped, the fire came at call 11 on the real chain 9-11 after the opening (calls 1-8), not at call 3; the later chains' cost is OPT-071's evidence
OPT-123: no effect, trigger not met: past 150k context the longest run of one-search turns was 4 (calls 90-93, 49k weighted), against the 10 turns and 200k the trigger needs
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
OPT-106: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
