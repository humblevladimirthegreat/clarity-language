# Tips from the run of `parser-and-writers-follow-ups-2026-12-29.md`

**Status:** IDEA, 2026-12-30 (retro of `parser-and-writers-follow-ups-2026-12-29.md`).

Two phases, 6 subagents: 8.7M weighted tokens, $27.27, 140 minutes of phases. P1 is the first phase, P2 the second; the leaves C2 to C5, C2b and C3b are P2's. Savings are estimates.

## Problem

Token findings:

1. **C2 and C3 stopped at their context threshold half done, and C2b and C3b read the same files again** (high confidence on the cause, low on the amount). C2 had two parser items and finished one (281k of context). C3 had five sentences and finished three (229k). The later leaves read 26 files an earlier leaf had read: 41 calls, 304k of carry. The owner also wrote two more briefs and reviewed two more hand-backs. About 300k in all; a brief per item, with the shared files in one leaf, would still have read some of them twice. C2b ran after C2 for 27 minutes, but both change `src/parse/mark-context.ts` and `src/parse/grammar/modifier-rules.ts`, so those minutes are not counted as avoidable.
2. **C5 twice sent two wait loops in one message** (high confidence). It waited for `english-helper-recall` in calls 23 and 24, then 25 and 26, each up to 170 s. Each message took 5.7 minutes, past the 5-minute prompt cache, and the next API call wrote the context again: 143k each, where about 15k would do. About 255k avoidable.
   - The `long-turn` nudge came only after the second pair (08:00:12). At the end of the first pair (07:54:26) it was due and silent: call 24 ended with exit code 1, and `count-calls` is registered for `PostToolUse` alone, which appears not to run after a failed call.
3. **P1 searched four turns for a sentence that is refused with no rejection id** (high confidence on the cause, medium on the amount). `src/grammar/claims.test.ts` pinned one, and C1 gave that sentence an id, as its item asked. Calls 53 to 57 tried hand-written lists, then random sentences, at 270k of context: about 130k, where the random list alone would have cost about 35k. About 95k avoidable.
4. **Both owners got a second copy of `AGENTS.md`** (high confidence on the cause, medium on the amount). It came at their first Read under the run worktree (P1 call 10, P2 call 6), about 10k tokens each: about 48k a phase with the carry, 95k in all.

Time findings:

5. **C2 and C2b each ran a whole scoped check that failed on a fault the row check finds in under a minute** (high confidence). In both, the scoped check after the fix was a whole run again.
   - C2, calls 59 to 61 (5.7 minutes): a cite with no teaching witness. The row check it ran later (call 69) took 43 s.
   - C2b, calls 50 and 51 (3.8 minutes): a quote that left out the sentence's link. Its rerun (call 52) took 2.8.
   - The `grammar-row-edit` warning names the row check, but it came with C2's call 59 and C2b's call 52, too late. Both leaves had changed the rows through a data file (`export default { "src/grammar/…": … }`) that a small script applied, and the warning did not fire on those calls.
   - Its command could not have passed either. It joins the row check to the verify with `&&`, and `grammar-rows -- --check` exits 1 on every new claim that no reader has compared, which is always so in a leaf: C2's call 69 had 0 findings and exit code 1.

   About 7 critical-path minutes and 100k avoidable.
6. **P1 ran a scoped check of 519 s, then the full `verify` of 469 s, on its only cluster** (medium confidence). The scoped check (call 51) chose 136 test files, so it took longer than the full one. It failed on the one test of finding 3, and the owner fixed that and went on to the full `verify` (call 62). `.runner/agents/phase-owner.md` says that a last cluster takes no `--changed`, but the owner still meant to go on with C2 then, at 262k of context. About 8 critical-path minutes avoidable.
7. **P2's `engine-diff` waited for the heavy slot** (high confidence). Another story's start baseline held it for over 6 minutes (calls 39 and 43). The owner had 0.6 minutes of other work, then waited 7.8. About 6 critical-path minutes avoidable.
8. **C2 started a scoped check in the same message as the edit it was to check, and the edit was refused** (high confidence). A hook refused call 62 for chaining two checks, so its row fix was never made. Call 63 started the check on the old tree, and call 64 waited on it for 168 s before the leaf saw the refusal. It stopped the check (call 67) and started again (call 71). 3.9 critical-path minutes and about 70k avoidable.

Not findings:

- **P1's preflight** (29k to 194k of context in 34 calls): ten items had to be held against their pages, and one was sent on. How much of it was too much was not measured.
- **P2's solver claims in the foreground** (call 50, 5.4 minutes): the warning already says to run them in the background, and under 5 minutes were avoidable.
- **The approach:** the root-cause idea came at P2's call 58, after the last cluster, so no phase built more cases after it.

## Sketch

1. **For finding 1:** the sizing rule the ledger already holds: at most about two unrelated faults of the parser, the reader or the realizer a leaf, and one when the item adds a token type or a grammar row. Confidence: medium.
   - **Tier:** opportunity: leaf-sized-past-its-context, 300k weighted tokens
2. **For findings 2 and 8:** the rule the ledger already holds for `guard-long-output.mjs`: refuse a leaf's check or wait loop when an earlier call of the same message is one. It would have refused C5's calls 24 and 26. It covers C2's calls 63 and 64 only if a call that was itself refused counts as an earlier one, so count those too. Confidence: medium-high.
   - **Tier:** opportunity: leaf-checks-outlast-prompt-cache, 325k weighted tokens and 3.9 critical-path minutes
3. **For finding 2, the silent nudge:** register `count-calls` for `PostToolUseFailure` too, in `.runner/node_modules/story-runner/hooks.json`, and have `count-calls.mjs` print the event's own name as `hookEventName`. First check in a trial that this event runs after a Bash call that exits 1, and that it takes `additionalContext`. Its test: a turn of two waits whose last call fails gets the nudge. Here it would have saved the second rewrite, about 128k. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `hook long-turn`
4. **For finding 3:** when the test breaks again, have it find its own sentence: try a short fixed list of candidates and take the first that is refused with no id, failing with a message that says how to find another. It is in `src/grammar/claims.test.ts`. Confidence: low.
   - **Tier:** deferred: a later retro finds another owner that searched for a sentence for the *no rejection id* case of `src/grammar/claims.test.ts`
   - **Probe:** `phase-owner: bash /no rejection id/`
5. **For finding 4:** the `claudeMdExcludes` trial the ledger already describes. Confidence: medium.
   - **Tier:** opportunity: worktree-agents-md-reloaded, 95k weighted tokens
6. **For finding 5, the exit code:** a flag `--uncompared-ok` on `scripts/grammar-rows.ts`: with `--check`, claims that wait for a reader are still listed but do not fail the run. The `grammar-row-edit` warning in `scripts/hooks/edit-advice.mjs` then gives a leaf the command `npm run -s grammar-rows -- --check --prose --uncompared-ok > tmp/scratch/grammar-rows.log`, to pass before each scoped check, in a call of its own. Confidence: high.
   - **Tier:** unattended
   - **Probe:** `worker: bash /grammar-rows -- --check/` or `worker: edit src/grammar/**/*.ts`
7. **For finding 5, the late warning:** the edit-time hook (`.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs`) also takes as edited the repo paths that are keys of an `export default {…}` in a heredoc written under `tmp/scratch/`, when the same command runs a script on that file. Its test uses C2's call 45. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `worker: bash /export default \{[^]*src\/grammar\//`
8. **For finding 6:** `verify -- --changed` says, before its tests start, when it chose over about 100 test files: this takes about as long as the full `verify`, so when no other cluster follows, stop it and run that one. It is a line in `scripts/verify.ts`. Confidence: low, since one run is not enough to set the number.
   - **Tier:** deferred: a later retro finds another scoped check of over 5 minutes on a phase's last cluster, right before its full `verify`
   - **Probe:** `phase-owner: bash /verify -- --changed/`
9. **For finding 7:** no new fix. Confidence: high on the cause.
   - **Tier:** opportunity: heavy-slot-wait, 6 critical-path minutes

## Open questions

1. **Finding 5: a flag, or the default in a unit worktree?** `grammar-rows -- --check` could leave uncompared claims out of its exit code whenever it runs in a unit worktree, with nothing to remember. But `verify` runs the same command there, and its result would change too. **Recommendation:** the flag (medium confidence).

## Ledger watch

OPT-025: not exercised, trigger not met: no worker spent 3 calls on a `no verdict` sentence; C3b's two searches of the log (calls 26 and 27) were for stale blocks and stamps
OPT-046: not exercised, no scoped check of the leaves printed an unbaselined note
OPT-080: no effect, C5 started its recall run in the background at once and ran no `--check`, but sent its polls two to a message, and two whole-context rewrites followed (286k, finding 2)
OPT-154: not exercised, P1's one scoped check (call 51) ran with no `--lints` before it and failed on a test, not on a lint job; P2 ran no scoped check of its own
OPT-161: not exercised, no recording step named a failing test, and both full `verify` runs passed
OPT-195: not exercised, trigger not met: no owner was seen printing a list of over 100 examples to sort by hand
OPT-218: not exercised, P1 call 12 printed the summaries of one page, cut with `head`
OPT-224: no effect, 1 `long-turn` fire (C5), after its second message of two waits; 2 calls wrote the whole context again (286k, finding 2); no leaf ran `engine-diff`
OPT-226: not exercised, P2 read one law break (call 52), not over 100
OPT-254: not exercised, no render was seen naming a cite, and both full `verify` runs passed
OPT-261: not exercised, trigger not met: P2 ran `engine-diff` (call 39) before the long solver checks (call 50) and took nothing back for it
OPT-281: no effect, C2 (calls 54 and 76) and C2b (call 53) still ran `verify -- --last` through a `grep -v`, mostly to drop stamp lines; C3b's check did fold its 3 uncompared claims into one line
OPT-308: helped, P1 ran the parser's whole claims in the background (call 59) and read the log (call 61) before its full `verify`; P2 ran them in the foreground (call 50), 0.4 s since the passes were kept, but with the solver's 234 s behind them
OPT-309: helped, P1 ran `page-readers` in the command before its scoped check (call 51) and P2 wrote the blocks before its full `verify` (calls 51 and 54); no `verify` of an owner failed on stale read-by blocks
OPT-311: not exercised, trigger not met: both full `verify` runs passed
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
OPT-207: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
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
OPT-266: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-294: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
OPT-306: not exercised, probe matched nothing
OPT-310: not exercised, probe matched nothing
