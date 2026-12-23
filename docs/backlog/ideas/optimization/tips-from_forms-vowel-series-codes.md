# Tips from forms-vowel-series-codes

**Status:** IDEA, 2026-12-23 (retro of `forms-vowel-series-codes.md`).
**Related:** `scripts/forms.ts`, `scripts/test.mjs`, `scripts/lib/test-files.ts`, `scripts/lib/changed-scope.ts`, [phase-owner.md](../../../../.claude/agents/phase-owner.md)

Four phases, one owner each (P1 `89db1a2b`, P2 `8fabd25b`, P3 `224cbea8`, P4 `d52ef9d9`), no subagents: 6.4M weighted tokens, $19.11, about 127 min of owner time. Costs are weighted tokens from the token report; "avoidable" figures are estimates.

## Problem

Token findings:

1. **Greps for the vowel sites printed far more than was used.** About 180k avoidable (medium confidence on the cause, low on the total). The carry of these calls is about 365k:
   - P1 calls 16, 17, 28, 30, 39 and 43: 151k. The owner says one printed the solver's golden programs, and that the map took about 225k of context, so C1 no longer fit the phase.
   - P2 calls 10, 17 and 19: 99k. Call 10 read back a saved grep output.
   - P3 calls 8, 9, 10, 14, 15 and 19: 115k. Calls 14, 15 and 19 read back saved outputs.

   Counting hits per file first, then printing the files that matter, would have cost about half. Each phase also searched again for comparisons with a vowel letter (P1 call 66, P2 27 and 69, P3 8 and 33, P4 26 and 59).
2. **The scoped check passed a change that broke a test it does not select.** About 95k avoidable, and about 5.5 critical-path minutes. In P1, C2 changed what the solver's say entries hold. `verify --changed` passed (call 74), since of the tests that use a changed file it selects only those that import it directly. The full verify then failed on `src/agent/permissions/check.test.ts`, whose helper prints a say entry. Calls 79 to 82 (130k, at 292k of context) found and fixed it and ran a second full verify: 307 s, 183 s of it waiting for the heavy lock. Run before the full verify, that test would have cost one call of about 35k.
3. **`forms -- --drill --compare --save` compared the new baseline with itself.** About 80k avoidable, and 1 to 2 minutes. `scripts/forms.ts` writes the baseline, then reads it back for `--compare`, so the comparison always passes. After the 13-minute drill (P4 call 57), the owner compared with `HEAD`'s baseline by a scratch script and put back every entry but the new set's (call 62, 42k), then looked for why ten sets had grown (63 and parts of 64 to 66). The Definition of Done asked for a baseline that gains only the new set's line, and no flag writes that. It should have cost one call.
4. **`npm test` found out late that a named file does not exist.** About 65k avoidable, and about 2 minutes. The run crashes in the import scan with a stack trace.
   - P2 call 59 (`src/flashcards-letters.test.ts`) returned after 2.2 min; the pack shows that phase waiting 2.2 min on shared holds. Call 60 ran the rest again.
   - P4 call 52 named `scripts/lib/spelling-boundary.test.ts`, and its retry (call 53) named `src/grammar/check-word-shape.test.ts`. The tests ran at call 55.

   A refusal naming every missing path would have cost one short retry.

Time findings:

5. **C3 went to its commit with no scoped verify, and the full verify then failed on a lint.** About 7 critical-path minutes avoidable, and about 60k (medium confidence).
   - P4 committed C3 and C4 together (call 56) after a typecheck and named tests, then ran the full drill, `engine-diff` and the full verify. That verify took 9.9 min, 5.8 of them waiting for the heavy lock, and failed on one `lint fallbacks` finding in `src/forms/respell.ts` (call 64).
   - The fix came after the drill, so calls 65 to 67 (127k, about 10.5 min) drilled three sets again, ran the tests, `verify --changed` and `verify --since`. Part of that was finding 3's baseline check.
   - `lint fallbacks` is in the scoped check's list, so `verify --changed` before the commit would have shown it in a few minutes.
   - `OPT-140` (`352b10af8`, applied two minutes before this run's fork point) added *A last cluster whose next check is that full `verify` takes no `--changed`*. C3 was not the last cluster, and its next check was the drill. Whether the owner skipped the check because of that sentence, the transcript does not say.

Below the threshold: P4 call 69 passed `npm test` a `$(ls …)` list whose glob matched nothing, so the whole suite ran (1.6 min).

## Sketch

1. No fix is good enough to apply yet: `phase-owner.md` already says to map with `grep`, and most of these greps left out tests and generated files. A nudge on a first long grep result, or a search that groups hits by file with counts, would be the carrier. Confidence: low on the fix. **Tier:** `opportunity: wide-greps-while-mapping, about 180k weighted tokens per run of three mapping phases`
2. `scripts/verify.ts` and `scripts/lib/changed-scope.ts`: a flag that also selects the tests that reach a changed file through other modules, for a change to what a shared value holds. For the solver that may be most of the suite, so its time has to be measured first. Confidence: low on the fix. **Tier:** `opportunity: scoped-verify-misses-indirect-tests, about 95k weighted tokens and 5.5 critical-path minutes per run that changes a shared value's contents`
3. `scripts/forms.ts`: add `--save-new` to a full `--drill`. It writes only the sets the baseline lacks and leaves every other entry as it is. With `--compare`, it reads the baseline before writing, and reports a set it adds as new, not as moved. Say in the help of `--save` that `--compare` beside it compares with what was just saved. Name the flag in *The baseline* bullet of `docs/meta/grammar-tables.md`. Confidence: medium. **Tier:** `unattended`. **Probe:** `phase-owner: bash /forms -- --drill[^;&|]*--save/`
4. `scripts/test.mjs`, before `holdTestSlot`: refuse a run when a named path is not on disk, listing every missing path and, for each, test files with a like name. `expandTestArgs` (`scripts/lib/test-files.ts`) now passes such a path on for the runner to report. Confidence: high. **Tier:** `needs-user: it changes what an existing script does by default, which the Unattended kinds do not include`. **Probe:** `phase-owner: report /named (a )?files? that do(es)? not exist/`
5. `.claude/agents/phase-owner.md`, *Check a cluster scoped*: tighten OPT-140's sentence to "A last cluster takes no `--changed` only when that full `verify` is the very next check: before a full drill or an `engine-diff`, run `--changed` first, since a fix after them makes their results stale." Confidence: medium. **Tier:** `unattended`. **Probe:** `phase-owner: bash /forms -- --drill --compare/` or `phase-owner: bash /engine-diff -- --diff/`

## Open questions

1. What becomes of `OPT-140`? Its **Harm:** line names *a full `verify` that fails on errors a scoped check of the last cluster would have shown in a minute*, which is close to finding 5. Its probe looks only for `verify -- --since origin/main`, so the triage ruled the entry out, and its watch line below is the triage's.
   - (a) Refine it by sketch 5, as a new entry that replaces it, with the wider probe.
   - (b) Count finding 5 as harm and revert it.

   **Recommendation:** (a), medium. C3 was not a last cluster, so the rule as written did not excuse the skipped check, and its other half (every edit before the full verify) was not at fault.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; 46 matched heredoc calls, none flagged as a timeout
OPT-060: not exercised, no follow-ups refill; the owners only looked up this story's own follow-up items
OPT-065: helped, 1 fire (P4, 05:24:04, after calls 59 to 61, 72k); no one-lookup chain is flagged in calls 62 to 70, and the lookups in 63, 64 and 68 were chained in one command
OPT-071: not exercised, P4's single fire had no later chain for a second fire to catch
OPT-101: not exercised, no phase parked; P1 calls 9, 33, 37 and 46 looked up earlier stories' handoffs for an ordinary one
OPT-123: not exercised, the one flagged chain past 150k of context was 3 turns (P4 calls 59 to 61, 72k), under the trigger's 10; P1's long hunt batched several searches a turn
OPT-138: helped, P2 chained the row check before its scoped verify with `&&` (call 63) and it passed; no scoped verify was seen to fail on the `grammar rows` job
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-139: not exercised, probe matched nothing
OPT-140: not exercised, probe matched nothing

## Sizes

The story was first sized at 2, raised to 3 by the last story's retro, forecast at 3 by phase 1's map, and ran 4. The map came close, so the miss was the first estimate's. The cost was turning letter sites into jobs across the parser, the rows, the solver, the reader and the realizer, at about one phase a cluster. Mapping filled most of phase 1, which built only C2.

- `forms-composed-members`: 3 to 4. It rebuilds the hook readers and form tables on members' parts, partly the same rewrite, and adds a member kind. It touches few solver or reader sites (its hook names are in 8 files), so it needs less than the ratio's 6.
- `forms-drill-moves-by-parts`: 2 to 3. Beside the drill's move rule, it renames the join series' jobs and turns subset tables that about 19 files read into job lists. Less than the ratio's 4.
- `forms-drill-at-boundary`: left at 1. It changes when the merge runs the drill, with a test and docs.
- `forms-tree-trade-trial`: left at 1. It is a trial in a scratch worktree.
- The open stories outside the epic: left alone. By their part lines, and the Definition of Done of the four engine stories nearest in kind, none turns letter sites into jobs.
