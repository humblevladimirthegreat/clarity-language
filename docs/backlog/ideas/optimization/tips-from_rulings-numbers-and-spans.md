# Tips from the run of `rulings-numbers-and-spans.md`

**Status:** IDEA, 2026-12-30

**Related:** [`verify.ts`](../../../../scripts/verify.ts), [`edit-advice.mjs`](../../../../scripts/hooks/edit-advice.mjs), [`claim-checks.ts`](../../../../src/grammar/claim-checks.ts)

The run took three phases: $15.55, 5.3M weighted tokens, 111 minutes in the phases. The effort was `xhigh` and fitted: the story changed what the parser refuses, a solver encoding, and grammar rows with their pages. Savings below are estimates.

## Problem

Token findings:

1. **Two phases mapped with wide greps: about 235k weighted tokens of carry, about 100k of it avoidable** (medium confidence on the cause, low on the amount).
   - P1 calls 7, 18, 25 and 30 printed whole claim or page lines (4k, 8k, 4k and 3k tokens; 119k of carry). Its report names two of them.
   - P3 calls 10, 11, 14, 15, 17 and 20 printed 4k to 6k tokens each (116k of carry). In call 10 the pattern `d<` also matched every `Record<`.
   - A count of hits per file first, then the files that matter, would have cost about 135k.
2. **The message of one claim check does not say which words set it off: about 125k weighted tokens and 2 minutes in P1** (high confidence on the cause).
   - Call 53 added *A number may start at its point …, and it is the same number as `g+0.5`*. The check answered `speaks of a whole group, and no fill of its claims is of a group`. What set it off was *the same … as* (`SAME_AS` in `claim-checks.ts`), which the message leaves out.
   - The owner reworded the start of the sentence instead (call 54, 37k), got the same message, and read the check's code to find the cause (calls 55 and 56, 58k). Call 57 put the first wording back and passed.
   - Call 51 (31k) ran the claims again only to see a failure that `tail -1` had cut in call 50. P2 call 50 (36k) did the same after a `tail -6`, though it also read the list of nouns it needed.
   - With the words named, call 54 would have been the fix, and calls 55 and 56 would not have run.

Time findings:

3. **P1's full `verify` failed on two stale read-by blocks, and no full run followed: about 14 critical-path minutes after the failure, about 13 avoidable** (high confidence on the cause, medium on the amount).
   - Call 66 took 556 s and failed only on `page readers`, a job of about 5 s. The owner had changed claims after its last `page-readers -- --write`.
   - Call 67 wrote the blocks and ran the scoped check (376 s). `.runner/rules/conducting.md` asks for that check.
   - With no passing full run to reuse, 7.4 minutes went by before P2 started, most of it the gate's own `verify` and `npm test`. After P2, whose full `verify` passed, the gate's `verify` took 5 s.
   - The write before the full `verify` would have cost seconds. One more full `verify` in place of the scoped check would have cost about 5 minutes and saved the gate's.
   - It is the cause of finding 1 in `tips-from_rulings-nouns-and-describing-words.md`. OPT-307, which chains the quick checks before a full `verify`, reached `main` only after this phase.
4. **P1 waited on two whole runs of `npm run claims` in the foreground: about 5 critical-path minutes** (high confidence on the cause, medium on the amount).
   - Call 39 held the owner for 6.8 minutes, 183 s of it the claims, while the start baseline still built. The owner had just written that the claims would run in the background while it started C2.
   - Call 64 ran them again (127 s) after the reader's round, just before the full `verify`.
   - The `parser-with-grammar` warning, which asks for that first whole run, does not say to run it in the background. It says so only of the solver's.
   - P2 call 79 ran the solver's whole claims in the foreground too, but beside a sweep that it also waited for, so it is not counted.

Not findings:

- **P3 itself.** C5 opened a hole in the permission check. P2 found it by probing after its checks and had no room left to fix it. The work was needed.
- **P2's and P3's long checks** (`sweep`, `claims -- --solver`, `engine-diff`, `round-trip`): each ran once and the story's Definition of Done or a solver change asked for it.
- **P3's scoped check** just before its full `verify`: under 3 minutes.

## Sketch

1. **For finding 1:** no new fix, since the opportunity already lists the candidates. Confidence: low.
   - **Tier:** opportunity: wide-greps-while-mapping, about 100k weighted tokens per run
2. **For finding 2:** have the message quote what it found, in `sentenceProblems` (`src/grammar/claim-checks.ts`): `says "the same number as", which speaks of a whole group, and no fill of its claims is of a group: give one claim a group's fill, or reword those words`. The other two messages of that function already quote the phrase. In the same change, have `scripts/claims.ts` name the first failing `PAGE#ID` and its problem on its summary line, so that a `tail -1` still shows it. Update the tests that quote either line. Confidence: high for the message, medium for the summary line.
   - **Tier:** needs-user: the message is in `src/`
   - **Probe:** `phase-owner: bash /claims -- [^;&|]*--only/`
3. **For finding 3:** have a full `npm run verify` run the `page readers` job first, before the build, and stop there on a stale block with the line `fix: npm run page-readers -- --write`, as the scoped check already prints. It fails in about 5 seconds instead of 9 minutes. The baseline and `--since` runs keep their order. Apply it with sketch 1 of `tips-from_rulings-nouns-and-describing-words.md`, which covers a full `verify` that fails for any other reason. Confidence: medium-high.
   - **Tier:** needs-user: it changes what the full check does when it fails, which is on no list of unattended kinds
   - **Probe:** `phase-owner: report /verify\W*: FAIL/`
4. **For finding 4:** in `scripts/hooks/edit-advice.mjs`, have the `parser-with-grammar` warning ask for `npm run claims > tmp/scratch/claims-parser.txt 2>&1` in a call of its own with `run_in_background`, started before the next cluster's work, its log read before the first scoped check. Update `edit-advice.test.ts`. Confidence: medium, since the `claims-brief` warning already says *in the background* and P1 call 64 did not follow it.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /npm run (?:-s )?claims(?: -- --solver)? *(?:>|2>|\||;|$)/`

## Open questions

- **For sketch 4, is a warning enough?** The other shape is a rule in `hooks.bash` that refuses a whole `npm run claims` in the foreground, once per agent, as `deny-baseline-wait.mjs` does for a wait. A new deny hook is the user's to approve. **Recommendation:** the warning first, and the refusal only if a later run waits again on a whole claims run after it (medium confidence).

## Ledger watch

OPT-153: helped, P2 wrote the escaped `&lt;…&gt;` on its first draft and ran `lint-md-balance.mjs` once (call 43) before the scoped check, and no check failed on it
OPT-154: not exercised, no owner ran `--lints`, and all four scoped checks passed first time
OPT-161: not exercised, no recording step named a failing test, and the one failed full `verify` failed on `page readers`
OPT-195: not exercised, no owner printed a list of over 100 examples to sort by hand
OPT-207: no effect, P1 call 48 went on through the typecheck, the claims, the tests and the lints after a row check that had failed, joined by `;`
OPT-213: helped, P2 and P3 ran the named interpreter tests before their scoped checks, and P2 the word test before C5's commit, and no check failed on one of them
OPT-218: not exercised, trigger not met: P1 call 17 printed the summaries of two pages, about 2k tokens
OPT-254: not exercised, no render named a cite and no `verify` failed on one
OPT-261: not exercised, `engine-diff` in P2 and P3 showed nothing to take back
OPT-282: not exercised, no owner looked for sentences with no claim
OPT-304: no effect, both phases passed the brief's sections with `--only` before each reader and no launch was refused, but P1 call 64 (127 s) and P2 call 79 ran the whole claims in the foreground
OPT-305: helped, P2 took one whole batch for C5, with the `--only` claims before it and the word test before the commit (calls 78 and 80), and no whole check ran twice
OPT-306: helped, P1 ran the parser's whole claims (call 39, which found two failures) before its first scoped check and P2 the solver's before its full `verify`, and no check failed on a claim
OPT-307: helped, P3 chained the three quick checks before its scoped check (call 45), and that check and the full `verify` passed; P1 and P2 started before it landed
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
OPT-266: not exercised, probe matched nothing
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
