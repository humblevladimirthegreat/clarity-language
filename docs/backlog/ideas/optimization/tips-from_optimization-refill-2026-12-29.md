# Tips from optimization-refill-2026-12-29

**Status:** IDEA, 2026-12-31 (retro of `optimization-refill-2026-12-29.md`).
**Related:** [a docs-only story](../../../../.runner/rules/conducting.md#docs-only), [`scripts/verify.ts`](../../../../scripts/verify.ts)

One phase with four scouts, then the auditor: 3.8M weighted tokens, $12.28, 45 minutes for the phase. The owner's own work took 15 of those minutes and scout S1 took 29. The effort (`high`) fitted. Savings are estimates.

## Problem

Token findings:

1. **Each scout wrote its own CPU profile reader, and the readers printed long tables** (P1, S1 and S2): **about 120k weighted avoidable** (high confidence on the cause, medium on the amount).
   - S1 wrote `prof.mjs` (call 15), `callers.mjs` (34) and `inclcall.mjs` (50). S2 wrote its own `prof.mjs` (7), `callers.mjs` (11) and `lines.mjs` (43). The pairs do the same work: time by function, and time by caller.
   - The calls that ran them, some with greps or slices beside, printed about 180k characters in S2 and 80k in S1. In S2 calls 8 to 12, 14, 21 to 24, 29 and 41 carried about 170k weighted; in S1 calls 16, 18, 27, 33, 34, 40, 42 to 44, 49 and 50 carried about 70k.
   - `scripts/` has no profile reader: S1 looked for one (call 14). `docs/plans/run-state/optimization-refill-2026-12-20/S1.md` names a `prof.mjs` of its own too, so this comes back with the refills.
   - **Should have cost:** about half, with one command that prints some 25 lines by default.
2. **S1 measured again what the last refill had ruled out, and read on in code that is S2's** (P1, S1 calls 35 to 38 and 41 to 46): **about 115k weighted and up to 5 critical-path minutes avoidable** (high confidence on the cause, medium on the amounts).
   - **Ruled out before:** calls 35 to 38 built a load hook against `tsx`'s `__name` helper and timed it in three sets of runs, one of them killed, probably for memory (about 65k, 4.7 minutes). `S1.md` of `optimization-refill-2026-12-25` had measured the same hook at 7 % in `claims` and turned it down, and S1 had read that file in call 7. The result was the same: 7 %, not proposed.
   - **S2's code:** calls 41 to 44 read `translate-facts.ts` and the matcher behind `slice.test.ts`, which S2 was prototyping; nothing came of it. Calls 45 and 46 read the claim quote code for two lines under `## For S2`, which S2 had found itself. The owner's brief said that S1 does not read on there.
   - S1 ended 5.0 minutes after S2, so no more than that was on the critical path.
   - The epic tells scouts to start from `## Left out`, and says nothing of the *Looked at, not proposed* and *Ruled out* parts of the last scouts' files.

Time findings:

3. **The final check ran twice on one docs-only change** (P1 calls 37 and 38): **about 5.2 critical-path minutes and 30k weighted avoidable** (high confidence).
   - `verify -- --changed` took 300 s, 3 minutes of it waiting for memory before five test files. `verify -- --since main`, run right after the commit, covered the same files and the branch's other commits in 75 s.
   - The epic's recipe asks for the first, `conducting.md#docs-only` for the second. It is finding 4 of `tips-from_optimization-refill-2026-12-25.md` again.
   - **Should have cost:** the second check alone. `backlog-only-scoped-check`, written by this refill, drops most lints but keeps the memory wait, so it does not remove this cost.

Below the threshold:

- `guard-worktree-cd` refused the scouts' first `cd <wt> && …; …` calls 5 times (about 25k): the brief asked for that form, and the hook wants `( cd <wt> && … )`.
- S4 lost one turn (calls 13 and 14) to a shell function named `g`, which is an alias in this shell.
- The four scouts each read the epic's charter to refill sections (about 66k carried), which the brief asked for and most of which they needed.
- S3 ended 22 minutes before S1. The owner had nothing to do until all four files were in, so it cost nothing beyond S1's own length.

## Sketch

1. **For finding 1:** a new script, `scripts/cpu-profile.mjs`, run on a `.cpuprofile` file or a folder of them: the top functions by self and inclusive time with file and line, `--callers NAME`, `--lines FILE NAME` and `--grep`, about 25 rows by default and `--top N` for more. Name it in lenses 1 and 2 of *The scouts* in `docs/backlog/epics/optimization.md`.
   - **Confidence:** medium
   - **Tier:** opportunity: scratch-cpu-profile-harness, about 120k weighted tokens per run that profiles code in two scouts
2. **For finding 2:** in `docs/backlog/epics/optimization.md` (*The scouts*, the *Left out first* item), add: a scout reads the *Looked at, not proposed* and *Ruled out* parts of its lens's last file, and measures nothing listed there again unless the code it names has changed since (`git log` on the file). In lens 1, add: a value under `src/` worked out again on each call is S2's, so S1 writes one line on it from the profile alone and opens no code for it.
   - The second sentence is OPT-255 of the unlanded branch `opt/optimization-refill-2026-12-25` (see the follow-up from this retro); take its wording if that branch lands first.
   - **Confidence:** medium
   - **Tier:** unattended
   - **Probe:** `phase-owner: read docs/plans/run-state/optimization-refill-*/S1.md` or `phase-owner: bash /run-state\/optimization-refill-\S*S1\.md/`
3. **For finding 3:** the fix is already an item of `docs/backlog/follow-ups.md` (`tips-from_optimization-refill-2026-12-25.md` sketch 5): one `verify -- --since main` in the refill recipes, in place of both checks. This run adds 5.2 critical-path minutes to its evidence. Write no second item.
   - **Confidence:** high
   - **Tier:** needs-user: it removes a check the recipes and their Definitions of Done name
   - **Probe:** `phase-owner: bash /verify -- --since main/`

## Open questions

1. **Where does the profile reader live?** (a) A script of its own, as sketched. (b) A `--profile` flag on `scripts/test.mjs` and `tsx` commands that profiles and prints at once. **Recommendation:** (a), since the scouts profile builds, scripts and tests alike (medium confidence).

## Ledger watch

OPT-025: not exercised, S4's one `verify -- --changed --lints` passed, so there was no `no verdict` sentence to find
OPT-046: not exercised, the same check passed with 0 new keys, so no note was due
OPT-154: not exercised, no lint fault came up: the owner's one `verify -- --changed` (300 s) passed at once, with no `--lints` round
OPT-195: not exercised, no list of examples was sorted; the matches are scripts that edit story files
OPT-207: not exercised, the match is the text of a story the owner wrote (call 29)
OPT-249: not exercised, no build failed; the match is the text of the scouts' brief
OPT-261: not exercised, no `engine-diff` ran; the match is story text
OPT-271: not exercised, no full run was started; the match is story text
OPT-295: not exercised, no `full-check` ran; the match is the text of S4's follow-up items
OPT-297: not exercised, no build ran; the matches read job times from other worktrees' logs
OPT-313: not exercised, no whole claims run by the owner; the match is story text
OPT-314: not exercised, the owner edited nothing under `src/`; the match is story text
OPT-317: not exercised, trigger not met: the 300 s scoped check came before `verify -- --since main`, not before a full `verify`
OPT-319: not exercised, the four leaves were scouts with no solver or reader items
OPT-323: not exercised, `coverage.test.ts` did not fail; the matches are story text and S1's reads of the site's loaders
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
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
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
OPT-310: not exercised, probe matched nothing
OPT-311: not exercised, probe matched nothing
OPT-312: not exercised, probe matched nothing
OPT-315: not exercised, probe matched nothing
OPT-316: not exercised, probe matched nothing
OPT-318: not exercised, probe matched nothing
OPT-320: not exercised, probe matched nothing
OPT-321: not exercised, probe matched nothing
OPT-322: not exercised, probe matched nothing
