# Tips from the run of design-search-cost.md

**Status:** IDEA, 2026-12-17, from the retro of `design-search-cost.md` (one phase, one phase owner, no subagents, 1.45M weighted tokens, 15 min, $4.17).

## Problem

1. **A script moved out of `docs/backlog/` failed `verify --changed` on rules no edit warned of** (about 110k weighted tokens, about 1.5 min). P1's owner `a42b6629` moved `count-rows.ts` from `docs/backlog/ideas/grammar-simplification/` to `scripts/lib/design-search/` and wrote `scripts/lib/design-search/cost.ts`. Its first `verify --changed` (call 48) failed with 7 new: `page readers` (*names a grammar path in code; import its contract from src/page-contracts.ts, or add it to WHOLE_SITE*) on both files, and `lint meta docs` `cite-backlog` on their header comments. The owner then spent calls 49-52 (about 89k, each at 165-168k context) grepping `WHOLE_SITE`, `GRAMMAR_PATH_RE` and the cites of other scripts to choose between the two fixes, and call 54 reran `verify --changed` (23k, 39 s), which failed again on a code cite to `docs/meta/design-search.md` before that page existed. Knowing the two rules before writing the files would have cost one `WHOLE_SITE` grep (about 20k) and no failed verify. The owner's own *Inefficient* line names it.

The preflight's one-lookup chain (calls 15-26, the flagged chain 22-26 at 110k) is OPT-071's cause and goes under *Ledger watch*, not here.

## Sketch

1. Add an advisory warning to `WARNINGS` in `scripts/hooks/procedure-at-edit.mjs`, id `script-grammar-paths`, for an edit of a `scripts/**/*.ts` file other than a `.test.ts` or one under `scripts/hooks/`: *A script that names a `docs/grammar/` path imports that page's contract from `src/page-contracts.ts`, or is listed in `WHOLE_SITE` in `scripts/page-readers.ts` when it reads the whole site (then `npm run -s page-readers -- --write`); a code comment cites a `docs/meta/` section that exists, never a `docs/backlog/` file (`lint:meta-docs` cite-backlog, code-cites).* It fires once per session, so it costs about 150 tokens where it fires. With a test beside the hook's others. Confidence: medium.
   **Tier:** deferred: a later retro finds a session whose `verify --changed` fails on `page readers` *names a grammar path in code* or on `cite-backlog` in a `scripts/` file it wrote, costing 50k weighted tokens or more. **Probe:** `bash /GRAMMAR_PATH_RE|WHOLE_SITE/`

## Open questions

1. **How wide the warning applies.** Every non-test `scripts/**/*.ts` edit is broad: most such edits name no grammar path, and the warning would ride on them once per session. Options: (a) every non-test script edit; (b) only a file git does not track yet (the hook already runs git), which catches new scripts and moves like this one; (c) the `verify` failure text alone, as now. **Recommendation:** (b), medium confidence: a new or moved script is where both rules bite, and it keeps the warning off routine edits.

## Ledger watch

OPT-011: not exercised, no Bash call ran to a timeout in P1's owner; the probe matched `${…}` text inside heredoc scripts
OPT-051: no effect, `diagnose-background` fired once (16:40:41) on P1 owner's deliberately backgrounded `verify --baseline` (call 5); 12 heredoc calls, none ran to a timeout, and the owner went on as it would have
OPT-065: no effect, `lookup-chain` fired for P1's owner at 16:41:15 (about call 13), and its one-lookup chains went on after it: calls 22-26 (110k) and 50-52 (40k)
OPT-071: promote, P1's owner ran one-lookup chains of 150k after its `lookup-chain` fire (calls 22-26 at 110k, 50-52 at 40k), past the 50k trigger
OPT-092: not exercised, both `verify --changed` runs of P1's owner (calls 48, 54) ran on a dirty tree and failed on real errors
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
OPT-105: not exercised, probe matched nothing
