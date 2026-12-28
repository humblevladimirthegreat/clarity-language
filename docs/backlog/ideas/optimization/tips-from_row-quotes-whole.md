# Tips from row-quotes-whole

**Status:** IDEA, 2026-12-26 (retro of `row-quotes-whole.md`).
**Related:** [optimization-ledger.md](../../../meta/optimization-ledger.md), `scripts/grammar-rows.ts`, `runner/src/hooks/procedure-at-edit.mjs`

Two phases, each one phase owner with no subagents: 3.2M weighted tokens, $9.80, 49 min of owner time, plus 12.3 min between them, nearly all of it the runner's gate. The effort (`xhigh`) fitted: the story turns on reading what a row leaves unsaid, which no check sees.

## Problem

Tokens:

1. **Rows and sections printed long, through scratch printers** (P2, C3): **about 110k weighted tokens avoidable** (medium confidence on the cause, medium-low on the total).
   - The owner had to compare 26 page sentences with the rows that cite them. Call 10 printed slices of grammar files with their solver notes (40k of carry). It then wrote `tmp/scratch/rows.ts`, a printer that finds rows by id or by the text of a quote, and ran it in calls 13 to 16 and 18 (127k of carry together), trimming its output between runs. `tmp/scratch/wit.ts`, which finds rows by a witness, printed 21k more (call 25).
   - It also wrote `tmp/scratch/prose.ts` (call 21, 17k), then grepped its saved output (call 23, 14k), though `npm run outline -- --prose PAGE#ID --grep REGEX` prints a section's matching sentences.
   - These calls carried about 220k. One compact print of the rows, with only the quote that matches and clipped witnesses, and one `--prose --grep` call would have carried about 110k. No flag of `grammar-rows` prints a row: `--impact` prints what a row reaches, and `--render FILE` prints blocks.

Time:

2. **A changed row check met its own fixtures only in the full `verify`** (P1, C1): **about 10 critical-path minutes and 80k weighted tokens avoidable** (high confidence on the cause, medium on the total).
   - C1 made the row check refuse a part of a sentence, moved code to a new file, `src/grammar/cites.ts`, and widened 450 quotes. The owner ran eight test files it picked by hand and no scoped check, then the full `verify` (call 58, 308 s), which failed on three others: `src/grammar/teaching.test.ts` (a fixture that quoted part of a sentence), `scripts/lib/grammar-rows-impact.test.ts` (it pins a quote that was widened) and `src/lint/grammar-literals.test.ts` (the new file was not on its list).
   - The three files run together in about 4 seconds. Finding them late took calls 65 to 68 (155k, part of it the handoff) and a scoped check of 163 s. The gate then had no passing `verify` to reuse, so its `verify --since main --reuse` ran whole, 6.8 minutes.
   - The `grammar-row-edit` warning names `grammar-literals.test.ts` for a new file under `src/grammar/`, but it names neither of the other two, and the owner did not run the one it names.

## Sketch

1. **For finding 1:** a flag `--show NAME…` of `scripts/grammar-rows.ts`, a report and never a failure. NAME is a row id, or `~REGEX` for each row with a quote or a witness that matches. It prints, for each row, its id, status, message and slots, its cites (for a `~REGEX`, only the ones that match), and its witnesses, each field clipped, and leaves out the solver notes. A list past about 30 lines goes to a log, as the script's other lists do, unless a few rows are named. Its help line points to `outline -- --prose --grep` for the page's side. With a test.
   - **Confidence:** medium
   - **Tier:** unattended
   - **Probe:** `bash /grammar-rows -- [^;&|]*--show/` or `phase-owner: bash /tmp\/scratch\/\S+\.ts <<[\s\S]*GRAMMAR_FILES/`
2. **For finding 2:** add to the `grammar-row-edit` warning in `runner/src/hooks/procedure-at-edit.mjs`, with its test: after a change to what the row check refuses (`check.ts`, `cites.ts`), or a script that rewrites quotes in many rows, run `npm test -- src/grammar/teaching.test.ts scripts/lib/grammar-rows-impact.test.ts src/lint/grammar-literals.test.ts` (seconds) before the full `verify`, since the first two hold fixtures that quote rows. Fold the warning's sentence on a new file into it where it can.
   - **Confidence:** medium
   - **Tier:** unattended
   - **Probe:** `edit src/grammar/check.ts` or `edit src/grammar/cites.ts` or `phase-owner: bash /npm test -- [^;&|]*(?:teaching|grammar-rows-impact)\.test\.ts/`

## Open questions

- **Should sketch 2 name the tests, or ask for the scoped check before the commit?** (a) Name the three tests: seconds, but the list can go stale. (b) Ask for `verify -- --changed` whenever the row check changes: `teaching.test.ts` imports `check.ts`, so the scoped check should select it, but it takes minutes, and whether it selects the other two was not tried. **Recommendation (medium):** (a).

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; no matched heredoc call hung
OPT-060: not exercised, no follow-ups refill: the owners only read two items and took them out
OPT-094: not exercised, the one `guard-long-read` fire was advice to a phase owner on a whole read of an epic (P1 call 9), not a refused saved output
OPT-098: not exercised, no leaf ran; the matched report line is about the owner's own context
OPT-108: not exercised, trigger not met: no leaf ran, and the fixtures that failed quote rows, not forms that `find.mjs` would list
OPT-130: not exercised, no subagent was refused a long page; the one `guard-long-read` fire was advice to a phase owner
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the one lock wait (279 s, the gate's test behind the build of `argument-crux`)
OPT-154: not exercised, the one `verify -- --changed` (P1 call 68, 163 s) passed at once, with no `--lints` run
OPT-161: not exercised, trigger not met: the recording step before the failed full `verify` (P1 call 55) was given other test files than the three that failed
OPT-195: not exercised, trigger not met: P1 read 326 widened quotes by hand (calls 60 and 61, 52k), but the question was what an English sentence adds to a row, which the engine cannot answer
OPT-207: no effect, the warning came in both phases (P1 call 41, P2 call 49) on calls that ran a second check after `;`, and P1 call 55 still piped `npm test` and went on with `;`; nothing failed there, so nothing was lost
OPT-228: not exercised, trigger not met: C3's size (about 80k) was a guess in the handoff, not a size from `outline --cluster`, and the context passed 300k only in the landing steps (307k)
OPT-230: helped, the warning came with the edit of `src/solver-laws/lists.ts` (P1 call 55), the same call ran `page-readers -- --write` after the edit, and the full `verify` failed on neither the laws test nor a read-by block
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
