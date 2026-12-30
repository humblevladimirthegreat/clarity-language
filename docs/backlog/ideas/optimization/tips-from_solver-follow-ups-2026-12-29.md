# Tips from the run of `solver-follow-ups-2026-12-29.md`

**Status:** IDEA, 2026-12-30 (retro of `solver-follow-ups-2026-12-29.md`).
**Related:** [the edit-time warnings](../../../../scripts/hooks/edit-advice.mjs), [the project's phase owner rules](../../../../.runner/agents/phase-owner.md)

Two phases, 11 subagents: 16.5M weighted tokens, $48.79, 169 minutes of phases. P1 and P2 are the phases. P2 ran two waves of leaves: C3 to C6, then C3b, C3c, C4b, C4c and C6b. Token amounts are weighted, and savings are estimates.

## Problem

Token findings:

1. **Each of the nine leaves loaded its worktree's `AGENTS.md`** (high confidence on the cause, medium on the amount). `worker` sets `omitClaudeMd`, but a leaf's first Read under `tmp/worktrees/` brought the file in, about 11k tokens, carried to its end: 43k to 81k a leaf, about 520k in all. Both owners had one copy only.
2. **Leaves sent long checks in one message** (high confidence). About 380k and 7 critical-path minutes.
   - C3b sent the claims with the word test, the sweep and the scoped check in one message (calls 65 to 67, 6.0 minutes). Its prompt cache ran out, so call 68 cost 279k, where about 28k would do.
   - C3c, the slowest leaf by 7 minutes, ran three scoped checks. It started the first (call 71, 474 s) before it had read a truth check that was still running, then changed the solver because of that check's findings. It sent the second (call 85) in one message with the claims that failed (call 83), so it failed on the same claim. Only the third counted. About 130k of the total.
3. **Claims were read as whole row lines** (medium confidence on the cause, low on the amount). Each claim is one long line, and a reader needed only a few of them. These reads carried about 325k, where about 85k would do: about 240k avoidable.
   - P1 calls 12, 15 and 16: a saved grep output read back, then two more prints of claim lines (202k).
   - C4 call 9: 222 lines of `src/grammar/fill-ask.ts`, for items it never reached (70k).
   - C6 call 3: 130 lines of `src/grammar/roles/core.ts`, of which it needed two (54k).
4. **P1 took six failing runs to write one test in `src/grammar/claims.test.ts`** (high confidence on the cause, low on the amount). Calls 42 to 51 tried one set of words after another. The messages (*finds no word to try*, *leaves no word out*) say that the words are wrong, not which would do. About 85k avoidable, since some of those calls did other work too.

Time findings:

5. **Three of the four first leaves stopped with most of their items open, so a second wave ran after the first** (high confidence on the cause, medium-low on the amounts). About 25 critical-path minutes and 400k.
   - C3 finished 1 of 4 items, C4 1 of 6, C6 2 of 4. C5 had two items and finished both. All four passed 200k of context.
   - The first wave took 34 minutes and the second 49. The leaf cap was 8, so eight leaves of one or two items could have started at once.
   - C3 and C4 spent about 660k and 510k before their first code edit, part of it on items they never started.
   - `outline --cluster` counts files. These items were unrelated faults, each with its own page, rows and functions.
6. **A solver change broke a test that no scoped check ran, so the full `verify` ran twice** (high confidence). About 8.5 critical-path minutes and 170k.
   - C4 let `sayAgain` answer a *should* that is only stated, which its brief did not ask for. Its scoped check passed and said that 185 test files were left out.
   - P2's full `verify` (call 72, 6.6 minutes) failed on `src/argument/ending.test.ts`. The fix took calls 73 to 77, then a second full `verify`, `engine-diff` and sweep (calls 78 and 79, 8.5 minutes).
   - The 13 test files of `src/argument/` take 4 seconds together.

Not findings:

- **P1's scoped check of 440 s on C1.** It failed only on claims no reader had compared, as its report says. It still showed that nothing else failed, and it was not run again. The full `verify` took 312 s.
- **P1's solver claims, run whole twice** (calls 38 and 89). The first tested a stricter check on every claim and found three faults. The second followed C2's changes. Under 5 minutes could have run beside other work.
- **Waits for memory.** Scoped checks of six leaves waited 24 s to 4 minutes for 15.6 GB to be free. The slowest leaf of the second wave waited 24 s, and C3 in the first wave was only 1.5 minutes behind C5, so little of it was critical.
- **The truth check's one difference that came from `main`.** C3b, C3c, C4c and the owner each traced it. That was one or two calls each, and `main` corrected the rule during the run.
- **File closure:** 23 reads of 4 closed files, 51k tokens. The later clusters had to change three of those files.
- **The approach:** no root-cause idea was written, and the story ran at its size.
- **The effort:** `xhigh` fitted. A wrong answer of the solver passes most checks unseen, and the merge found one (a denied act's order).

## Sketch

1. **For finding 1:** a `claudeMdExcludes` pattern for `tmp/worktrees/*/AGENTS.md`, as the open opportunity says. Try it first on one `worker` that Reads a file in a unit worktree. Confidence: high on the cause, medium on the fix.
   - **Tier:** opportunity: worktree-agents-md-reloaded, about 520k weighted tokens over nine leaves
2. **For finding 2:** the *Chained checks* rule of the runner's `guard-long-output.mjs` refuses a leaf's check when an earlier call of the same message runs one, with `claims`, `sweep` and `word-test` counted as checks. That would have stopped C3b's message and C3c's second scoped check. C3c's first one needs more: refuse a scoped check while a truth check the leaf started is still running (low confidence). Confidence in the first part: medium-high.
   - **Tier:** opportunity: leaf-checks-outlast-prompt-cache, about 380k weighted tokens and 7 critical-path minutes
3. **For finding 3:** a mode of `scripts/grammar-rows.ts` that prints the claims of one `PAGE#ID`, each with its file and line, its `given` / `follows` and its left-out reasons, cut to a set width. `--claims` takes a page or a band and lists sentences, and `--brief` writes only what has no stamp. Confidence: medium on the shape, low on the saving.
   - **Tier:** opportunity: wide-greps-while-mapping, about 240k weighted tokens
4. **For finding 4:** when a fill finds no word, or an `unanswered` slot leaves none out, the message of `src/grammar/claims.ts` also names two or three words that the other slots of the fill allow. Confidence: low, from one run.
   - **Tier:** opportunity: claims-test-words-by-trial, about 85k weighted tokens
5. **For finding 5, the rule:** one bullet in `.runner/agents/phase-owner.md`, then `npm run setup`: *Solver and reader items: give a leaf at most two unrelated ones, and one when it adds a table row, whatever `outline --cluster` says of its files. In `solver-follow-ups-2026-12-29` leaves with four to six items finished one or two, and a second wave took the rest.* It leaves the leaf cap as it is. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /unit-worktree -- add/`
6. **For finding 5, the count:** the same cause has now come up in eight retros.
   - **Tier:** opportunity: leaf-sized-past-its-context, about 400k weighted tokens and 25 critical-path minutes
7. **For finding 6, the warning:** the `interpret-tests` warning in `scripts/hooks/edit-advice.mjs` also names `src/argument/*.test.ts` in its test command (about 4 s): the argument map reads the solver's answers, and the scoped check does not select its tests. Change its test in `scripts/hooks/edit-advice.test.ts` with it. All nine leaves got this warning. Confidence: high that it would have shown this fault, medium on how often it will.
   - **Tier:** unattended
   - **Probe:** `worker: edit src/interpret/*.ts` or `phase-owner: edit src/interpret/*.ts`
8. **For finding 6, the scoped check itself:** the short list of tests that pin what the engine writes, which the open opportunity proposes for `scripts/lib/changed-scope.ts`, also takes `src/argument/ending.test.ts`. Confidence: medium.
   - **Tier:** opportunity: scoped-verify-misses-indirect-tests, about 170k weighted tokens and 8.5 critical-path minutes

## Open questions

- **Finding 5: a sentence, or a check of the brief?** (a) The sentence of sketch 5. (b) A hook that counts the numbered items in a `worker` prompt and warns past two. **Recommendation:** (a) first, since the count says nothing about how hard an item is (medium confidence). Take (b) if a later run gives a leaf four items again.

## Ledger watch

- OPT-025: not exercised, trigger not met: no worker spent 3 calls on a `no verdict` sentence; the log searches were for stamps and uncompared claims
- OPT-040: not exercised, every leaf ran `sweep -- --diff --base HEAD`, which read the base's counts from the clone's store, so no save was needed
- OPT-046: not exercised, no scoped check of the leaves was seen printing an unbaselined note; C3c set its edit aside once (call 79) over two stale stamps that came from the first wave's merge
- OPT-107: promote, trigger met: P2 renumbered table rows after each wave (calls 26 to 28, one refused and one failed, and call 42), though its brief had given provisional numbers
- OPT-154: not exercised, no `--lints` run; P1's one scoped check (call 54) failed on uncompared claims, not on a lint job
- OPT-161: not exercised, trigger not met: the full `verify` failed on `src/argument/ending.test.ts`, which no recording step had named
- OPT-195: not exercised, trigger not met: the owners' scratch scripts were edits and probes, and no list of over 100 examples was sorted by hand
- OPT-207: no effect, the warning came at P1 call 21 and P2 call 26; P1 call 53 and P2 call 76 still went on past a check with `;` or a pipe and were refused, then calls 54 and 77 used `&&`
- OPT-222: not exercised, `--jobs` is now 4 by default, so the leaves' `truth-check -- --rows` runs (33 to 75 s) needed no flag
- OPT-224: no effect, 1 `long-turn` fire (C3b), after a message of three checks; the next call wrote the whole context again (279k, finding 2); no leaf ran `engine-diff`
- OPT-254: not exercised, no owner's `verify` failed on a cite
- OPT-261: not exercised, trigger not met: `engine-diff` (P2 call 69) made the owner take nothing back; the long checks ran again because of the argument map's test
- OPT-281: no effect, C5 (call 54) still ran `verify -- --last` through a `grep -v`, C4c (call 62) ran `--last`, and C4b (call 64) and C3b (call 70) searched the log
- OPT-282: not exercised, the `--claims` runs wrote a reader's brief; nobody looked for sentences with no claim
- OPT-306: helped, both owners ran the solver's whole claims before their full `verify` (P1 call 89, P2 call 58), and no `verify` failed on a claim not tried; P1's parser pass came after its scoped check
- OPT-308: no effect, P1 changed the parser and ran the parser's whole claims in the foreground (call 89, 99 s behind the solver's 167 s) with nothing beside them
- OPT-309: helped, `page-readers` ran before both owners' full `verify` runs (P1 call 90, P2 calls 72 and 78), and none failed on stale read-by blocks
- OPT-311: not exercised, trigger not met: no full `verify` failed on stale read-by blocks
- OPT-312: helped, after the warning (P1 call 38) the later rounds used `--only` (calls 42 to 44), and P2 ran the whole claims in the background (call 58); P1's last whole run was still in the foreground (call 89)
- OPT-313: not exercised, trigger not met: engine code had changed before each whole claims run
- OPT-314: helped, P2 ran `truth-check.test.ts` with the merged tests (call 31) before its long checks, and no full `verify` failed on the import test
- OPT-315: helped, six of the eight leaves that changed grammar rows ran the row check with `--uncompared-ok` before their scoped check; C3c ran it only after its first one (call 77), which had failed on a quote the row check finds
- OPT-317: not exercised, trigger not met: P1's scoped check of 440 s was on C1, with C2 still to come
- OPT-039: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-080: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-124: not exercised, probe matched nothing
- OPT-125: not exercised, probe matched nothing
- OPT-129: not exercised, probe matched nothing
- OPT-131: not exercised, probe matched nothing
- OPT-137: not exercised, probe matched nothing
- OPT-143: not exercised, probe matched nothing
- OPT-145: not exercised, probe matched nothing
- OPT-153: not exercised, probe matched nothing
- OPT-158: not exercised, probe matched nothing
- OPT-162: not exercised, probe matched nothing
- OPT-173: not exercised, probe matched nothing
- OPT-176: not exercised, probe matched nothing
- OPT-179: not exercised, probe matched nothing
- OPT-180: not exercised, probe matched nothing
- OPT-182: not exercised, probe matched nothing
- OPT-183: not exercised, probe matched nothing
- OPT-186: not exercised, probe matched nothing
- OPT-187: not exercised, probe matched nothing
- OPT-199: not exercised, probe matched nothing
- OPT-200: not exercised, probe matched nothing
- OPT-213: not exercised, probe matched nothing
- OPT-217: not exercised, probe matched nothing
- OPT-218: not exercised, probe matched nothing
- OPT-226: not exercised, probe matched nothing
- OPT-229: not exercised, probe matched nothing
- OPT-231: not exercised, probe matched nothing
- OPT-239: not exercised, probe matched nothing
- OPT-240: not exercised, probe matched nothing
- OPT-244: not exercised, probe matched nothing
- OPT-249: not exercised, probe matched nothing
- OPT-252: not exercised, probe matched nothing
- OPT-257: not exercised, probe matched nothing
- OPT-258: not exercised, probe matched nothing
- OPT-260: not exercised, probe matched nothing
- OPT-264: not exercised, probe matched nothing
- OPT-265: not exercised, probe matched nothing
- OPT-266: not exercised, probe matched nothing
- OPT-271: not exercised, probe matched nothing
- OPT-272: not exercised, probe matched nothing
- OPT-277: not exercised, probe matched nothing
- OPT-278: not exercised, probe matched nothing
- OPT-284: not exercised, probe matched nothing
- OPT-286: not exercised, probe matched nothing
- OPT-293: not exercised, probe matched nothing
- OPT-294: not exercised, probe matched nothing
- OPT-295: not exercised, probe matched nothing
- OPT-296: not exercised, probe matched nothing
- OPT-297: not exercised, probe matched nothing
- OPT-299: not exercised, probe matched nothing
- OPT-303: not exercised, probe matched nothing
- OPT-310: not exercised, probe matched nothing
- OPT-316: not exercised, probe matched nothing
