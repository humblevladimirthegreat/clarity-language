# Tips from the fail-loudly-runner-reports run

**Status:** IDEA, 2026-12-12. Written by the retro after `npm run run-queue` ran `fail-loudly-runner-reports.md` in one phase, with one phase owner and five leaves, C1 to C5 (2026-12-12 00:53 to 01:23 UTC). The run cost $9.91, about 3.4M weighted tokens, in 29 minutes. The leaves cost $7.31 of that, and C1, the slowest, ran 11 minutes.
**Related:** [optimization-ledger.md](../../../meta/optimization-ledger.md), [conducting.md](../../../meta/procedures/conducting.md), `scripts/unit-worktree.ts`, `scripts/lib/folder-tests.ts`, `scripts/verify.ts`

## Problem

### Tokens

1. **The phase's one full verify failed on two errors that the leaf commits and the leaf checks should have caught. About 160k weighted tokens and about 6 critical-path minutes.** The owner's full `verify` (main call 39, 3.5 min, needed) failed for two reasons:
   - (a) The owner staged C1's work with a glob it wrote by hand (`scripts/lib/token-report-*.ts`, call 36). The glob missed `scripts/lib/token-report.test.ts`, so the token-report CLI tests failed.
   - (b) C2 imported `StoreRecordError` from the store module into `backlog-refine.ts`, which breaks the rule in `backlog-store-scan.test.ts` (*the store's importers*). C2's `verify --changed` (C2 call 51) did not run that test. `scripts/lib/folder-tests.ts` does not see the test's walk of `scripts`: `foldersListed` returns `{"folders":[],"recursive":[]}` for it. In a smaller probe of the same walk (`sources("scripts")` calling itself over `join(ROOT, dir)`), the folder resolved, but the walk was not marked recursive. So a change under `scripts/lib/` would still not select the test.

   The owner then spent calls 40 to 52 on it, about 178k weighted. Those calls were a chain of five greps over `verify-last.log` (40 to 44), a rerun of the two test files, a check of each worktree's `git status`, the fix, scoped tests, a commit, and `verify -- --since main` (call 52, 3.1 min). That ran from about 01:15.5 to 01:21.5, all of it on the owner's critical path. If C2's own scoped check had caught (b), it would have cost C2 about two calls (about 20k), in parallel with the other leaves. A clean commit of C1 would have cost nothing extra. The phase report's *Inefficient* line names (a).
2. **Leaves spent extra calls sorting out the scoped verify's expected `lint fallbacks` FAIL. About 55k weighted tokens.** The story lowers `lint fallbacks` counts, so each leaf's `verify --changed` FAILs on lines that say a count fell below its baseline entry. The brief (`tmp/scratch/frl-brief.md`, line 32) said these lines are expected. Even so, the leaves ran `verify -- --last` and grepped `verify-last.log` to confirm that nothing else had failed: C3 calls 41 to 43 (25k), C4 calls 41 and 42 (13k), C2 call 52 (9k) and C5 call 45 (8k). Should have cost: none. The verify tail could have said itself that every new key is a count below its baseline.

No time cause other than finding 1 reached 5 critical-path minutes. The owner's 6.6-minute and 3.1-minute gaps were waits on leaves that were still running, and C1's 11 minutes were 96 steady calls with no gap over 2.2 minutes, which was its scoped verify.

## Sketch

1. **(a) `unit-worktree merge` names each unit worktree's leftover changes.** When a unit's worktree still has uncommitted changes to tracked files after its last commit, `merge` prints one stderr line per unit, after the cherry-pick, naming the files: `C1: tracked changes left uncommitted in its worktree: M scripts/lib/token-report.test.ts (generated output stays; commit the rest)`. Do not make it refuse: generated output stays uncommitted by rule (conducting.md, *A leaf's work*). `trackedChanges` already exists in `scripts/unit-worktree.ts` (line 124), so this is about 15 lines plus a test. With this line, the owner sees the missed file seconds after the merge, not after a 3.5-minute verify. Confidence: medium-high.
   **Tier:** `unattended` (a new warning on an existing script; it leaves stdout alone, and stdout is what other code reads)
   **Probe:** `phase-owner: report /missed|staging glob|left uncommitted/i`

   **(b) `folder-tests.ts` sees the store-importers walk.** `foldersListed("scripts/lib/backlog-store-scan.test.ts", …)` should give `scripts` as a recursive listing. Fix the scan where it fails on the real file (it resolves nothing there), and mark as recursive a self-calling walk whose argument comes from a template over its own parameter. Add the real file as a fixture in the test of `scripts/lib/folder-tests.ts`. With this, `verify --changed` runs *the store's importers* for any changed file under `scripts/`, and the leaf that adds an import catches it. Confidence: medium. The cause of the empty result on the real file is not yet found (see the open questions).
   **Tier:** `needs-user: a change to how verify selects tests, not one of the unattended kinds`
   **Probe:** `bash /backlog-store-scan\.test\.ts/`

2. **The scoped verify's tail says when every new key is a `lint fallbacks` count below its baseline.** In `scripts/verify.ts`, when a `--changed` or `--since` run FAILs and every new key is a `lint fallbacks` line for a count that fell below its baseline, print one line above the verdict line. For example: `all 13 new are lint fallbacks counts below their baseline; expected until npm run lint:fallbacks -- --write-baseline`. The verdict line itself stays as it is. Confidence: medium.
   **Tier:** `deferred: a later retro again finds two or more leaves spending 2 or more calls after a scoped verify to sort out below-baseline lint fallbacks lines`
   **Probe:** `worker: bash /verify -- --last.*lint fallbacks/`

## Open questions

- **How should 1(b) be fixed?** Options: (i) fix the scan in `folder-tests.ts` so that it resolves this walk; (ii) let a test name its folders itself, with a marker comment such as `// lists: scripts/**` that the scan reads; (iii) both. **Recommendation:** (i) first. Other rule tests that walk `scripts` likely share this shape, so fixing the scan covers them all. Fall back to (ii) only when the scan cannot be made to resolve the walk. Confidence: medium.
- **Should 1(a) refuse or warn?** **Recommendation:** warn, since a refusal would break the rule that generated output stays uncommitted in a worktree. Confidence: high.

## Ledger watch

- OPT-025: not exercised, its 6 matched worker calls (C2, C3, C4) filtered the expected `lint fallbacks` lines out of `verify --last`; no `grammar rows` job failed and no call looked for a `no verdict` sentence.
- OPT-026: not exercised, the run was one phase under `run-queue` and had no runner session reading a procedure page.
- OPT-046: not exercised, the 3 matched worker calls (C3, C4) searched `verify-last.log` for their own expected `lint fallbacks` lines; no unbaselined note came up.
- OPT-051: not exercised, 0 `deny-stdin-read` or `diagnose-background` fires, and none of the 44 heredoc calls (workers and owner) ran to its timeout.
- OPT-066: not exercised, the only direct `token-report.test.ts` run (owner call 50, with 2 other files) took under 0.5 min, and nothing shows the token-report shard holding up the owner's 3.5-minute full verify.
- OPT-070: not exercised, the owner's one `verify --changed` (call 57) ran on uncommitted follow-ups; its `--since main` (call 52) came straight after a commit, not after a clean-tree `--changed`.
- OPT-076: not exercised, the one phase ended DONE, so there was no `HANDOFF` and no gate.
- OPT-011: not exercised, probe matched nothing
- OPT-024: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-055: not exercised, probe matched nothing
- OPT-059: not exercised, probe matched nothing
- OPT-060: not exercised, probe matched nothing
- OPT-061: not exercised, probe matched nothing
- OPT-062: not exercised, probe matched nothing
- OPT-064: not exercised, probe matched nothing
- OPT-065: not exercised, probe matched nothing
- OPT-067: not exercised, probe matched nothing
- OPT-068: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-071: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-074: not exercised, probe matched nothing
- OPT-075: not exercised, probe matched nothing
