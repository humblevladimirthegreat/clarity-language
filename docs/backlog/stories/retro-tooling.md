---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "kind": "tooling",
  "audit": "review"
}
---
Fix four small gaps in the retro's tools: `token-report --session` finds the conductors' transcripts in the worktree folders, `optimization-ledger --check` passes in a shallow clone, `--set` takes a ledger entry's status, and the planning procedure names `--agent main`.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`tooling-scoped-lint-and-token-report.md` P1): "`docs/meta/procedures/planning.md` (*Where the tokens go*), the `--agent` bullet does not name `--agent main` (the main transcripts only, so `--calls` ranks a planner's or conductor's own calls), and the `--session` bullet should add that with `--agent main` it keeps only that session's main transcript; `.claude/agents/retro.md` steps 2 and 6 can then point at it."
- 2026-12-07 (retro of `engine-diff-reuse-plan-only.md`): "`scripts/optimization-ledger.test.ts` line 260, *passes --check on the live ledger against real git*, fails in a cloud session, whose clone is shallow (`git rev-parse --is-shallow-repository` prints `true`): every **Applied** commit is *not a commit git knows* (21 lines). It is the `test` failure behind P1's `2 baseline still open`, and `npm run -s optimization-ledger -- --check` fails the same way there. Skip the commit lookup (`commitExists`, `scripts/optimization-ledger.ts` line 381) in a shallow repository, or skip that test case there."
- 2026-12-07 (`changed-scope-stale-block-keys.md` P1): "`npm run -s optimization-ledger -- --set` sets only an opportunity's status (`setOpportunityStatus`, `scripts/optimization-ledger.ts`); `--set OPT-006 kept` stops on *unknown status `kept` (known: open, queued, dismissed, done)* before it looks at the key, so an entry's **Status:** is set by hand. Let `--set` take an entry key with the entry statuses (`trial`, `kept`, `deferred`, `reverted …`, `regressed`, `superseded by …`), or say in its error that entries are set by hand."
- 2026-12-08 (retro of `runner-no-auto-reload-parallel.md`): "`scripts/token-report.mjs` (`transcripts()`, line 147) reads only the main checkout's transcript folder, `~/.claude/projects/<slug>`. A session run's conductors run in `.claude/worktrees/<name>`, so their transcripts sit in `<slug>--claude-worktrees-<name>`, and `--session <runner>,<conductor>…` silently reports only the runner (`1 sessions`), with no warning for the ids it did not find. With `--session`, it should also search the `<slug>--claude-worktrees-*` folders and warn on each id that matches no transcript."

**State at the refill (2026-12-08):** all four stand. `scripts/token-report.mjs` already takes `--agent main` (header lines 15 to 19), but `docs/meta/procedures/planning.md` lines 174 and 175 do not name it. `transcripts()` (line 147) lists `opts.dir` only. `checkLedger` (`scripts/optimization-ledger.ts` line 374) calls `gitHasCommit` (line 369) for every **Applied** commit, with no shallow-clone case. `setOpportunityStatus` (line 414) parses the status with `parseOpportunityStatus` (line 254) before it looks up the key, and looks up opportunities only; the entry statuses (`ENTRY_STATUSES`, line 29) already have a parser, the one `--check` uses (around line 200 to 246).

**The change.**

1. `docs/meta/procedures/planning.md`, *Where the tokens go*: in the `--agent` bullet (line 174) add `--agent main`, which keeps only the main transcripts so `--calls` ranks a planner's or conductor's own calls; in the `--session` bullet (line 175) add that with `--agent main` it keeps only that session's main transcript. The steps 2 and 6 pointers in `.claude/agents/retro.md` are outside a run's reach: name the two sentences to add there in the run's report for the user.
2. `scripts/token-report.mjs` `transcripts()`: when `--session` is given (and `--dir` is not), also read the sibling folders `<dir>--claude-worktrees-*` (the folder name with the worktree suffix the item names), so a conductor's transcript is found; after the scan, print one `warning: no transcript for session <id>` line to stderr per `--session` id that matched none. Without `--session`, the report reads the one folder as now. Add cases to `scripts/lib/token-report.test.ts` (or test the folder list as an exported helper) with a temporary folder pair.
3. `scripts/optimization-ledger.ts` `checkLedger`: in a shallow repository (`git rev-parse --is-shallow-repository` prints `true`), skip the commit lookup and add one note line instead (`commits not checked: shallow clone`) that does not count as a problem, rather than skipping the test case, so `--check` itself also passes in the cloud. Keep the injected `commitExists` for tests, and add a case with a fake shallow flag.
4. `--set`: take an entry key (`OPT-NNN`) as well as an opportunity key. For an entry, parse the status with the entry parser `--check` uses (so `reverted …` and `superseded by OPT-NNN` keep their required details) and rewrite that entry's **Status:** line the way `setOpportunityStatus` rewrites an opportunity's; look the key up first, so the error for an unknown status lists the statuses of the key's own kind. Taking entries beats an error that sends the user to the file, since the parser already exists. Update the usage line (line 432), the header (line 9), and `docs/meta/procedures/optimizations.md` line 158; add cases to `scripts/optimization-ledger.test.ts`.

**Files:** `docs/meta/procedures/planning.md`, `docs/meta/procedures/optimizations.md`, `scripts/token-report.mjs`, `scripts/lib/token-report.test.ts`, `scripts/optimization-ledger.ts`, `scripts/optimization-ledger.test.ts`.

**Definition of Done:** `npm test -- scripts/lib/token-report.test.ts scripts/optimization-ledger.test.ts` passes with the new cases; the shallow case's test shows `--check` exiting 0 with the note line; `npm run -s token-report -- --session <runner id>,<conductor id>` on a past session run reports both sessions, and an unknown id prints the warning; a test case shows `--set OPT-006 kept` on a temporary ledger rewriting only that entry's **Status:** line; `npm run verify -- --changed` passes. Not cloud: the token-report check needs local transcripts.
