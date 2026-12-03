# Tips from executable-grammar-tables (P5a to P5d): token spend and wall clock

**Status:** IDEA, 2026-12-03.  
**Related:** `scripts/verify.ts`, `scripts/lib/changed-scope.ts`, `.claude/agents/phase-executor.md`, [proposals.md](../../../meta/procedures/proposals.md#running-with-subagents)

Not design authority. Tooling and procedure only.

## Problem

The run was the extended pilot: P5a to P5d (25, 34, 44 and 41 min), 19 workers, about 13.3M weighted tokens in the four phase processes and 0.8M in the runner. One cause qualifies. It is mainly a time finding, and it also costs tokens.

Left out, each under the thresholds and with no shared cause:

- C1 in P5c ran into the turn cap twice, so C1b and C1c ran one after another and the wave ended at 01:22 instead of about 01:04. Most of that work edited the same files as C1 (`translate*.ts`, `holder.ts`), so it could not have run in parallel. Only the read-only parts could have: the 23 seam-pair probe (about 3 min) and C1c's template check (5 min). That is about 8 min.
- `engine-diff -- --save` before the wave (about 2 min each in P5a, P5b and P5d), waited on in the foreground.
- C1b's five sweeps (about 10 s each), M5's separate `parse.mjs` batches (about 30k), and the R5b and R7b follow-up workers (about 3 min on the P5b wave).

### Time

1. **A full verify found stale tests that no earlier check had run. The executor then fixed only the failures the summary showed, so the verify ran again and failed again (about 11 to 12 min on the critical path, about 100k tokens).**
   - **P5b** (executor 20651047, calls 91 to 94). R6 wrote out 8 hook rows instead of 16. `src/grammar/expand.test.ts` imports `discourse-hooks.ts` but is not its sibling test, so R6's `verify --changed` never ran it. The first full verify failed after 3.3 min. Then came the fix, and a commit plus verify that took 5.8 min. That is 9.3 min from the first verify to the pass. An `npm test` on the merged tree (the test job takes about 1 min in four shards) would have shown the failure before the one verify. That path takes about 5 min, so about 4 min was avoidable.
   - **P5d** (executor 9e17d83d, calls 67 to 81). The rulings, plus the post-merge `grammar-sets --write` and `grammar-rows --render --write`, broke five test files: `enforce-rows`, `morph-gloss`, `read`, `render` and `round-trip`. No unit's scoped check could have run them. The first verify (4.0 min) printed seven keys, then `... 2 more new; see tmp/logs/verify-last.log`. Trying to grep that log, the executor started a second verify by mistake and had to kill it (call 69, 1.1 min). It fixed the three files it had seen and ran the verify again (call 76, 4.5 min), which failed on the two it had not: `render.test.ts` and `round-trip.test.ts`. A third verify passed (3.7 min). From the first verify to the pass took 14.9 min. One `npm test` (about 1 min) that listed all five files, one round of fixes, and one verify would have taken about 7.5 min. Calls 68 to 81 cost about 235k. Done that way they would have cost about 135k.
   - Why it happens: during a wave, `verify --changed` runs only the changed test files and each changed source's sibling test (`changedScope` in `scripts/lib/changed-scope.ts`), and the doc-reading tests wait for the phase's full verify. The executor's own post-merge writes are checked by nothing before that verify. When the verify fails, its summary stops at about eight keys. The rest are reachable only through the log, and the procedure says to read just the line in question.

## Sketch

1. **Have the scoped check run the tests that import a changed source** (`scripts/lib/changed-scope.ts`). Next to the sibling test, add each `*.test.ts` that imports a changed source directly, with the same import scan `npm run deps -- --importers` uses. For `discourse-hooks.ts` that adds only `expand.test.ts`. R6's check would then have failed in its worktree. R6 would have reported the test, since it was not on its **May edit** list, and the executor would have fixed it during the wave.
2. **Run the tests once before the phase's full verify** (`.claude/agents/phase-executor.md`, and step 5 of `proposals.md`). After the merge and the generator writes (`grammar-sets`, `grammar-rows --render`, `cheat-sheet-blocks`), run `npm test` in the foreground and fix every failure its footer names. Then run the one full verify. That costs about 1 min, against 4 min for a full verify that fails.
3. **Make a failed verify name every failing test file** (`scripts/verify.ts`, at the `... N more new` line). Print the test files behind all new `test` keys on one line, then a ready rerun command, such as `rerun: npm test -- src/grammar/render.test.ts src/round-trip/round-trip.test.ts …`. The executor can then fix them all and check with that rerun before the next full verify. Add `npm run verify -- --last` to print the last run's new keys again from `tmp/logs/verify-last.log` without building. That covers the reread P5d call 69 tried, which started a whole verify instead.

## Open questions

- **Sketch 1: direct importers only, or transitive ones too?** Transitive importers of a row file such as `holder.ts` reach most of `src/parse` and `src/interpret` and their tests. That is about the size the wave rule keeps out, so that four checks can run beside one full build. **Recommendation:** direct importers only. They catch the P5b shape at a cost of a file or two per change. Sketch 2 covers the rest. Confidence **medium**.
- **Sketch 2: `npm test`, or `verify --since <phase base>` after removing the worktrees?** `--since` would also run the lints and the doc-reading tests in four shards. But it does not run the tests that only import generated or changed code from further away, which is what P5d needed, and it means removing the worktrees before the verify, which some fixes still use. **Recommendation:** plain `npm test`. Confidence **medium**: the time of a cold `npm test` on this machine was not measured here. It is estimated from the 56 s test job inside verify.
- **Sketch 3: no cap on the test lines instead?** Dropping the cap only for test keys could make the output long when a shared fixture breaks 40 tests. One line of file names, deduplicated, stays short. **Recommendation:** file names on one line. Confidence **high**.
