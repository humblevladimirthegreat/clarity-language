# Tips from the interactive-claims run

**Status:** IDEA, 2026-12-11. Written by the retro after `interactive-claims.md` was run by `npm run run-queue` in three phases (10:12 to 12:03 ET, $22.29, 7.8M weighted tokens; phases of 26, 25 and 37 minutes, critical paths 26, 25 and 32).
**Related:** [worker.md](../../../../.claude/agents/worker.md), [meta-docs-content.ts](../../../../scripts/lib/meta-docs-content.ts), [changed-scope.ts](../../../../scripts/lib/changed-scope.ts), [run-queue-store.ts](../../../../scripts/lib/run-queue-store.ts), [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Problem

Below the bar, and not findings: lookup chains (P1 calls 16 to 18 and P2 calls 15 to 17, after OPT-065's nudge had fired once in each, plus the C5, C6 and C7 leaves; about 40k avoidable in the owners), and C7 trimming a `queues.md` section four times to get under its cap (calls 59 to 65, about 50k).

**Token findings**

**1. The leaf's scoped verify skipped a test that scans the source tree (about 150k weighted tokens and 5 minutes).** In P2 the C8 leaf made its hook import `node:sqlite`. `scripts/lib/backlog-store-scan.test.ts` forbids that, but it reads every file under `scripts/` with `readdirSync` rather than importing them. So neither the importer selection nor the doc-reads selection in `changedScope` (`scripts/lib/changed-scope.ts`) picked it, and C8's `verify --changed` passed. The owner's full verify (call 87) found the failure at 190k context. Calls 91 to 99 (about 200k) fixed the test, and a second full verify ran (16:05 to 16:09 UTC). If C8's check had caught it, the fix would have cost about 50k at the leaf's context, with one full verify.

**Time findings**

**2. Builds outside the queue held the heavy lock (about 23 critical-path minutes).** `tmp/state/heavy-runs.jsonl` gives these waits:
- **P1:** the owner's full verify (call 65) waited 8.3 minutes behind `story-areas` and `simplify-joins-one-join`. It ran past the 600 s Bash timeout, which caused the 11.1-minute gap.
- **P1's gate test:** waited 0.7 minutes.
- **P2's start baseline:** waited 3.1 minutes behind `story-areas`, and the C3 and C8 leaves' first checks waited on it.
- **P2's gate test:** waited 3.2 minutes behind `simplify-joins-one-join`.
- **P3's start baseline:** waited 7.4 minutes behind `simplify-hooks-relations-restate` and `cli-spec-doc-tools`. The C6 and C7 leaves' scoped verifies waited on it until 16:40, and C7 was the phase's critical path.

This is the cause the open opportunity `heavy-lock-outside-queue` names.

**3. The gate ran the full tests and verify again (about 9 critical-path minutes, not counting the lock waits above).** P1's gate took 6.0 minutes (`npm run test` 4m10s, `verify --since main` 2m11s). P2's took 7.0 minutes (6m07s and 57s). Both came right after the owner's own full verify on the same code: `tmp/logs/queue/runner.log`, 10:38 to 10:44 and 11:09 to 11:16 ET. This is the open opportunity `gate-reruns-owner-verify`.

**4. The worker's wait loop never matches the scoped verify's line (about 8 critical-path minutes).** `worker.md` (*Working*) says to wait with `until grep -qE "verify: (PASS|FAIL)"`. A scoped run prints `verify --changed: PASS`, so each wait ran its full 270 s:
- **C7 call 56:** the verify ended about 16:43:15 and the wait about 16:47:49, about 4.6 minutes lost.
- **C7 call 67:** the verify ended 16:50:31 and the wait 16:53:56, about 3.4 minutes lost.

C7 was the last leaf P3 waited for. C6 lost the same way off the critical path (calls 40 to 41). `tips-from_verify-and-token-report-fixes.md` sketch 2a proposed this fix on 2026-12-10, `unattended`, and it was never applied: the ledger has no entry for it, and `main`'s `worker.md` line 28 still has the old pattern.

**5. The runner crashed on a story key its code did not know (about 6 critical-path minutes).** The rebase before phase 2 brought in `story-areas`, which added an `areas` key to story files (`8e5578147`). The runner still ran its older code. After P2's gate, `driftCheck` → `runOf` (`scripts/lib/run-queue-store.ts:107`) threw `RunError: … \`areas\` is not a key of a story file`, and the runner died at 11:16 ET. It was relaunched with `--resume` at 11:22. `endOnVersionClash` ends cleanly only for a store version clash, not for a story-file schema clash.

## Sketch

**1.** In `scripts/lib/changed-scope.ts` (`changedScope`), select tree-scan tests: a test file that declares the folder it scans in a header line, such as `// scans: scripts/`, joins the scope whenever a changed path falls under that folder. Mark `scripts/lib/backlog-store-scan.test.ts` and any other test that walks the tree with `readdirSync`. Alternatively, `test-doc-reads` could record folder scans beside doc reads. Confidence: medium.
**Tier:** needs-user: it changes which tests a scoped verify runs, a kind the unattended list does not name
**Probe:** `bash /store-scan\.test|scans: /`

**2.** Add this run's cost to `heavy-lock-outside-queue`: about 23 critical-path minutes. The fix sketched there would hold or name builds outside the queue while a phase's baseline, the owner's full verify or a gate test waits. A run in a busy repo loses most of a phase to it.
**Tier:** opportunity: heavy-lock-outside-queue, about 23 critical-path minutes per run

**3.** Add this run's cost to `gate-reruns-owner-verify`: about 9 critical-path minutes net of the lock waits, 13 with them.
**Tier:** opportunity: gate-reruns-owner-verify, about 9 critical-path minutes per run

**4.** In `.claude/agents/worker.md` (*Working*, the wait item, line 28), change both `verify: (PASS|FAIL)` to `verify[^:]*: (PASS|FAIL)`. That matches `verify: FAIL`, `verify --changed: PASS` and `verify --since REV: FAIL`. Change the `span` of the `tool-output` exemption in `scripts/lib/meta-docs-content.ts` (line 39) to the same text, and the sample line in `scripts/lib/meta-docs-content.test.ts` (line 100) if it must match. This is sketch 2a of `tips-from_verify-and-token-report-fixes.md`, measured again. Confidence: high.
**Tier:** unattended
**Probe:** `worker: bash /until grep -qE? "verify/`

**5.** In `scripts/lib/run-queue-store.ts`, when a story file fails to parse on an unknown key and the runner's code is older than the run worktree's tooling (its stale-code note), end as `endOnVersionClash` does: one log line naming the key, then `STORE_VERSION_EXIT`, so the relaunch takes up the run on the newer code instead of crashing. Confidence: medium-low on the shape, high that the crash cost the wait.
**Tier:** needs-user: the runner's machinery

## Open questions

- **Sketch 1, how a scan test declares itself.** The options are a header line read by `changedScope`, a list in `changed-scope.ts`, or `test-doc-reads` recording folder scans. The header keeps the knowledge with the test. A list is simpler, but a new scan test gets left out of it. **Recommendation:** the header line. Confidence: medium.

## Ledger watch

OPT-026: not exercised, a queue run: no runner session among the story's 4 sessions
OPT-051: helped, 8 `diagnose-background` fires (owners 5, C6 1, C7 2) in the run worktree's hook log, each followed by a wait (`verify --wait` or a poll) or other work, with no rerun of the moved call; 0 `deny-stdin-read` fires over 28 heredoc calls
OPT-063: no effect, the P3 owner read slices of C6's and C7's files (calls 11 and 12: `run-queue-status.ts`, `runner-status.ts`) before starting them at call 13, and the P2 owner read `deny-run-queue.mjs` before C8; *Shared reads* first by the owner: 10 files, carry 173k of 198k
OPT-067: not exercised, no interactive session in this queue run
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-064: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
