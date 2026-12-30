# Tips from the run of `rulings-numbers-and-spans.md`

**Status:** IDEA, 2026-12-30

**Related:** [`verify.ts`](../../../../scripts/verify.ts), [`edit-advice.mjs`](../../../../scripts/hooks/edit-advice.mjs), [`claim-checks.ts`](../../../../src/grammar/claim-checks.ts)

The run took three phases: $15.55, 5.3M weighted tokens, 111 minutes in the phases. The effort was `xhigh` and fitted: the story changed what the parser refuses, a solver encoding, and grammar rows with their pages. Savings below are estimates.

## Problem

Token findings:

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

Not findings:

- **P3 itself.** C5 opened a hole in the permission check. P2 found it by probing after its checks and had no room left to fix it. The work was needed.
- **P2's and P3's long checks** (`sweep`, `claims -- --solver`, `engine-diff`, `round-trip`): each ran once and the story's Definition of Done or a solver change asked for it.
- **P3's scoped check** just before its full `verify`: under 3 minutes.

## Sketch

2. **For finding 2:** have the message quote what it found, in `sentenceProblems` (`src/grammar/claim-checks.ts`): `says "the same number as", which speaks of a whole group, and no fill of its claims is of a group: give one claim a group's fill, or reword those words`. The other two messages of that function already quote the phrase. In the same change, have `scripts/claims.ts` name the first failing `PAGE#ID` and its problem on its summary line, so that a `tail -1` still shows it. Update the tests that quote either line. Confidence: high for the message, medium for the summary line.
   - **Tier:** needs-user: the message is in `src/`
   - **Probe:** `phase-owner: bash /claims -- [^;&|]*--only/`
3. **For finding 3:** have a full `npm run verify` run the `page readers` job first, before the build, and stop there on a stale block with the line `fix: npm run page-readers -- --write`, as the scoped check already prints. It fails in about 5 seconds instead of 9 minutes. The baseline and `--since` runs keep their order. Apply it with sketch 1 of `tips-from_rulings-nouns-and-describing-words.md`, which covers a full `verify` that fails for any other reason. Confidence: medium-high.
   - **Tier:** needs-user: it changes what the full check does when it fails, which is on no list of unattended kinds
   - **Probe:** `phase-owner: report /verify\W*: FAIL/`
