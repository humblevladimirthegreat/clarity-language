# Tips from forms-tree-trade-trial-6

**Status:** IDEA, 2026-12-27 (retro of `forms-tree-trade-trial-6.md`).
**Related:** [the closed-form retie](../../../../scripts/lib/retie-forms.ts), [its command](../../../../scripts/retie-docs.ts), [retie known issues](../../../meta/procedures/retie.md#closed-forms)

One phase, no subagents: 1.48M weighted tokens, $4.47, 34 minutes. The effort (`high`) fitted: the trial's steps were settled, and the owner had to judge the cause of each failure and what the gap story holds. Costs below are estimates, since many API calls also did other work.

## Problem

Token findings:

1. **Each trial writes its own scan for the words a retie leaves behind** (high confidence in the cause, medium in the saving). The calls that wrote, tuned and read the scan cost about 310k weighted tokens. About 100k would have done, for reading a short list and judging it, so about 200k was avoidable.
   - No check fails on an Ageben word that the retie leaves with no `review` line, so the story asks the owner to scan for one. The retie has no mode that lists them.
   - P1, calls 23 to 28: the owner wrote `scan.mts` (a dictionary from the retie's log, then each line before and after), fixed an import, and tuned its list of English words twice.
   - Calls 29 to 32, 35, 52, 58 and 59: it read the output in slices of up to 7k tokens. The first list had about 240 lines and the one of lines left whole about 15,000. Most were variable names, English, or a word that another had moved onto. 37 lines were real.
   - The trial before did the same with another script (`forms-tree-trade-trial-5` P1, calls 30 to 32, about 90k), with a narrower search that found 7. `forms-tree-trade-trial-7.md` asks for the scan again and describes this one in prose, so its owner would write a third.

Not findings:

- The second build (calls 50 and 61, 9.9 minutes, of which 2.8 waited for the heavy slot and about 8.3 held the owner up): it showed that no failure hid another, and the lock wait is under the threshold.
- The search for why `claims` failed (calls 37 to 47): the gap story needed it.
- The size hints of `backlog -- new`: about 1k tokens.

## Sketch

1. **For finding 1:** add `--leftovers` to `npm run retie-docs -- --forms MAP`, a dry run that writes nothing (`retieForms` and `walkForms` in `scripts/lib/retie-forms.ts`, the flag in `scripts/retie-docs.ts`). `walkForms` already holds each file's old and new text, its changes and its `review` lines.
   - It takes the pairs *old → new* of the whole run as a dictionary. It lists each line where an old word still stands after the respelling and no `review` line for that file and line names it.
   - It leaves out comments, text outside string literals in source, common English words, and a word that another word of the line moved onto.
   - Lines the retie changed and lines it left whole are two groups. For each it prints the count and the files with the most, and saves the full list to `tmp/logs/retie-leftovers.txt`.
   - It prints nothing new without the flag. A test holds one leftover, one word with a `review` line and one swap.
   - One sentence in `docs/meta/procedures/retie.md#closed-forms` names the flag, to run before `--write`, since an applied map stops a later run. The trial's owner reads that section at its start.
   - **Confidence:** medium. The noise left after these filters has not been measured.
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /retie-docs\b[^\n]*--leftovers/` or `phase-owner: bash /retie-docs\b[^\n]*--forms[^\n]*--write/`

## Open questions

- **Should the flag list English-spelled words (`hal`, `el`) on lines the retie left whole?** (a) Yes, as a third count, with the lines only in the saved file. (b) No. **Recommendation:** (a), since such lines were real leftovers in this run, but most hits are English, so they should not be printed (medium confidence).

## Ledger watch

OPT-039: not exercised, trigger not met: the detached worktree (call 14) stood at `HEAD` for the trade, and no script compared round-trip runs
OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fire, and no call with a heredoc hung
OPT-060: not exercised, the owner read one item of the follow-ups (calls 64 and 68), not to refill
OPT-101: not exercised, no parked handoff: the match (call 8) read the last trial's handoff
OPT-152: not exercised, the pack has no *Machine stops* section, and the one long lock wait (2.8 min) was another story's build
OPT-154: no effect, the change added two stories and edited docs, but the owner never ran `--changed --lints`; its one scoped check passed first time (call 79, 101 s)
OPT-195: not exercised, trigger not met: the long lists (calls 29 and 32) were source lines the retie had already read in silence, not examples an engine could answer (finding 1 covers their cost)
OPT-249: not exercised, both builds' `test` footers were whole (2 failing tests, each with its `rerun:` line); the owner searched `build-last.log` for the failing claims only
OPT-254: not exercised, neither render (calls 16 and 48) named a cite, and no later check failed on one
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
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
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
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
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-161: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-245: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-263: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-267: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-270: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-273: not exercised, probe matched nothing
OPT-274: not exercised, probe matched nothing
