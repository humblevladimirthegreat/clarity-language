# Tips from the run of `solver-words-on-an-adjective.md`

**Status:** IDEA, 2027-01-02

Two phases, one subagent, 97 minutes, 4.0M weighted tokens, $11.88. P1 is `ae41abae` (43 minutes) and P2 is `a7fa186d` (54 minutes). Avoidable amounts below are estimates.

## Problem

Token findings:

1. **Owners read code in long slices while mapping**: about 130k avoidable (medium confidence on the cause, low on the amount).
   - P2 calls 12, 13, 28, 30 to 32 and 36 to 38 carried about 225k. About 100k of it was code that no commit of P2 changed: `match.ts` (two slices), `normalize.ts`, `translate-marks.ts` and `translate-ability.ts`. Calls 12 and 28 read 730 lines of `translate.ts`, where the phase changed about 40.
   - `match.ts` and `translate-ability.ts` were closed by P1. The handoff's *Facts* named the new functions, but not how `match.ts` compares a wrapped adjective with *can*, which P2 looked for in calls 35 and 36.
   - P1 calls 8 to 12, 23 and 24 carried about 160k, mostly code that C1 did change, so about 30k of that is counted.
2. **P1 printed wide search results whole** (its *Inefficient* line): about 100k avoidable (medium confidence).
   - Calls 17 and 18 ran `outline -- --summaries --grep "/w/|before an adjective|one adjective"` over each band. Each matching section came with its whole summary and form lines: 15k tokens, 82k of carry. A list of the headings, then the four sections it read next, would have cost about 15k.
   - The greps of calls 6, 22 and 35 carried 64k, where hits per file first would have cost about 30k.
3. **Two calls were refused for a piped check and sent again whole** (P1 call 46, P2 call 75): about 67k avoidable (high confidence). Each was at 248k or more of context, and the next call repeated its edits.

Time findings:

4. **The heavy slot was held by another story**: 7.9 critical-path minutes (high confidence). P1's `engine-diff` (call 56) waited 6.7 minutes and then ran 71 s, with nothing beside it. P2's last `verify` (call 77) waited 1.2.
5. **A solver change had every claim asked again**: about 6 critical-path minutes in P1 (low confidence on the amount). P1's full `verify` built for 10.3 minutes, where P2's two, with the solver's claims cached, built for 4.8 and 2.2.
6. **P2 failed its first full `verify` on faults that seconds would have shown** (call 69): 5.2 critical-path minutes (high confidence). Two causes, each enough to fail it:
   - `scripts/lib/sweep.test.ts` and `src/spec/check-solve.test.ts` each use, as their sentence the solver can't read, one that C4 and C5 taught it to read. Each file runs in about 5 s. The `interpret-tests` warning, whose list the owner ran, names neither. `solver-follow-ups-2027-01-01` changed the sweep test's sentence for the same reason (`ab28195a3`).
   - Two claims changed after the lint round had no reader's stamp. The `grammar-row-edit` warning had named the `grammar-rows -- --check` line to run in front of the `verify`, and the owner ran the `verify` alone.
7. **The solver's whole claims ran twice side by side** (P2 calls 54 and 61): about 5 critical-path minutes avoidable (high confidence on the cause, low on the amount; the owner says about 10).
   - Call 54 ran `claims -- --solver` in the background, then `truth-check`. Five minutes later call 61 ran `verify` with `--since` and `--lints`, which runs the job `claims for the solver` too when no pass is kept.
   - The first took 594 s and the truth check 275 s after it. The owner had nothing else to do for 10.7 minutes. Another story's build ran at the same time, so the slowdown is not all the second copy's.

## Sketch

1. **For finding 1:** as the opportunity's entry says, a fix other than a sentence or a nudge, such as a read hook that answers a long code read with the file's outline. Low confidence.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, 130k weighted tokens`
2. **For finding 2, the summaries:** refines OPT-218, whose `--grep` still prints every match whole. In `scripts/outline.ts`, a flag `--names` beside `--summaries --grep` prints only each page and its matching headings with their line ranges. When a `--grep` without it matches more than 20 sections, a last line gives the count and names the flag. Test in `scripts/outline.test.ts`. Medium confidence.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /outline -- --summaries[^;&]*--grep/`
3. **For finding 2, the greps:** as the opportunity's entry says, hits per file first, then the files that matter. Low confidence on a fix.
   **Tier:** `opportunity: wide-greps-while-mapping, 35k weighted tokens`
4. **For finding 3:** as the opportunity's entry says. Low confidence on a fix.
   **Tier:** `opportunity: commit-refused-after-piped-check, 67k weighted tokens`
5. **For finding 4:** as the opportunity's entry says, `engine-diff -- --diff`, which runs for about a minute, could run beside one build above the free-memory floor, once its peak memory has been measured. Medium confidence.
   **Tier:** `opportunity: heavy-slot-wait, 7.9 critical-path minutes`
6. **For finding 5:** as the opportunity's entry says, a narrower key for kept answers; the claims' passes are keyed by the solver's whole code too (`solverBuiltFrom` in `scripts/claims.ts`). Low confidence.
   **Tier:** `opportunity: solver-change-asks-every-question, 6 critical-path minutes`
7. **For finding 6, the tests:** in `scripts/hooks/edit-advice.mjs`, the `interpret-tests` warning adds `scripts/lib/sweep.test.ts src/spec/check-solve.test.ts` to its `npm test` line, and says that each holds a sentence the solver can't read, to be swapped for another when it now can. High confidence.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /npm test -- [^;&|]*src\/interpret\//`
8. **For finding 6, the stamps:** as the opportunity's entry says, something that runs what a warning named before the full `verify`. Its minutes are those of sketch 7, not added to them. Low confidence.
   **Tier:** `opportunity: full-verify-fails-on-warned-golden, 5.2 critical-path minutes`
9. **For finding 7:** in `scripts/hooks/edit-advice.mjs`, the `claims-whole` warning adds: `verify -- --since REV --lints` runs the solver's claims too, so while a whole `claims -- --solver` runs, start no such `verify`; run the lints you need by name, and that `verify` once the claims have ended, when it finds their passes kept. The owner had this warning before call 61. Medium confidence.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /claims -- --solver *(?:>|2>|\||;|\)|$)/`

## Open questions

- **Finding 7: should the tool keep the second copy from starting?**
  - (a) The warning of sketch 9 alone.
  - (b) `scripts/claims.ts` records a whole run under way in the checkout, and a second one on the same key waits for it and reads its passes.
  - (c) `--lints` leaves out the solver's claims and the word test, which are no lints.
  - **Recommendation:** (a) now, medium confidence, and (b) when a later run does it again. (c) would let the lint round pass with claims untried, though the full `verify` still asks them.

## Ledger watch

- OPT-108: not exercised, no leaf wrote engine code; the fixtures that failed P2's `verify` are finding 6
- OPT-154: not exercised, no `--changed` check ran; the matches are handoff text
- OPT-161: not exercised, no recording step named a failing test
- OPT-180: harm, P2's `--since … --lints` round (call 61, 10.7 minutes) ran the solver's whole claims beside the background run of the same claims, and the full `verify` after it still failed, on two tests and on claims changed after the round
- OPT-195: not exercised, no owner sorted a list of over 100 examples by hand
- OPT-218: no effect, P1 used `--grep` in three calls, but two of them (17 and 18) printed 77 matching sections whole, 15k tokens and 82k of carry
- OPT-254: not exercised, no cite was refused by a render or a `verify`
- OPT-261: not exercised, trigger not met: P2 read `engine-diff` (call 52) before the long checks and took nothing back
- OPT-266: not exercised, trigger not met: P1 searched once for a section id (call 24) and read it in the next call
- OPT-311: not exercised, no full `verify` failed on stale read-by blocks
- OPT-317: not exercised, no scoped check ran its tests
- OPT-327: not exercised, each recording named a few test files
- OPT-328: not exercised, no sentence was without a verdict
- OPT-329: not exercised, no exception field changed; P1 ran the `--check` (call 61) and the page was current
- OPT-345: helped, both owners ran the coverage test before their first `verify`, and no `verify` failed on it or on a page lint
- OPT-353: helped, the reader of two claims ran `claims -- --words` (calls 1 and 6) for what a group holds
- OPT-355: no effect, the hook fired for P2's owner (call 21) and the reader; the owner then still read rows with `grep` and `sed` (calls 27, 63 and 64) and ran no `--show`, at a small cost (about 11k of carry)
- RUN-051: helped, `diagnose-background` fired twice (P1 call 64, P2 call 61), and each owner went on with no rerun; no heredoc call hung
- RUN-065: no effect, it fired at P2 call 39, the fourth one-lookup turn in a row; calls 48 to 50 were single turns again, about 100k
- RUN-071: not exercised, no second fire came
- RUN-101: not exercised, no handoff was parked
- RUN-123: not exercised, trigger not met: the longest run of lookup turns past 150k was four (P2 calls 36 to 39, about 130k)
- RUN-152: not exercised, the pack has no *Machine stops* section
- RUN-198: helped, P1 changed `src/grammar/residue/phase.ts` with `write_text` (call 60), got the `grammar-row-edit` warning, ran what it names (call 61), and its full `verify` passed at the first try
- RUN-285: not exercised, no cluster made a shared function refuse more
- RUN-309: not exercised, the warning came at P2's start, but C4 and C5 share `translate.ts` and `adjective-words.ts`, so the owner rightly kept both
- OPT-025: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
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
- OPT-182: not exercised, probe matched nothing
- OPT-183: not exercised, probe matched nothing
- OPT-186: not exercised, probe matched nothing
- OPT-187: not exercised, probe matched nothing
- OPT-199: not exercised, probe matched nothing
- OPT-200: not exercised, probe matched nothing
- OPT-217: not exercised, probe matched nothing
- OPT-222: not exercised, probe matched nothing
- OPT-224: not exercised, probe matched nothing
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
- OPT-264: not exercised, probe matched nothing
- OPT-265: not exercised, probe matched nothing
- OPT-271: not exercised, probe matched nothing
- OPT-272: not exercised, probe matched nothing
- OPT-277: not exercised, probe matched nothing
- OPT-278: not exercised, probe matched nothing
- OPT-282: not exercised, probe matched nothing
- OPT-284: not exercised, probe matched nothing
- OPT-286: not exercised, probe matched nothing
- OPT-293: not exercised, probe matched nothing
- OPT-295: not exercised, probe matched nothing
- OPT-296: not exercised, probe matched nothing
- OPT-297: not exercised, probe matched nothing
- OPT-299: not exercised, probe matched nothing
- OPT-303: not exercised, probe matched nothing
- OPT-313: not exercised, probe matched nothing
- OPT-316: not exercised, probe matched nothing
- OPT-320: not exercised, probe matched nothing
- OPT-321: not exercised, probe matched nothing
- OPT-322: not exercised, probe matched nothing
- OPT-323: not exercised, probe matched nothing
- OPT-324: not exercised, probe matched nothing
- OPT-325: not exercised, probe matched nothing
- OPT-326: not exercised, probe matched nothing
- OPT-330: not exercised, probe matched nothing
- OPT-332: not exercised, probe matched nothing
- OPT-333: not exercised, probe matched nothing
- OPT-334: not exercised, probe matched nothing
- OPT-335: not exercised, probe matched nothing
- OPT-336: not exercised, probe matched nothing
- OPT-337: not exercised, probe matched nothing
- OPT-338: not exercised, probe matched nothing
- OPT-339: not exercised, probe matched nothing
- OPT-340: not exercised, probe matched nothing
- OPT-341: not exercised, probe matched nothing
- OPT-342: not exercised, probe matched nothing
- OPT-343: not exercised, probe matched nothing
- OPT-344: not exercised, probe matched nothing
- OPT-346: not exercised, probe matched nothing
- OPT-347: not exercised, probe matched nothing
- OPT-350: not exercised, probe matched nothing
- OPT-351: not exercised, probe matched nothing
- OPT-352: not exercised, probe matched nothing
- OPT-354: not exercised, probe matched nothing
- OPT-356: not exercised, probe matched nothing
- OPT-357: not exercised, probe matched nothing
- RUN-026: not exercised, probe matched nothing
- RUN-027: not exercised, probe matched nothing
- RUN-038: not exercised, probe matched nothing
- RUN-060: not exercised, probe matched nothing
- RUN-062: not exercised, probe matched nothing
- RUN-074: not exercised, probe matched nothing
- RUN-075: not exercised, probe matched nothing
- RUN-081: not exercised, probe matched nothing
- RUN-083: not exercised, probe matched nothing
- RUN-084: not exercised, probe matched nothing
- RUN-085: not exercised, probe matched nothing
- RUN-093: not exercised, probe matched nothing
- RUN-094: not exercised, probe matched nothing
- RUN-095: not exercised, probe matched nothing
- RUN-096: not exercised, probe matched nothing
- RUN-097: not exercised, probe matched nothing
- RUN-098: not exercised, probe matched nothing
- RUN-103: not exercised, probe matched nothing
- RUN-104: not exercised, probe matched nothing
- RUN-110: not exercised, probe matched nothing
- RUN-111: not exercised, probe matched nothing
- RUN-112: not exercised, probe matched nothing
- RUN-119: not exercised, probe matched nothing
- RUN-121: not exercised, probe matched nothing
- RUN-132: not exercised, probe matched nothing
- RUN-150: not exercised, probe matched nothing
- RUN-151: not exercised, probe matched nothing
- RUN-196: not exercised, probe matched nothing
- RUN-197: not exercised, probe matched nothing
- RUN-206: not exercised, probe matched nothing
- RUN-209: not exercised, probe matched nothing
- RUN-214: not exercised, probe matched nothing
- RUN-242: not exercised, probe matched nothing
- RUN-247: not exercised, probe matched nothing
- RUN-248: not exercised, probe matched nothing
- RUN-250: not exercised, probe matched nothing
- RUN-251: not exercised, probe matched nothing
- RUN-253: not exercised, probe matched nothing
- RUN-259: not exercised, probe matched nothing
- RUN-268: not exercised, probe matched nothing
- RUN-269: not exercised, probe matched nothing
- RUN-273: not exercised, probe matched nothing
- RUN-274: not exercised, probe matched nothing
- RUN-279: not exercised, probe matched nothing
- RUN-280: not exercised, probe matched nothing
- RUN-287: not exercised, probe matched nothing
- RUN-289: not exercised, probe matched nothing
- RUN-298: not exercised, probe matched nothing
- RUN-301: not exercised, probe matched nothing
- RUN-302: not exercised, probe matched nothing
- RUN-303: not exercised, probe matched nothing
- RUN-304: not exercised, probe matched nothing
- RUN-305: not exercised, probe matched nothing
- RUN-306: not exercised, probe matched nothing
- RUN-307: not exercised, probe matched nothing
- RUN-308: not exercised, probe matched nothing
