# Tips from the run of `parser-and-writers-follow-ups-2026-12-29.md`

**Status:** IDEA, 2026-12-30 (retro of `parser-and-writers-follow-ups-2026-12-29.md`).

Two phases, 6 subagents: 8.7M weighted tokens, $27.27, 140 minutes of phases. P1 is the first phase, P2 the second; the leaves C2 to C5, C2b and C3b are P2's. Savings are estimates.

## Problem

Token findings:

2. **C5 twice sent two wait loops in one message** (high confidence). It waited for `english-helper-recall` in calls 23 and 24, then 25 and 26, each up to 170 s. Each message took 5.7 minutes, past the 5-minute prompt cache, and the next API call wrote the context again: 143k each, where about 15k would do. About 255k avoidable.
   - The `long-turn` nudge came only after the second pair (08:00:12). At the end of the first pair (07:54:26) it was due and silent: call 24 ended with exit code 1, and `count-calls` is registered for `PostToolUse` alone, which appears not to run after a failed call.
3. **P1 searched four turns for a sentence that is refused with no rejection id** (high confidence on the cause, medium on the amount). `src/grammar/claims.test.ts` pinned one, and C1 gave that sentence an id, as its item asked. Calls 53 to 57 tried hand-written lists, then random sentences, at 270k of context: about 130k, where the random list alone would have cost about 35k. About 95k avoidable.

Time findings:

5. **C2 and C2b each ran a whole scoped check that failed on a fault the row check finds in under a minute** (high confidence). In both, the scoped check after the fix was a whole run again.
   - C2, calls 59 to 61 (5.7 minutes): a cite with no teaching witness. The row check it ran later (call 69) took 43 s.
   - C2b, calls 50 and 51 (3.8 minutes): a quote that left out the sentence's link. Its rerun (call 52) took 2.8.
   - The `grammar-row-edit` warning names the row check, but it came with C2's call 59 and C2b's call 52, too late. Both leaves had changed the rows through a data file (`export default { "src/grammar/…": … }`) that a small script applied, and the warning did not fire on those calls.

   About 7 critical-path minutes and 100k avoidable.
6. **P1 ran a scoped check of 519 s, then the full `verify` of 469 s, on its only cluster** (medium confidence). The scoped check (call 51) chose 136 test files, so it took longer than the full one. It failed on the one test of finding 3, and the owner fixed that and went on to the full `verify` (call 62). `.runner/agents/phase-owner.md` says that a last cluster takes no `--changed`, but the owner still meant to go on with C2 then, at 262k of context. About 8 critical-path minutes avoidable.

Not findings:

- **P1's preflight** (29k to 194k of context in 34 calls): ten items had to be held against their pages, and one was sent on. How much of it was too much was not measured.
- **P2's solver claims in the foreground** (call 50, 5.4 minutes): the warning already says to run them in the background, and under 5 minutes were avoidable.
- **The approach:** the root-cause idea came at P2's call 58, after the last cluster, so no phase built more cases after it.

## Sketch

3. **For finding 2, the silent nudge:** register `count-calls` for `PostToolUseFailure` too, in `.runner/node_modules/story-runner/hooks.json`, and have `count-calls.mjs` print the event's own name as `hookEventName`. First check in a trial that this event runs after a Bash call that exits 1, and that it takes `additionalContext`. Its test: a turn of two waits whose last call fails gets the nudge. Here it would have saved the second rewrite, about 128k. Confidence: medium.
   - **Tier:** needs-user: it changes a hook of the runner, whose files are an installed package that git does not track and nobody edits here (`AGENTS.md`); make it in the runner's own repository, then run `npm run update`
   - **Probe:** `hook long-turn`
4. **For finding 3:** when the test breaks again, have it find its own sentence: try a short fixed list of candidates and take the first that is refused with no id, failing with a message that says how to find another. It is in `src/grammar/claims.test.ts`. Confidence: low.
   - **Tier:** deferred: a later retro finds another owner that searched for a sentence for the *no rejection id* case of `src/grammar/claims.test.ts`
   - **Probe:** `phase-owner: bash /no rejection id/`
7. **For finding 5, the late warning:** (OPT-315 fixed the command it gives) the edit-time hook (`.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs`) also takes as edited the repo paths that are keys of an `export default {…}` in a heredoc written under `tmp/scratch/`, when the same command runs a script on that file. Its test uses C2's call 45. Confidence: medium.
   - **Tier:** needs-user: it changes a hook of the runner, whose files are an installed package that git does not track and nobody edits here (`AGENTS.md`); make it in the runner's own repository, then run `npm run update`
   - **Probe:** `worker: bash /export default \{[^]*src\/grammar\//`
8. **For finding 6:** `verify -- --changed` says, before its tests start, when it chose over about 100 test files: this takes about as long as the full `verify`, so when no other cluster follows, stop it and run that one. It is a line in `scripts/verify.ts`. Confidence: low, since one run is not enough to set the number.
   - **Tier:** deferred: a later retro finds another scoped check of over 5 minutes on a phase's last cluster, right before its full `verify`
   - **Probe:** `phase-owner: bash /verify -- --changed/`
