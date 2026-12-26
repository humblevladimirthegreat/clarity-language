# Tips from solver-verb-senses

**Status:** IDEA, 2026-12-26 (retro of `solver-verb-senses.md`).
**Related:** [the laws](../../../meta/solver.md#laws), [optimization-ledger.md](../../../meta/optimization-ledger.md), `scripts/hooks/procedure-at-edit.mjs`

One phase, one phase owner with no subagents: 1.5M weighted tokens, $4.77, 35 min. The effort (`high`) fitted: the story's table gave the answers, and the owner chose only how to write a sense in the program. No check was redone after a wrong design.

## Problem

Tokens:

1. **A law break that `main` already had was traced and settled in this story** (P1, calls 51 to 57, and part of 62): **about 190k weighted tokens and 3 critical-path minutes avoidable** (high confidence on the cause, medium on the total).
   - `row-quotes-whole` (commit `3780ff232`) added the `differ` pair `zazozon vowurol hwuvam uom blerulal.` / `zazozon vowurol uom blerulal hwuvam.` to the row `word.family.say`. The solver answers the two alike, which breaks the law `differ`. That story landed without running `solver-laws`, which is no build job, and the `grammar-row-edit` warning does not name it.
   - This story's Definition of Done asks for the laws to pass. The owner ran them on `main`, found the commit, read the row, two pages and the law lists, then marked the break in `KNOWN_BREAKS` for `solver-every-order`. Each turn cost 32k to 42k, since the context stood at about 255k to 275k.
   - The author of the pair knew why it was added. Running the laws on that one pair took 31 s in this retro (one process, all answers kept), and marking it there would have cost a turn or two.
2. **Code read in long slices while mapping** (P1, calls 8 to 11, 14, 15, 17 to 19, 24, 26, 28 and 31): **about 100k weighted tokens avoidable** (medium confidence on the cause, low on the total).
   - These calls carried about 240k. They hold three files read whole, 330 lines of `translate.ts` in one read and three more ranges of it later, and long ranges of `match.ts`, `translate-conditions.ts`, `read-terms.ts`, `built-kind.ts` and `steps.ts`. C1 edited none of the last four.
   - C1 changed 7 existing code files by a few lines each. Outlines, the greps the owner also ran, and the declarations it changed would have carried about 140k. The phase report's *Inefficient* line names the same cause.

Time:

3. **The solver change made both checks ask every question again** (P1, calls 48 and 49): **about 6 critical-path minutes avoidable** (high confidence on the cause, low on the saving).
   - `truth-check` kept 0 answers of its 20,789 questions (126 s), and `solver-laws` then asked its questions again at 9 jobs, about 6 to 7 minutes. The owner waited 9.4 minutes for the two and the round trip. After the mark of finding 1, the second `solver-laws` run kept all 127,664 answers and took 38 s.
   - The change renames only the acts of words on `-m`, and of words that resume one, so most questions build the same program as before.

Not findings: the baseline's 5.6-minute wait for the heavy lock, since the owner mapped and edited meanwhile; and the ability ending taken out of the sense and put back (calls 41 and 42), which cost about 2 minutes and 47k.

## Sketch

1. **For finding 1:** add to the `grammar-row-edit` warning in `scripts/hooks/procedure-at-edit.mjs`, with its test: after you add or change a `same` or `differ` pair of a row, write one sentence of each pair to a file, one a line, and run `npm run -s solver-laws -- --law same differ --sentences FILE` (about 30 s) before the commit; fix a new break, or mark it in `KNOWN_BREAKS` with the story that fixes it. Tighten the warning's other sentences to make room where it can.
   - **Confidence:** medium
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /solver-laws -- [^;&|]*--sentences/` or `phase-owner: bash /src\/grammar\/[\s\S]*(?:same|differ):/`
2. **For finding 2:** no new fix. The cause has an open opportunity, whose entry holds the candidate fixes (a read hook that answers a long code read with its outline).
   - **Confidence:** low
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 100k weighted tokens per run
3. **For finding 3:** no new fix. The open opportunity's fix is to key each kept answer by the program the solver builds for the question, in place of a hash of the solver's code. This run is a good trial of it, since the change reaches only words on `-m`.
   - **Confidence:** low
   - **Tier:** opportunity: solver-change-asks-every-question, about 6 critical-path minutes per run

## Open questions

- **Is the warning enough for finding 1, once `npm run full-check` exists?** (a) The warning: the author of the pair sees the break while the reason for the pair is at hand, but it covers only a row's own pairs, not a new page example. (b) Leave it to `full-check-command`, whose command will run the laws and can name the merge that broke them, but only when someone runs it, after the landing. **Recommendation (medium):** (a), with (b) as the net for the rest.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; no matched heredoc call hung
OPT-060: not exercised, no follow-ups refill: the owner read the page only to add two items
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the 5.6 min lock wait (the baseline, 334 s, behind the baseline of `full-check-command`)
OPT-154: no effect, `--changed --lints` ran on C1 (call 59, about 70 s) and passed, so it caught nothing; C1 was committed on it and on the named tests of the folders it reaches, with no scoped check, and the one full `verify` passed (238 s)
OPT-161: not exercised, trigger not met: the recording step (call 58) named no failing test, and the full `verify` passed
OPT-209: not exercised, trigger not met: the piped named test joined to a commit (call 63) passed
OPT-218: not exercised, trigger not met: calls 12 and 16 asked for the summaries of one page each, about 1k tokens in all
OPT-228: not exercised, trigger not met: C1 ended at about 282k of context, under the 300k threshold, and only the landing calls passed it
OPT-230: no effect, the warning came with the edit of `src/solver-laws/lists.ts` (call 62), but the edit added a known break and no quote; the owner still ran `page-readers -- --write` and `laws.test.ts`, seconds each inside calls it made anyway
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
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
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
OPT-195: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
