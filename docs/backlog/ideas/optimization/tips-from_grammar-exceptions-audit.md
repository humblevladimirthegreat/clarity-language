# Tips from grammar-exceptions-audit

**Status:** IDEA, 2026-12-26 (retro of `grammar-exceptions-audit.md`).

Three phases and one fix session, no subagents: 6.0M weighted tokens, $18.93, 76 minutes in the phases. Calls are the numbers `token-report --story grammar-exceptions-audit --show main:<session>:N-N` gives, with session `cca0885e` for P1, `c11c4826` for the P1 fix, `bca4bbef` for P2 and `7f1f6523` for P3. Savings are estimates.

## Problem

Tokens:

1. **Owners read code and meta pages in long ranges while mapping** (P1 calls 7, 11, 16, 21, 22, 32; P3 calls 8, 15, 23, 25, 41): about 300k of carry where outlines and the named declarations would have cost about 125k, so **about 175k avoidable** (medium confidence on the cause, low on the amount).
   - P1 read `docs/meta/grammar-tables.md` lines 1 to 186 (37k), two ranges of `src/grammar/types.ts` (49k), and parts of `src/lint/grammar-absolutes.ts` and the design search (40k).
   - P3 read 156 lines of `src/grammar/knowing/channels.ts` (46k) and most of `scripts/grammar-exceptions.ts` and `src/grammar/summary-text.ts` (48k).
2. **`--mark-teaching` marked every witness of the files named, and the owner undid it by hand** (P3 calls 68 to 74): **about 130k and 2 minutes avoidable** (medium confidence).
   - The row check had 31 `teach` findings. The run over eight files marked 35 witnesses, and a new script, `unteach.py`, undid 33. A second run, over `hooks/core.ts`, marked 22, and the owner put the file back from a copy.
   - Calls 69 to 74 are five API calls at about 350k context, about 220k in all. Marking only the rows with a finding, then writing the reasons, takes about two (90k).
3. **P3 read again the pending sentences P1 had sorted** (P3 calls 11, 13 and 14, 130k of carry): **about 110k avoidable** (medium confidence on the cause, low on the amount).
   - P1 read them in calls 14 and 15 (55k), and its handoff listed those that may state an exception and said the others state none. P2's handoff gave most listed ones a row, a sentence and a rule.
   - P3 printed all 97 again, and the prose verdicts too. The listed ones alone would have cost about 20k.
4. **A test record made stale by a later edit cost a gate round and a fix session** (P1 calls 46, 49 and 50, then all of `c11c4826`): **84k and about 8 minutes avoidable** (high confidence).
   - The owner recorded `scripts/grammar-exceptions.test.ts` in call 46, then fixed its types in call 49, which made the record stale. It never recorded it again.
   - The scoped check after that edit passed. Its summary said only *1 test files in the checkout, not only this change, with no current doc-reads record*, with no name, though the file was the owner's own. The full `verify` (338 s) passed too, and the runner's gate refused the phase.
   - The warning of OPT-146 reached the owner and it did record. What was missing is a word after the second edit.
5. **The scoped check missed a second test that pins the same cite** (P3 calls 108 and 113 to 117): **about 55k and 1.5 minutes avoidable** (medium confidence).
   - The scoped check (call 86) failed on `src/grammar/traits.test.ts`, which pins the anchors of the channel's case. Call 98 updated it. The full `verify` then failed on `src/parse/scope-profiles.test.ts`, which pins the same anchors and was among the 378 tests left out.
   - A grep of the tests for the pinned anchor `usually-vs-must.md#how-things-work` at call 98 finds both.

Time:

6. **Waits for the one heavy slot: about 12 critical-path minutes** (high confidence on the cause): 1.5 at the end of P2 (call 55, behind `full-check-drill`), 5.1 at the end of P3 (call 108, behind the baseline of `plan-rehearse`), and 5.4 in the gate after P1 (behind the baseline of `full-check-drill`). The baseline waits at the start of P1 and P2 ran beside the mapping and held nothing up.

Not findings:

- P1 sorted 463 exception-worded and 694 form-trigger sentences in its own context (calls 25 to 30, 158k of carry), which its report says a leaf could have done. A leaf would have paid for the same reading and its own start, so the saving in tokens is under 50k. What it cost was room: P1 built one cluster.
- P3 went from 307k to 371k and was compacted. The context hook tells an owner to finish the cluster it is in, and this was the last one.
- The story ran at `xhigh`, which fits: a wrong mark on a grammar row passes every check unseen.

## Sketch

1. **For finding 1:** no new fix; one more run for the open opportunity.
   - **Confidence:** medium
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 175k weighted tokens`
2. **For finding 2:** a flag on `scripts/grammar-rows.ts`, `--unmet`, beside `--mark-teaching`: mark only witnesses that stand in a section where the row has a gap that `teachingGaps` (`src/grammar/teaching.ts`) lists, and leave the other rows alone. Without the flag nothing changes. Say in the help of `--mark-teaching` that it marks every witness it can, whatever `--check` found. Its test goes in `scripts/grammar-rows.test.ts`.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /grammar-rows -- [^;&|]*--mark-teaching/`
3. **For finding 3:** no new fix; one more run for the open opportunity. Here the handoff did hold the answers, but it also said they came from reading alone, and the reader took that as a reason to read everything again. So the sentence should also say that a later phase reads only the items listed as unsure.
   - **Confidence:** medium on the cause, low on the fix
   - **Tier:** `opportunity: list-judged-twice-across-phases, about 110k weighted tokens`
4. **For finding 4:** in `scripts/verify.ts`, when `--changed` runs without `--since`, print a last line that names each test file of this change with no current record and the `npm run test-doc-reads -- --write FILE…` to run before the commit. `unrecordedChanged` already finds them for `--since`. The line is a warning: the check still passes, and its wording differs from `UNRECORDED_MARK`, which the gate reads. Its test goes in `scripts/verify.test.ts`.
   - **Confidence:** high on the cause, medium on the fix
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /test-doc-reads -- --write/` or `phase-owner: report /doc-reads record/`
5. **For finding 5:** one more run for the open opportunity. A cheaper fix than a wider test selection fits this case: after a scoped check fails on a test that pins a value the change meant to alter, grep the `*.test.ts` files for the old pinned value before updating it.
   - **Confidence:** medium
   - **Tier:** `opportunity: scoped-verify-misses-indirect-tests, about 55k weighted tokens and 1.5 critical-path minutes`
6. **For finding 6:** no new fix; one more run for the open opportunity.
   - **Confidence:** high
   - **Tier:** `opportunity: heavy-slot-wait, about 12 critical-path minutes`

## Open questions

- **Should the line of sketch 4 also come from the full `verify`?** P1's last check before the handoff was a full one. (a) Scoped check only; (b) both. **Recommendation:** (a), since every cluster gets a scoped check after its last edit, and a full run does not work out which files changed (medium confidence).

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; about 50 heredoc calls, none ran to its timeout
OPT-065: helped, 1 fire (P3, 15:01, in the chain of calls 109 to 111, 29k); no chain of three one-lookup turns came after it
OPT-071: not exercised, no chain of three or more turns came after the one fire, so no second nudge was due
OPT-123: not exercised, trigger not met: the one fire came at about 118k context, and past 150k most lookup turns sent several searches at once
OPT-152: not exercised, no *Machine stops* section; other stories' builds explain the three longest lock waits (5.8, 5.4 and 5.1 min)
OPT-154: helped, `--changed --lints` ran first in P1 (call 46, 80 s) and P3 (call 78, 80 s) and caught 2 failed jobs each time; the full scoped checks after them (calls 49 and 86) failed on no lint job. P2 ran none before its scoped check, which it stopped unfinished; still `regressed`
OPT-161: not exercised, trigger not met: the test that failed P3's full `verify` had not been recorded before it
OPT-195: not exercised, trigger not met: P1 sorted over 1,000 sentences by hand (158k), but they were page prose judged for stating an exception, which no engine answers, not examples
OPT-196: not exercised, trigger not met: P2 (calls 54 and 55) and P3 (calls 107 and 108) sent the full `verify` in the same message as a commit, and both commits passed
OPT-207: no effect, the warning came once in each of the 3 phases; P2 then joined its checks with `&&` (call 44), but P1 (call 46, 13 s after the warning) and P3 (call 85) still put `;` between the row check and `verify -- --changed --lints`; no row check had failed, so it cost nothing
OPT-235: helped, `grammar-rows -- --check --render` ran before the next verify in all 3 phases (joined with `&&` only in P2), and no full `verify` failed on a stale stamp
OPT-238: not exercised, the one edit under `src/parse/` was a pinned value in `scope-profiles.test.ts`, after the full `verify`
OPT-241: not exercised, P1's match added a new message, and no test failed on a message's old words
OPT-242: not exercised, P3 was compacted at 14:51 and nothing went wrong after it; the nearest case is the `;` after a row check in call 85, against a warning shown at 14:46, but P1 did the same with the warning still in its context, so the compaction is not shown to be the cause
OPT-243: not exercised, trigger not met: no scratch script ran for 3 minutes; every gap over 2 minutes was a verify or a build
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-228: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-232: not exercised, probe matched nothing
OPT-236: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
