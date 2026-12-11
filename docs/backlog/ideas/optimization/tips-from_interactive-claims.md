# Tips from the interactive-claims run

**Status:** IDEA, 2026-12-11. Written by the retro after `interactive-claims.md` was run by `npm run run-queue` in three phases (10:12 to 12:03 ET, $22.29, 7.8M weighted tokens; phases of 26, 25 and 37 minutes, critical paths 26, 25 and 32).
**Related:** [changed-scope.ts](../../../../scripts/lib/changed-scope.ts), [run-queue-store.ts](../../../../scripts/lib/run-queue-store.ts)

## Problem

Below the bar, and not findings: lookup chains (P1 calls 16 to 18 and P2 calls 15 to 17, after OPT-065's nudge had fired once in each, plus the C5, C6 and C7 leaves; about 40k avoidable in the owners), and C7 trimming a `queues.md` section four times to get under its cap (calls 59 to 65, about 50k).

**Token findings**

**1. The leaf's scoped verify skipped a test that scans the source tree (about 150k weighted tokens and 5 minutes).** In P2 the C8 leaf made its hook import `node:sqlite`. `scripts/lib/backlog-store-scan.test.ts` forbids that, but it reads every file under `scripts/` with `readdirSync` rather than importing them. So neither the importer selection nor the doc-reads selection in `changedScope` (`scripts/lib/changed-scope.ts`) picked it, and C8's `verify --changed` passed. The owner's full verify (call 87) found the failure at 190k context. Calls 91 to 99 (about 200k) fixed the test, and a second full verify ran (16:05 to 16:09 UTC). If C8's check had caught it, the fix would have cost about 50k at the leaf's context, with one full verify.

**Time findings**

**5. The runner crashed on a story key its code did not know (about 6 critical-path minutes).** The rebase before phase 2 brought in `story-areas`, which added an `areas` key to story files (`8e5578147`). The runner still ran its older code. After P2's gate, `driftCheck` → `runOf` (`scripts/lib/run-queue-store.ts:107`) threw `RunError: … \`areas\` is not a key of a story file`, and the runner died at 11:16 ET. It was relaunched with `--resume` at 11:22. `endOnVersionClash` ends cleanly only for a store version clash, not for a story-file schema clash.

## Sketch

**1.** In `scripts/lib/changed-scope.ts` (`changedScope`), select tree-scan tests: a test file that declares the folder it scans in a header line, such as `// scans: scripts/`, joins the scope whenever a changed path falls under that folder. Mark `scripts/lib/backlog-store-scan.test.ts` and any other test that walks the tree with `readdirSync`. Alternatively, `test-doc-reads` could record folder scans beside doc reads. Confidence: medium.
**Tier:** needs-user: it changes which tests a scoped verify runs, a kind the unattended list does not name
**Probe:** `bash /store-scan\.test|scans: /`

**5.** In `scripts/lib/run-queue-store.ts`, when a story file fails to parse on an unknown key and the runner's code is older than the run worktree's tooling (its stale-code note), end as `endOnVersionClash` does: one log line naming the key, then `STORE_VERSION_EXIT`, so the relaunch takes up the run on the newer code instead of crashing. Confidence: medium-low on the shape, high that the crash cost the wait.
**Tier:** needs-user: the runner's machinery

## Open questions

- **Sketch 1, how a scan test declares itself.** The options are a header line read by `changedScope`, a list in `changed-scope.ts`, or `test-doc-reads` recording folder scans. The header keeps the knowledge with the test. A list is simpler, but a new scan test gets left out of it. **Recommendation:** the header line. Confidence: medium.
