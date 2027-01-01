# Tips from the run of `rulings-stances-and-viewpoint.md`

**Status:** IDEA, 2027-01-01 (retro of `rulings-stances-and-viewpoint.md`).

Two phases, four short readers: 4.9M weighted tokens, $14.42, 65 minutes of phases. P1 is `a99189de`, P2 is `a3553827`. Savings are estimates; costs are weighted tokens.

## Problem

Token findings:

1. **Long slices of code read to learn a few functions** (high confidence on the cause, medium on the amount).
   - P2, calls 18, 19, 21, 22, 25, 27, 29, 30, 36 and 41 to 44 carried about 350k. Call 18 printed `translate-dropped.ts` whole and 140 lines of `translate-answers.ts`, neither of which the phase edited.
   - P1, calls 22, 24 and 34 carried 86k.
   - Outlines and the named functions would have cost about 250k: about 180k avoidable.
2. **Wide greps printed in full** (medium confidence on the amount).
   - P1, calls 13, 19, 21, 25, 31 and 32 (152k of carry); P2, calls 15, 20, 26, 33, 34, 35 and 38 (124k).
   - Hits counted per file first would have cost about 165k: about 110k avoidable.
3. **A solver change built on a path that other hinges share, then taken back** (medium confidence).
   - P2, for `herol blarl.` before a period: calls 53 to 56 (140k) read and changed the marks of stand-ins. The next probe turned a *yes* for `herom blarl.` into *unknown*, and call 57 reverted it and took another path.
   - One probe of the neighbouring questions against a one-line trial would have cost about 40k: about 100k avoidable.
4. **A cite added where the row check wanted a verdict** (high confidence).
   - P1, calls 79 to 81 (101k). The check said *back it by a row's cite, or add a prose.noise*. The owner added the cite, and the same check then failed, since a cited sentence on a claimed page needs a claim too. Two more calls searched the log for that reason. Call 82 wrote the noise verdict, which was right from the start.
   - It should have cost nothing beyond call 82: about 100k avoidable.
5. **A commit refused after a check joined with `;` or a pipe** (high confidence).
   - P1, call 40 (46k, a whole handoff sent again in call 41) and call 78 (35k, its edit sent again in call 79): about 80k avoidable.

Time findings:

6. **A stale generated page failed P1's full `verify`, so the runner's gate had no passing run to reuse** (high confidence).
   - C2 gave a row an `exceptionTo`, which changes `docs/meta/grammar-exceptions.md`. No warning named that page's `--write`: `grammar-row-edit` names the golden, the render and the read-by blocks, and `parser-with-grammar` names `unassigned-rows`.
   - The full `verify` (call 83) failed on that cause alone. Calls 85 and 86 repaired it (74k, 2.4 minutes).
   - The gate logged *no reuse: docs/meta/grammar-exceptions.md changed*, then ran the branch's scoped check for 6.4 minutes and `npm test` for 0.4 before P2 could start.
   - About 9 critical-path minutes and 74k avoidable, where the page's own check takes 1.4 seconds.

Not findings:

- **P2 past the 300k threshold** (calls 65 to 92, at 307k to 359k, until a compaction): the files the handoff lists for C3 come to about 68k, which the sizing tool puts at about 221k of context, so the cluster looked as if it fit. The phase read 119k, `solve-questions.ts` and the tag code of `src/parse/resolve.ts` among what the map had missed. The warning came inside the cluster, which the owner then finished, as the rule says.

## Sketch

1. **For finding 1:** no new fix; the ledger's entry for this cause holds the candidates. Confidence: low.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 180k weighted tokens
2. **For finding 2:** no new fix; the ledger's entry holds the candidates. Confidence: low.
   - **Tier:** opportunity: wide-greps-while-mapping, about 110k weighted tokens
3. **For finding 3:** the `reading-probe` warning in `scripts/hooks/edit-advice.mjs` also says: before a change on a path that several words share, put their questions in the probe file, try the smallest edit, and run it before the rest of the change is written. Confidence: low.
   - **Tier:** deferred: a later retro finds another owner that reverted a solver or parser change because a neighbouring form's answer changed
   - **Probe:** `phase-owner: report /revert/i`
4. **For finding 4:** the `grammar-row-edit` warning in `scripts/hooks/edit-advice.mjs` also says: a sentence with no verdict that only gives a reason or an example takes a `prose.noise` entry, since a row's cite on a claimed page needs a claim too; and the log's reasons are found with `grep -nE -A5 '[1-9][0-9]* finding|no verdict on a judged'`. The message in `scripts/grammar-rows.ts` is the nearer place, but the scoped check compares its text with the baseline's. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /grammar-rows -- [^;&|]*--prose/`
5. **For finding 5:** no new fix; the ledger's entry holds one. Here both refusals came with a long heredoc in the same call, so a file written with Write first would have kept the resend short. Confidence: low.
   - **Tier:** opportunity: commit-refused-after-piped-check, about 80k weighted tokens
6. **For finding 6:** in the same `grammar-row-edit` warning, the chain that starts the next verify gains `npm run -s grammar-exceptions -- --check` after `page-readers`, for the scoped and the full one, and the text names its `--write` for an edit that adds or removes an `exceptionTo`, an `exceptions`, an `except` or an `unlessEnding`. It goes in the chain because a check that runs by itself is not missed as a sentence is. Confidence: high.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /grammar-exceptions -- --(?:check|write)/`

## Open questions

1. **Where should the exceptions page be checked before a full `verify`?**
   - (a) In the warning's chain, as sketch 6 says.
   - (b) In `grammar-rows -- --render --write`, which would write the page with the other generated blocks.
   - **Recommendation:** (a) (medium confidence). It changes no script's output. (b) would also help an owner that skips the chain, and is the next step if (a) is missed.

## Ledger watch

OPT-154: not exercised, one scoped check (P1 call 86), which passed at once
OPT-161: not exercised, no test failed while recording in 3 runs
OPT-195: not exercised, no list of over 100 examples was sorted
OPT-207: no effect, the warning came at P1 call 40; call 76 still followed the row check with `;`, and a commit went in with that check failing
OPT-218: helped, P1 call 30 found its sections with `--summaries --grep` and printed no page's summaries whole
OPT-254: not exercised, no render named a cite and no `verify` failed on one
OPT-261: not exercised, P2's `engine-diff` (call 80) showed nothing to take back
OPT-266: not exercised, no repeated search for a linked section under `docs/meta/`
OPT-282: helped, P1 call 81 ran `--claims --unclaimed` in place of the whole list, for under 1k of result
OPT-310: helped, one warning in each phase; the next 3 rounds of claims in P1 and the next 2 in P2 ran without the type check, which ran before each commit
OPT-311: not exercised, P1's full `verify` failed on the exceptions page, not on read-by blocks
OPT-312: helped, warned at P1 call 60 and P2 call 79; both whole runs went to the background, and the rounds after them used `--only`
OPT-314: helped, P2 ran `truth-check.test.ts` in call 69, before the long checks, and its full `verify` passed
OPT-317: not exercised, the one scoped check took 135 s and came after the full `verify`
OPT-318: no effect, the handoff quoted one of C3's page sentences, and P2 call 14 printed four sections whole (28k of carry)
OPT-327: not exercised, at most 5 test files recorded at once
OPT-025: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-217: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
OPT-313: not exercised, probe matched nothing
OPT-315: not exercised, probe matched nothing
OPT-316: not exercised, probe matched nothing
OPT-319: not exercised, probe matched nothing
OPT-320: not exercised, probe matched nothing
OPT-321: not exercised, probe matched nothing
OPT-322: not exercised, probe matched nothing
OPT-323: not exercised, probe matched nothing
OPT-324: not exercised, probe matched nothing
OPT-325: not exercised, probe matched nothing
OPT-326: not exercised, probe matched nothing
