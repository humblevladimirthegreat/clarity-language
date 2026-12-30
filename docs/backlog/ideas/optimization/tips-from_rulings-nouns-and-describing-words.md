# Tips from the run of `rulings-nouns-and-describing-words.md`

**Status:** IDEA, 2026-12-29

**Related:** [`edit-advice.mjs`](../../../../scripts/hooks/edit-advice.mjs), [`claims.ts`](../../../../scripts/claims.ts), [`verify.ts`](../../../../scripts/verify.ts)

The run took three phases: $17.65, 6.2M weighted tokens, 143 minutes in the phases and 20 in the gates between them. The effort was `xhigh` and fitted: the story changed parser refusals, solver encodings and grammar rows with their pages. Savings below are estimates.

## Problem

No cause was found that costs mostly tokens. Time findings:

1. **Two full `verify` runs failed, and neither ran again after the fix, so the gate checked everything itself: about 27 critical-path minutes after the failures, about 14 avoidable** (high confidence on the cause, medium on the amount).
   - P1 (call 81, 514 s) failed only on `page readers`, one stale read-by block. The owner wrote the block and ran `verify -- --since main --lints` (69 s). The gate then took 7.8 minutes for its scoped check and 2.2 for `npm test`.
   - P2 (call 76, 462 s) failed only on one claim (finding 2). Two scoped checks followed, 154 s for the fix (call 82) and 222 s for the handoff and a follow-up (call 86, 2 minutes of it a wait for memory). The gate then took 6.7 and 3.3 minutes.
   - A gate with a passing full `verify` to reuse mostly takes 5 to 22 seconds. One more full `verify` in each phase would have cost about 5 to 8 minutes, and P1's lint round, run before its full `verify`, about 1.
   - `.runner/rules/conducting.md`, on a phase's full `verify` that fails, tells the owner to check the fixes with `verify -- --changed`. It asks for a second full run only when stale blocks were the one fault and a Done item names `verify -- --since`. The agent file asks for one only after stale blocks too.
   - Finding 6 of `tips-from_parser-follow-ups-2026-12-28.md` is the same cause, in two phases of that run. Its sketch is not in the agent file or the ledger.
2. **A new parser refusal was tried on the claims of a few sections only, and a long check found the rest: about 9 critical-path minutes and 120k weighted tokens** (high confidence on the cause, medium on the amount).
   - P1 ran the claims of eight sections with `--only` (call 62), never the whole pass. The scoped check (call 73, 8.4 minutes) then failed on claims of `src/grammar/dependents/stand-in-vowels.ts` that the refusal broke. The whole parser pass takes about 1.7 minutes (102.8 s in P2, call 39).
   - P2 ran the parser's claims whole, and the solver's only with `--only` (calls 55, 56 and 71). The full `verify` failed on a solver claim of `topic.md#topic-pronoun`, which the refusal broke. The fix took calls 79 to 83, about 3.7 minutes and 170k; found earlier, it would have cost about 1 minute and 50k. The gate's time is in finding 1.
   - The `claims-brief` warning reached both owners and asks for both whole passes once the claims and the code are final. The `solver-long-checks` warning reached only P3.
3. **P3's `engine-diff` waited 6.5 minutes for the heavy slot** (high confidence). Call 63 ran for 58 s, behind the snapshot baseline of `checks-follow-ups-2026-12-29`, which had asked 41 s earlier.

Not findings:

- **The length of the scoped checks** (469, 662 and 535 s): other stories' builds, or this phase's own sweep and claims, ran beside them. How much each added was not measured.
- **P3's second whole pass of the claims and the sweep:** the first found a real fault in a section the probes had not named, and the second ran beside the scoped check.
- **The two listings P3's report names** (calls 57 and 64): about 35k of carry together.

## Sketch

1. **For finding 1:** have the tool that fails say what to run next. When a full `npm run verify` fails, `scripts/verify.ts` ends with one line: fix it, run the named tests of the fix, commit everything (the handoff too), and run `npm run verify` again, not `--changed`, since the runner's gate reuses only a full run that passed. In the same change, the sentence in `.runner/rules/conducting.md` (*When the phase's full `verify` fails*) and the one in `.runner/agents/phase-owner.md` (*So when the full `verify` failed only on stale generated blocks*) say this for every failure. Check first that nothing parses the end of that output. Confidence: medium-high.
   - Sketch 6 of `tips-from_parser-follow-ups-2026-12-28.md` also asks for a lint round before the last full `verify`. It would have caught P1's stale block in about a minute, so apply the two together.
   - **Tier:** unattended
   - **Probe:** `phase-owner: report /verify\W*: FAIL/`
2. **For finding 2:** replaces OPT-302, keeping its flag. The summary line of `claims -- --only` (`scripts/claims.ts`), which now says how many claims it did not try, also says to run the whole pass before the first scoped check when the parser or the solver changed. The `parser-with-grammar` warning in `scripts/hooks/edit-advice.mjs` adds: after a change to what the parser refuses or accepts, run `npm run claims` whole (about 2 minutes) before the cluster's first scoped check, and `npm run claims -- --solver` whole in the background, read before the full `verify`. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /claims -- [^;&|]*--only/`
3. **For finding 3:** nothing new; the open opportunity holds the fixes. Confidence: high on the cause.
   - **Tier:** opportunity: heavy-slot-wait, 6.5 critical-path minutes

## Open questions

- **What becomes of OPT-302?** Its **Harm:** line was met in P2, and one `harm` reverts an unattended entry. (a) Revert it, and lose `--only`. (b) Let sketch 2 supersede it and keep the flag. **Recommendation:** (b) (medium confidence): P3 tried three sections in 7.5 s with the flag, and the warnings of OPT-304 and OPT-305 name it.

## Ledger watch

OPT-153: not exercised, no foreign-word fence was seen written; the match is a chain of quick checks
OPT-154: no effect, P1 edited docs and ran no lint round before its full `verify` (call 81, 514 s), which failed only on `page readers`
OPT-161: not exercised, trigger not met: neither failed full `verify` failed on a test
OPT-180: no effect, P1 ran `--since main --lints` (69 s, passed) only after the full `verify` had failed on a read-by block that the round would have caught
OPT-195: not exercised, trigger not met: no list of over 100 examples was seen sorted by hand; the matches are edit scripts and probes
OPT-207: helped, the warning reached P1 (00:18) and P2 (01:12); the later scoped checks stood behind their short checks with `&&` (P1 call 73, P2 calls 49 and 82), though `guard-long-output` still refused P1 call 78 and P2 call 84
OPT-218: no effect, P1 call 35 printed the summaries of two pages, about 3k tokens, and P3 calls 13 and 17 cut theirs with `grep` and `sed`; no `--grep` was seen
OPT-254: not exercised, no full `verify` failed on a cite
OPT-261: not exercised, trigger not met: `engine-diff` ran in P1 (call 80) and P3 (call 63), and neither led to a change being taken back
OPT-266: not exercised, trigger not met: no owner was seen searching a page twice for a section it had the link to
OPT-282: not exercised, the owners wrote briefs of changed claims, and none was seen looking for sentences with no claim
OPT-302: harm, by its **Harm:** line: P2 ran the solver's claims only with `--only` (calls 55, 56 and 71), and its full `verify` failed on a claim of `topic.md#topic-pronoun` it had not tried (finding 2); in P3 the flag tried three sections in 7.5 s, and a whole run followed
OPT-304: no effect, the warning reached all three owners, but P1 ran neither whole pass and P2 not the solver's (finding 2)
OPT-305: no effect, P3 passed the word test (70 s) and the `--only` claims first, and still took two whole batches, since the first found a fault in a section it had not named; the warning did not reach P2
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
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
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
OPT-275: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-294: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
