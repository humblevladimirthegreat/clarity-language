# Tips from the run of `forms-subsets-as-job-lists.md`

**Status:** IDEA, 2026-12-23. Written by the retro of the run (1 phase in two launches around a park on the user's decision, $8.58, 41 minutes, 2.8M weighted tokens, no subagents).

## Problem

Session `3ce83eaa` mapped the story and parked it. Session `b2b6c140` built it.

1. **The map missed code that reads every set** (`b2b6c140`, calls 31 to 37, about 229k weighted). The handoff listed the readers of each converted set by the set's name, but not the code that takes any set's name and looks it up:
   - `src/parse/slot-match.ts:206`, a second use of `SET_PARTS`: the map's range stopped at line 169. The test run of call 30 failed 531 tests on it, and calls 31 and 32 (60k) fixed it and ran the tests again.
   - `src/forms/map.ts`, `src/forms/word-shape.ts`, and `pins.ts` and `program.ts` in `scripts/lib/design-search/`: the rerun's failures led to them, and calls 33 to 37 (169k) searched for and read them at 215k to 243k of context.

   With these places in the map, one read would have done, about 100k. Avoidable: about 130k weighted and 2 minutes (medium confidence, since the code had to be read once in any case).
2. **Long reads of code while mapping, read again by the next session** (`3ce83eaa`, calls 8 and 13 to 16). Before its preflight commit the owner printed `drill-sets.ts`, `set-jobs.ts`, `inventory.ts` and `grammar-sets.ts` whole or nearly so, with long ranges of `tables.ts` and `code-table.ts`: about 83k of carry. It edited none of them for the story, and `b2b6c140` read most of the same ranges again (calls 8 to 11, 14 and 18). Outlines and the named declarations would have cost about 25k. Avoidable: about 60k weighted (medium confidence).
3. **A story-file edit failed the scoped verify** (`b2b6c140`, calls 48 and 53 to 55, 65k weighted). Call 48 wrote `(open decision 1)` into the story's Definition of Done. `scripts/backlog-data.test.ts` checks how a decision is cited, but the owner ran it only after the 244 s scoped check had failed on it. `--changed --lints` (call 52) had passed, since it runs no tests. Finding and fixing it took two turns at 301k of context. The test takes about 1 s; run beside another call after the edit, it would have cost almost nothing.

## Sketch

1. **Map the lookups, not only the names** (finding 1). When a cluster changes how a set or table is stored, the map also lists each use of the shared lookups that take any set's name (here `SET_PARTS`, `FORM_TABLES`, the inventory). The carrier would be the caller-grep sentence of *Choosing your work* in `.claude/agents/phase-owner.md`. Confidence: low, since one run shows it and that paragraph already asks for two greps.
   - **Tier:** opportunity: `map-misses-generic-lookups`, about 130k weighted tokens and 2 critical-path minutes per run that changes how a shared table is stored
2. **Fewer long reads while mapping** (finding 2). The fix is the one the ledger already holds under this key: a read hook that answers a long read of a code file before the preflight commit with its outline. Confidence: low.
   - **Tier:** opportunity: `owner-reads-code-whole-while-mapping`, about 60k weighted tokens per run
3. **Name the backlog test when a story or epic file is edited** (finding 3). Add a warning `backlog-data` to `WARNINGS` in `scripts/hooks/procedure-at-edit.mjs`, for paths under `docs/backlog/stories/` and `docs/backlog/epics/`: "backlog-data: after you edit an epic's or a story's text, run `npm test -- scripts/backlog-data.test.ts` (about 1 s) before a scoped verify: it checks the shape of the decisions and each citation of one, and `verify -- --changed --lints` does not run it." Add its case to `scripts/hooks/procedure-at-edit.test.ts`. The hook already reads the files a `sed -i` edits, and it fired on call 48, but with long sections of `backlog.md` that do not name this test file. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: edit docs/backlog/stories/*.md` or `phase-owner: edit docs/backlog/epics/*.md`

## Open questions

1. **Should `verify -- --changed --lints` run `backlog-data.test.ts` instead?** (a) No, the warning alone. (b) Yes, when a backlog file changed: it needs no reminder, but `--lints` then runs a test, against its name and its `tests not run` line. **Recommendation:** (a), medium confidence; take (b) if a later run fails on this test after the warning.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; the pack flags no timeout
OPT-152: not exercised, no *Machine stops* section; the 1.3 min of lock waits stood behind a running build of `summaries-data-homes`
OPT-154: no effect, the change added files and edited docs, and `--changed --lints` ran first (call 52) and passed, so it caught nothing; the scoped check after it (call 53, 244 s) failed only on tests
OPT-157: not exercised, the one full `--drill --save` (call 44) ran on inputs no full drill had run on, and the later `--drill --compare` (call 62, 75 s) came after more edits and matched
OPT-161: not exercised, trigger not met: the recording step (call 48) named 4 failing test files, the owner reran the tests before the scoped check, and the one full `verify` passed
OPT-162: no effect, the owner added `form.roleLetter` with a full `--save` (call 44) and compared the baselines by a scratch script (call 49, 41k); 21 sets also left the baseline, which `--save-new` does not cover
OPT-167: no effect, three caller greps left the tests out (`3ce83eaa` calls 19 and 36, `b2b6c140` call 16), and the handoff did not list `landing.test.ts`, which then failed in the recording step (call 48); no scoped or full verify failed on a caller's test
OPT-168: not exercised, the `outline --cluster` call (`3ce83eaa` call 33) printed no `open follow-up` line
OPT-169: helped, the `cut-search` warning fired once (`3ce83eaa` call 10); the owner then counted the hits per folder and per page (call 33), and no verify failed on a file the cut hid
OPT-172: helped, parser files changed, and the round-trip and wizard-pack tests ran before the first scoped verify (call 51) and failed in no verify; `round-trip -- --check` ran once, as a last check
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
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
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
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-147: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-175: not exercised, probe matched nothing
