# Tips from the run of `rulings-hooks-and-places`

**Status:** IDEA, 2026-12-30
**Related:** `scripts/hooks/edit-advice.mjs`, `scripts/grammar-rows.ts`

The run took 4 phases against `size` 2: $25.26, 8.6M weighted tokens and about 130 critical-path minutes. Carry below is the weighted cost of holding a result to the phase's end.

## Problem

Token findings:

1. **Claim rows and wide greps printed with their long quotes** (`wide-greps-while-mapping`): about 440k of carry, about 270k avoidable (medium confidence).
   - P1 calls 10, 12, 13, 14, 17, 18, 24, 30 and 31: 176k. Call 17 printed three slices of claim files, 8k tokens.
   - P2 calls 10, 13, 16, 17, 19 and 31: 169k, several on the same claim files.
   - P3 call 57: 14k. P4 calls 11 and 41: 83k. Call 11 read 75 lines of `src/grammar/hooks/joined.ts`, 34 KB; the same lines without their `quote` text are 18 KB.
   - P1 cut the quotes with a `sed` of its own in at least six calls (18, 24, 31, 35, 47 and 67), and P3 in call 71. Counts per file and rows without quotes would have cost about 170k.
2. **A cluster's code read in the phase before the one that built it** (`owner-reads-code-whole-while-mapping`): about 330k of carry, about 220k avoidable (medium-low confidence).
   - P2 read C2's solver code in 17 calls between 44 and 69, 217k of carry, while C1's claims and scoped check ran. That took its context from 215k to 307k, past the 300k threshold, and it built none of C2. P3 then read `translate-phrase-hooks.ts`, `translate-reading.ts`, `match.ts`, `translate.ts` and their tests again (calls 8 to 21).
   - P1 read the parser's sites for C1 (calls 32 to 50, 65 and 67, about 115k), had 11k of context left, and handed off with no cluster built. P2 read `enforce-word.ts`, `enforce.ts`, `enforce-structure.ts` and `mark-context.ts` again (calls 8, 12 and 20).
   - The handoffs' facts were good, and part of these reads paid for them. Sites by line, and the bodies of the first cluster only, would have cost about 110k.
3. **The worktree's `AGENTS.md` loaded a second time** (`worktree-agents-md-reloaded`): about 10k tokens each at P1 call 8 and P3 call 9, about 115k with the carry, all avoidable (high confidence).

Time findings:

4. **A type check in front of each probe, and a false error from the type checker:** about 13 critical-path minutes avoidable (low confidence on the first part, medium on the second).
   - About 11 rounds ran `npm run -s typecheck && node scripts/reading.mjs probe …` or the like, 47 to 131 s each, with the owner waiting for the types before an answer that takes seconds (P2 calls 23 to 25; P3 calls 29, 31, 37, 39, 54 and 58; P4 calls 25 and 59). `reading.mjs` runs without the type check. One type check before each commit would take about 8 minutes less.
   - P2 calls 26 and 28, 5.4 minutes: an incremental `tsc` reported errors in a file nobody had changed, so the owner checked the commit's own state and then ran two checks from scratch. The fault is logged in `follow-ups.md`.
5. **A scoped check that could only fail:** 12.4 critical-path minutes, all avoidable (high confidence).
   - P2 call 57 ran the row check before the scoped check, joined with `&&`, and it stopped rightly: four claimed sentences waited for a reader. Call 60 looked up what that means, and call 61 ran `verify -- --changed` alone all the same.
   - The check took 777 s: 4 minutes of waiting for memory, then 166 test files. Only its `grammar rows` job failed, on those four sentences. The call ran into its 600 s timeout, and call 69 waited 141 s more.
   - The reader came only then (call 72, under a minute). C1 was also the phase's last cluster, so the full `verify` (call 83, 371 s) checked everything again.

## Sketch

1. **For finding 5: say that a claim nobody has compared stops every verify.** In `scripts/hooks/edit-advice.mjs`, the `grammar-row-edit` warning says to read the log when the verify does not start. Add there: when the log lists claims to compare, start their reader and stamp them first, since a scoped check fails on them too, after all its tests. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /grammar-rows -- [^;|]*--check[^;|]*&&[^;|]*verify/`
2. **For finding 4: probe before the types.** In `scripts/hooks/edit-advice.mjs`, widen the `claims-typecheck` warning to a command that runs both `typecheck` and `reading.mjs probe`, and add to its text: the probe runs without the type check and answers in seconds, so run it alone each round, and the type check once before the commit. Its test takes the command of P3 call 29. Confidence: medium. The native type checker of the story `effect-foundation` would shrink the cost further.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /typecheck[^;]*&& node scripts\/reading\.mjs probe/`
3. **For finding 1: print a section's claims without their quotes.** A mode of `scripts/grammar-rows.ts` that takes `PAGE#ID` and prints each claim with its file and line, its witness or `given` / `follows` and its `pending` reason, with the quote cut to a few words. Confidence: medium on the shape, low on the saving.
   - **Tier:** opportunity: wide-greps-while-mapping, 270k weighted tokens
4. **For finding 2: keep a later cluster's code out of a phase that will not build it.** A read hook that knows the handoff's clusters could answer a long read of a later cluster's file with its outline. Confidence: low.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, 220k weighted tokens
5. **For finding 3:** the fixes the ledger already lists under this key.
   - **Tier:** opportunity: worktree-agents-md-reloaded, 115k weighted tokens

## Open questions

1. **Should `verify -- --changed` itself stop before its tests when claims wait for a reader?**
   - (a) No: the warning of sketch 1 says it, and a scoped check still reports its tests.
   - (b) Yes: `scripts/verify.ts` stops after its lint step on such claims, with a line that names the reader. It needs nobody's attention, but it leaves tests out of a check, so it would be for the user to decide.

   **Recommendation:** (a) first, and (b) if a later retro finds such a check again (medium confidence).

## Ledger watch

OPT-153: not exercised, no foreign-word fence was written; `lint-md-balance.mjs` ran chained with other lints (P3 call 60, P4 call 36), and found nothing
OPT-154: no effect, no owner ran `--changed --lints`; P2's scoped check (call 61, 777 s, 166 test files) failed only in its lint step
OPT-161: not exercised, trigger not met: all three full `verify` runs passed
OPT-195: not exercised, trigger not met: no owner was seen sorting a list of over 100 examples; the matches are edit and probe scripts
OPT-207: helped, after the warning (P2 call 41) call 57 joined its checks with `&&`, and the scoped check did not start on a failed row check; no long check was seen running on after a failed short one
OPT-213: helped, P3 and P4 ran the word test and `lint:inventory-sides` before their commits; the lint found 2 faults in P4 (call 66) before C5's commit, and no `verify` failed on one
OPT-218: helped, P1 used `--summaries --grep` over all pages (call 23, about 2k tokens)
OPT-254: not exercised, no `verify` failed on a cite after a render
OPT-261: not exercised, trigger not met: P4's `engine-diff` (call 87) showed 1 changed answer, and nothing was taken back
OPT-266: not exercised, trigger not met: no owner was seen searching a page twice for a section it had the link to
OPT-282: not exercised, the `--claims` runs wrote a reader's brief; nobody was seen looking for sentences with no claim
OPT-294: no effect, the warning came with P2's full `verify` (call 83), and call 88 still waited 5.2 minutes on the exit line, with `mem-guard: stopped` as a second end; the guard stopped no job
OPT-306: helped, P2 ran the parser's whole claims (call 38) before its first scoped check, P3 and P4 the solver's before their full `verify`, and no check failed on a claim not tried
OPT-308: helped, P2 ran the parser's whole claims in the background beside its tests (call 38) and read the log before its scoped check (call 57)
OPT-309: helped, `page-readers` ran before each full `verify` (P2 call 81, P3 call 75, P4 calls 81 to 85), and none failed on stale read-by blocks
OPT-311: not exercised, trigger not met: no full `verify` failed on stale read-by blocks
OPT-312: helped, P2 and P4 ran the whole claims in the background; P3's one whole run was still in the foreground with nothing beside it (call 70, 234 s)
OPT-314: helped, P3 (call 55) and P4 (call 37) ran `truth-check.test.ts` before their long checks, and no `verify` failed on the import test
OPT-317: promote, trigger met: P2's scoped check of 777 s (call 61, 166 test files) was on C1, the only cluster the phase built, and the full `verify` (call 83, 371 s) was the next check; the owner still meant to build C2 when it started the check, and it piped the check to `tail`, which would have hidden a line printed before the tests
OPT-318: helped, P1's handoff held the page sentences of decision 3 for C5, which P4 built from it; P3 still printed a few thousand tokens of C2's sections (calls 24, 32 and 51)
OPT-025: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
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
OPT-310: not exercised, probe matched nothing
OPT-313: not exercised, probe matched nothing
OPT-315: not exercised, probe matched nothing
OPT-316: not exercised, probe matched nothing

## Sizes

The run took 4 phases against a first estimate of 2; phase 1's map forecast 3. Each cluster settled a few unlike lines across the parser, the solver, rows and pages.

- `rulings-replies-and-stand-ins`: 2 to 4, the same Definition of Done over a longer probe table, with a *should* carried into short replies.
- `rulings-stances-and-viewpoint`: 2 to 4, the same Definition of Done over nine lines on as many sites, and two more forms to refuse.
- The open stories outside the epic: left alone, since none settles pending claims.
