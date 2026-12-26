# Tips from the run of `rulings-lists-before-instead.md`

**Status:** IDEA, 2026-12-26

**Related:** [`procedure-at-edit.mjs`](../../../../scripts/hooks/procedure-at-edit.mjs), [`grammar-rows.ts`](../../../../scripts/grammar-rows.ts), [the word test](../../../meta/solver.md#word-test)

The run took three phases with no subagents: $14.79, 5.0M weighted tokens, 113 minutes. The effort (`xhigh`) fitted: the story settled open readings and changed the solver and a scope rule. All savings below are estimates.

## Problem

Token findings:

1. **P1 read the code of clusters it handed on: about 100k weighted tokens avoidable** (medium confidence). Before its preflight commit (call 38), P1 read C2's and C3's code by `cat` and `sed -n`: calls 9, 18, 21 and 35, about 132k of carry. P2 (calls 5 and 6) and P3 (calls 6 and 8) then read most of it again. Outlines and the named declarations would have cost about 35k.
2. **P2 built a denial as extra heads, which hinges refuse: about 90k avoidable** (medium confidence). The first build (call 27) gave a claim two heads. `becauseParts` and `hingeCondition` in `src/interpret/translate-conditions.ts` leave out any reading whose heads are not exactly one, so hinged sentences lost their answer (call 29). Finding that and rewriting the denial as rules took calls 30 to 34, about 155k; reading those two functions before the first build would have left about 65k.
3. **P3 ran the full `verify` twice for a cite that quoted part of a sentence: about 65k and 5 minutes avoidable** (high confidence on the cause). The `grammar-row-edit` warning came after call 22 and named the row check to run before the next verify. The owner ran only `grammar-rows -- --render --write` (call 26), which printed the bad quote but no fault. The full `verify` (call 36, 360 s) failed on the `grammar rows` job, and the fix and second run took calls 43 to 46. `grammar-rows -- --check` takes about 6 seconds. OPT-138 and OPT-235, both `kept`, target this cause.
4. **P2 ran the default truth check after its full `verify`: about 80k and 4.5 minutes avoidable** (medium confidence). The verify passed at call 66. The truth check (call 67, 3.3 minutes in the foreground) then found one difference, and the fix took a second truth check and a scoped verify (calls 68 to 71). Started in the background at C2's commit (call 59), it would have reported before the verify began. The `solver-long-checks` warning had come at call 37 and says this. P3 followed it.

Time finding:

5. **P1 met two solver faults only through scoped verifies: about 17 minutes avoidable** (high confidence on the cause). Three `verify -- --since` runs of C1 failed, each in a call of 6 to 7 minutes:
   - call 70, on `src/interpret/accounting.test.ts`, which takes about 6 seconds alone
   - calls 81 and 82, on the `word test` job alone, which takes about 25 seconds alone with `--jobs 4`

   Both were timed on an idle machine after the run. The `interpret-tests` warning came after call 46, but names neither the accounting test nor `npm run word-test`: its `word-test.test.ts` passed in call 80, just before the job failed. `solver-long-checks` names the word test only as a background run to read before the full `verify`.

## Sketch

1. **Owner reads code whole while mapping.** The same cause as the open opportunity, whose entry holds the possible fixes. Confidence: medium.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 100k weighted tokens per run
2. **Say where a second head breaks a reading.** A path warning in `scripts/hooks/procedure-at-edit.mjs` for the `translate-*.ts` files could say that hinges and *because* take a claim with exactly one head, so a further denial is written as rules. One run is thin evidence for more warning text. Confidence: low.
   - **Tier:** opportunity: second-head-breaks-hinges, about 90k weighted tokens per run that adds a denial to the solver
3. **Have the render name a cite the row check will refuse.** In `scripts/grammar-rows.ts`, after `--render --write`, print one last line for each cite whose quote is no whole sentence, with the `--check` command to run. It uses the check `--check` already makes and leaves the exit code alone. The owner runs this command after every row edit, so the fault shows where the warning was missed. First check that no script reads the output's last line. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /grammar-rows -- --render --write/`
4. **Say at a full `verify` that the truth check has not run on this solver.** A nudge, once per session, when a phase owner starts a full `verify` while `tmp/logs/truth-check.txt` is older than the branch's last commit under `src/interpret/` or `src/truth-check/`. Only one of three phases missed the present warning, so wait. Confidence: medium.
   - **Tier:** deferred: a later retro finds another phase owner that ran the full `truth-check` only after its full `verify`, and had to fix what it found
   - **Probe:** `phase-owner: bash /npm run (?:-s )?truth-check(?! -- --(?:rows|sentences))/`
5. **Name the accounting test and the word test before a scoped verify.** In the `interpret-tests` warning of `scripts/hooks/procedure-at-edit.mjs`, add `src/interpret/accounting.test.ts` to the named tests. Add that after a change to what the solver writes or reports left out, `npm run word-test -- --jobs 4` (about 25 seconds, about 4.5 GB, so in a call of its own) runs before each `verify -- --since`, which runs the same job at its end. Update the warning's test. Confidence: high on the cause, medium on the fix.
   - **Tier:** unattended
   - **Probe:** `phase-owner: edit src/interpret/**/*.ts` or `phase-owner: bash /npm run (?:-s )?word-test/`

## Open questions

1. **Where the cite fault of sketch 3 shows.** (a) A last line of `--render --write`. (b) The full `verify` runs the row check first and stops when it fails. **Recommendation (medium):** (a). It reaches the owner minutes earlier and changes no check; (b) would hide the other jobs' errors behind a row fault.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; many heredoc calls in all three phases, none hung or timed out
OPT-098: not exercised, no leaf ran; the matched report line is about the owner's own context
OPT-150: not exercised, P3 call 22 held an empty `tsx -e ''` beside a heredoc, but a pipe fed its stdin; `deny-stdin-read` rightly did not fire, and the call returned in 11 s
OPT-152: not exercised, the pack has no *Machine stops* section, and the calls around each long gap account for it
OPT-153: not exercised, no foreign-word fence was written and no verify failed on `lint md balance`
OPT-154: not exercised, no `--lints` run; P2's one `verify -- --changed` (call 70, 81 s) passed, and P1's three failed scoped checks failed on tests, not lints
OPT-161: not exercised, trigger not met: no recording step named a failing test
OPT-195: not exercised, trigger not met: no list of over 100 examples was sorted by hand
OPT-196: not exercised, trigger not met: P3 sent its full `verify` (call 36) after its commits had returned
OPT-207: no effect, the warning came in all three phases (after P1 call 57, P2 call 37 and P3 call 23), and P1 calls 66, 68 and 69 still put `;` after `grammar-rows -- --check`, though redirected and with the exit code printed; the check failed in two of them and only quick commands ran on
OPT-209: not exercised, trigger not met: P1 joined a piped named test to a commit (call 85), and the test had passed
OPT-218: not exercised, trigger not met: P1 call 7 named single sections, and P2 call 15 cut one page's summaries to 40 lines
OPT-223: helped, all three checks of chosen pairs in P1 (calls 48, 54 and 81) and those in P2 (calls 22, 55 and 56) used `--sentences`, and no owner wrote a pair script
OPT-228: not exercised, trigger not met: P1 passed the threshold through wide mapping reads and three failed checks, not through new files left out of the size
OPT-229: not exercised, trigger not met: no solver change was reverted because a test had settled the answer
OPT-232: not exercised, no `same` or `differ` pair of a row was added or changed
OPT-236: helped, P3 ran the sweep beside the truth check and claims in the background while it wrote the page, row and tests (calls 17 to 27), all read before the full `verify`, and P1 ran the truth check beside its commits (calls 58 and 63); P2 ran it in the foreground after the full `verify` (call 67, 3.3 minutes)
OPT-238: no effect, the warning came after P3 call 15 on a `src/parse/scope.ts` edit, and the owner ran only `read-audit` and `solve-rounds` by name (call 23), not the `translate*` tests; no solver test failed later
OPT-243: no effect, it fired twice, after P2 call 47 and P3 call 45, both on scripts that ended within 10 seconds under a long timeout; nothing waited on a long script
OPT-245: not exercised, P2 recorded its edited test again (call 70) before the scoped check, and the runner refused no phase
OPT-246: helped, P2 copied the function C3 changes into the handoff (call 64), and P3 read one closed file, a test (1k); P2 read two closed files of P1 (3 calls, about 5k)
OPT-247: not exercised, trigger not met: P3 wrote two probe scripts and ran one again, under four in a row
OPT-251: not exercised, P1's start baseline did stop at `tsc`, but the owner started no leaf, so the hook had no call to fire on
OPT-252: helped, P1 read the hint in the baseline's output (call 47) and ran its repair in the next turn (call 49), though only after its own `typecheck` had failed (call 46)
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
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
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
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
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
OPT-190: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
