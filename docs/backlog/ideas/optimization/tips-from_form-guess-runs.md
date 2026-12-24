# Tips from form-guess-runs

**Status:** IDEA, 2026-12-24 (retro of `form-guess-runs.md`).
**Related:** [fresh-reader.md](../../../meta/procedures/fresh-reader.md), `scripts/guess-test.ts`, `scripts/lib/guess-test/`

One phase in two sessions (`1ef0905b`, parked; `3295f38b`, landed) with 7 review workers: $9.29, 2.8M weighted tokens, 97 min. The paid guess-test calls are not in these figures. Effort `high` fitted: the design was settled, and the owner chose how to build the fair bar.

## Problem

Tokens:

1. **The guess test's results exist only as a long Markdown report**, so the owner printed it in slices and wrote parsers for it: about **180k weighted avoidable** (an estimate).
   - Prints: `1ef0905b` calls 25 to 29 and 31 cut one report six ways (28k result tokens, 73k carry). `3295f38b` calls 23, 24 and 38 did it again (49k carry). A query for the few fields each question needed would have cost about half: about 60k avoidable.
   - Parsers: `3295f38b` wrote `flip.py`, `tables.py`, `slices.py` and `pages.py` to read the tables and headings back with regexes (calls 24, 32, 39 and 53): about 35k avoidable.
   - A wrong match: the report's headings give a form and its source but no id, and `possible` has two ideas with the same form and source. Calls 55 to 57 found and repaired the two entries matched wrongly: 84k, where the right cost is none.

Time:

2. **The guess test runs 4 calls at once, with no way to ask for more**: about **20 critical-path minutes avoidable**. In `3295f38b`, `strong` (172 calls) took 21 min and `possible` (194 calls) 26 min, one after the other (calls 30 to 47). The owner filled only a few of those minutes with other work. At 8 at once the two would take about 24 min, if the account's rate limit allows it (not tested).
3. **A parking phase ran a full `verify` after its scoped check had passed**: **7.9 critical-path minutes avoidable** (`1ef0905b` call 37, 473 s, part of it probably the lock wait). The phase had changed files under `docs/backlog/`, the handoff and one line of `scripts/lib/guess-test/items.ts`, and `verify -- --since origin/main` had just passed (call 36). The next session took its own baseline and ran the full `verify` before landing. *Stop and alert* in `conducting.md` asks for a green tree and doesn't say which check shows it.

## Sketch

1. **`--json FILE` on `npm run guess-test`.** In `scripts/guess-test.ts`, also write the results that `formResults` gives, one object a form, each with a number: form, source, rating, sentence, meaning, verdict, readings and words said. Print the same number in the headings of *What each reader said* only when the flag is given, so the report stays as it is without it. A rerun of a finished set costs nothing, so the file can be made later too. Add one line to *Reading the guess test's report* in `docs/meta/procedures/fresh-reader.md`: query the JSON, don't print or parse the report. Confidence: medium.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /guess-test -- --set/`
2. **`--at-once N` on `npm run guess-test`.** `fewAtOnce` in `scripts/lib/guess-test/run.ts` already takes the number; pass it through `askReaders` and `askJudge`, with 4 as the default and 8 as the most. It changes how fast the calls go out, not how many are paid for. Name it in *Cost* of `fresh-reader.md` for a set of over 100 calls. Confidence: medium, since nobody has tried the rate limit at 8.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /guess-test -- --set/`
3. **Say which check a parking phase runs.** In `docs/meta/procedures/conducting.md` (*Stop and alert*, step 2): in a run, a park's tree is green when `npm run verify -- --since main` passes; the phase that lands the story runs the full one. Confidence: medium.
   **Tier:** `needs-user: it skips a full check at a park`
   **Probe:** `report /^PARKED/`

## Open questions

1. **Should a park that changed engine code still run the full `verify`?**
   - (a) No: the scoped check is enough for every park.
   - (b) Yes, when the phase changed a file under `src/` or `data/`.

   **Recommendation (medium):** (b). A parked branch can wait for days, and a fault that only the full run shows is cheaper to fix while its phase has the context.

## Ledger watch

OPT-051: helped, 1 `diagnose-background` fire on the paid `shortlist` run; the owner let it go on and read its output, with no rerun; no heredoc call hung, and `deny-stdin-read` never fired
OPT-065: helped, 1 fire in `1ef0905b` near call 24; the lookups after it went out together (calls 25 and 26, 27 to 29, 30 and 31), with no later one-lookup chain
OPT-071: not exercised, no later chain followed the one fire
OPT-085: not exercised, 3 and then 4 review workers ran at once, none running tests, and no nudge fired
OPT-093: not exercised, the match was a copy of paid replies; no `full-runs.jsonl` line was corrected
OPT-123: not exercised, no run of 10 one-search turns past 150k context
OPT-152: not exercised, the pack has no *Machine stops* section, and its long gaps were paid runs
OPT-154: not exercised, the one `verify -- --changed` (call 18) passed at once, without `--lints` before it
OPT-161: not exercised, the recording step named no failing test and the full verify passed
OPT-174: not exercised, the `sleep 240` waited on a paid run with no scoped check left to run beside it
OPT-189: not exercised, the 7 briefs told the workers to run no build or test
OPT-191: not exercised, `verify -- --wait` blocked for under a minute (call 18)
OPT-195: not exercised, the lists sorted were readers' answers, which the engine can't judge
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
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-188: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-192: not exercised, probe matched nothing
OPT-193: not exercised, probe matched nothing
OPT-194: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
