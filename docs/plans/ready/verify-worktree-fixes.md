# Unit worktrees, the heavy lock and the scoped verify, made exact

**Status:** READY, 2026-12-08, planned by the run queue. Phase 1 done 2026-12-08 (parser regenerated with Peggy 5.1.1; U1, B1, H1, R1, E1, S1, K1, T1 merged; `.claude/agents/conductor.md` Peggy example dropped; round-trip held at 2358; full verify PASS, 0 new). Next: phase 2.

**Epic:** `follow-ups.md`, story `verify-worktree-fixes.md` (all three parts: 1. unit-worktree-fixes; 2. heavy-lock-verify-fixes; 3. scoped-test-selection)

**Related:** [conducting.md](../../meta/procedures/conducting.md), [code layout](../../meta/code-layout.md), `scripts/unit-worktree.ts`, `scripts/lib/heavy-lock.mjs`, `scripts/lib/changed-scope.ts`, `scripts/lib/verify.ts`, `scripts/verify.ts`, `scripts/engine-diff.ts`.

**Depends on:** nothing unlanded.

## Implementation plan

The story's body is the design: the items it quotes, *The change* of each part and each part's **Definition of Done**. The story file sits under `docs/backlog/stories/`, outside the cite path of an **Epic:** plan, so the units below state what they need from it, with line numbers checked against the tree on 2026-12-08.

The three parts share no file: part 1 holds `scripts/unit-worktree*`, `scripts/lib/unit-baseline*`, the word parser and `.claude/agents/conductor.md`; part 2 holds `scripts/lib/heavy-lock*`, `scripts/lib/verify-reuse*`, `scripts/checkpoint-pack.mjs` and `scripts/engine-diff*`; part 3 holds `scripts/lib/changed-scope*`, `scripts/lib/verify*`, `scripts/verify.ts`, a new `scripts/lib/folder-tests.ts` and the doc-reads record. So the story's part order needs no phase cut of its own, and the parts' independent units run in one wave. Two orders inside the story do need a cut, and set the second phase: the flaky test fix (part 1 step 6) edits `scripts/unit-worktree.test.ts` after U1 has, and the folder lookup's wiring (part 3 step 4) edits `scripts/lib/changed-scope.ts` after S1's job list and frame-key steps. The doc-reads record (part 3 step 6) comes last, after every test edit.

Every phase states that at its end, and if the user says to stop partway, the conductor consolidates the plan before the session ends.

### Phases

- **Phase 2, the flaky test, the folder lookup, and the doc-reads record.** Units: F1, S2. Then the steps in [after the merge of phase 2](#after-the-merge-of-phase-2).
  - Ownership: F1 `scripts/unit-worktree.test.ts` (and `scripts/unit-worktree.ts` only if the cause lies there); S2 `scripts/lib/changed-scope.ts`, its test, `scripts/verify.ts` and step 5 of `conducting.md`. They share no file.
  - F1 needs U1's merged test file, S2 needs S1's merged `changed-scope.ts` and T1's module, hence the cut. Neither reads the other's output.

### Units

Every brief's **Reserved** list holds the files the other units of the wave may edit, and the conductor's files: `AGENTS.md`, everything under `.claude/`, `src/generated/`, `scripts/lib/test-doc-reads.json` and every `*.generated.ts`.

**F1 The flaky unit-worktree test** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/code-layout.md` (*Test hooks*).
(1) `scripts/unit-worktree.test.ts`'s *makes a worktree on unit/<ID> with linked packages and copied cache and state* (in the `unit-worktree add` describe; it was at line 123 before U1) failed once inside the full verify with `ENOENT … /tmp/unit-worktree-*/.git/objects` and passed alone. Its repo comes from `makeRepo` (lines 109-113: `fixture ||= makeFixture()`, then a fresh mkdtemp `repo` and a `cpSync` of the fixture), dropped by `dropRepo` (lines 115-117); the fixture is removed by the file's one top-level hook, `after` (lines 102-104); every describe registers `beforeEach(makeRepo)` and `afterEach(dropRepo)` inside itself. The build runs each shard as one process with `--test --test-isolation=none` (`scripts/test.mjs` lines 58 and 74; shards from `packShards`, `scripts/lib/test-shards.ts` line 80, by `scripts/lib/test-times.tsv` and `// test-shard-group:` lines), and on 2026-12-08 this file sat in shard 4 of 4 with 103 files. No command lists a shard's files: write a script under `tmp/scratch/` that prints this file's shard company with `packShards`, `parseTimes` and `readShardGroups`, as `scripts/test.mjs` calls them. First look in that company for what can remove or race on a `/tmp/unit-worktree-*` repo: a top-level hook of another file, a sweep of `tmpdir()` or `/tmp`, the top-level `after` that removes the shared fixture while a copy is still made, or a `git` process `add` starts that still writes objects when `dropRepo` runs. Then run `TEST_SHARDS=1 npm test -- <the company's files>` in a loop script, in the background, writing to a log under `tmp/logs/`, until it fails or 20 runs pass, at most 45 minutes; read only each run's footer. Fix the cause found. If none reproduces and none is found, give each `makeRepo` its own copy from a fixture made in a `before` inside the describe (removed in that describe's `after`), and say in the report that the cause was not seen.
(2) The story's proof: `npm test -- scripts/unit-worktree.test.ts scripts/lib/unit-baseline.test.ts` passes 10 runs in a row; report the count.
Check with `npm run verify -- --changed`.
**May edit:** `scripts/unit-worktree.test.ts`, `scripts/unit-worktree.ts`.

**S2 The scoped check runs the tests that list a changed file's folder** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/conducting.md` (*Running with workers*, step 5 at line 228, for the wording only). Read `scripts/lib/changed-scope.ts` and `scripts/verify.ts` (431 lines) in slices.
(1) `changedScope` (`scripts/lib/changed-scope.ts`, about lines 104-150, as phase 1's S1 left it; positional arguments `(paths, exists, hasPractice, docTestsFor, importerTests)`, sibling tests at about lines 141-142, `importerTests` at 143, the browser-entries test at 144): take a new injected lookup after `importerTests`, `folderTests: (dir: string) => string[] = () => []`, and for each changed source path that exists (a new file included; not a test file and not Markdown), add `folderTests(dirname(path))`. In `scripts/verify.ts`, build the lookup the way `importerTestsOf` (lines 229-242) builds the importer index, lazily from one scan: `folderTestIndex` from phase 1's `scripts/lib/folder-tests.ts` over `globSync(TEST_PATTERNS, { cwd: REPO_ROOT })`, reading each file; pass it at the `changedScope` call in `runChanged` (line 253).
(2) Tests in `scripts/lib/changed-scope.test.ts` (in the `changedScope: docs and code` describe; positional `undefined` for skipped arguments, as at line 306): a new file under a folder whose test lists the folder selects that test; a file under another folder does not. From phase 1: T1 exports `folderTestIndex(testFiles: readonly string[], read: (file: string) => string): Map<string, string[]>` (keys repo-relative, no trailing slash, sorted) and `foldersListed(file, source)`; over the real tests it maps `docs/grammar` (`src/interpret/standing.test.ts`, `src/parse/gloss-inverse.test.ts`), `docs/grammar/cheat-sheets` (`docs/grammar/.vitepress/lib/reading-order.test.ts`), `src/interpret/fixtures` (`src/interpret/translate.test.ts`), `src/parse` (`src/realize/tables.test.ts`) and `src/realize` (`src/realize/meaning.test.ts`, `src/realize/tables.test.ts`). A recursive walk maps only the folder it starts from, so a change in a subfolder of `docs/grammar` reaches those two tests only if the lookup also tries the changed path's parent folders: whether to try them is this unit's choice (code shape); say which in the report. S1 added a `projects` field to `ChangedScope` and two `tsc` jobs, so line numbers moved. Then the story's proof: add an empty-export file `src/realize/x.ts`, run `npm run verify -- --changed`, report that its test list includes `src/realize/meaning.test.ts`, and remove the file.
Last, in step 5 of `docs/meta/procedures/conducting.md` (line 228), where the sentence lists the tests of the changed code (*each changed file's sibling test and the test files that import it directly*), add the test files that list the changed file's folder.
Check with `npm run verify -- --changed` and `npm test -- scripts/lib/changed-scope.test.ts`.
**May edit:** `scripts/lib/changed-scope.ts`, `scripts/lib/changed-scope.test.ts`, `scripts/verify.ts`, `docs/meta/procedures/conducting.md`, `src/realize/x.ts` (the proof's probe, removed before the report).

### After the merge of phase 2

1. `npm run test-doc-reads -- --write` (about 4 minutes; every test edit of the story is merged by now, and editing a test makes its entry stale), and commit `scripts/lib/test-doc-reads.json` alone.
2. The proof: change one line of a doc under `docs/meta/` (a trailing space), run `npm run verify -- --changed`, see it print no *with no current doc-reads record* count, and restore the file.
3. The one full `npm run verify` against the phase's baseline, with no `npm test` before it; it is the story's final check.

### Rule digest (pasted into every brief)

> - The design is the story's, `verify-worktree-fixes.md` (a story file under `docs/backlog/stories/`): its quoted items, *The change* of each part and each part's **Definition of Done**. This plan's items restate what each unit needs; where they differ from the story, the plan's line numbers are the checked ones.
> - A unit that needs to change a file beyond its **May edit** list stops and reports. Files under `.claude/` are the conductor's: report each edit there as exact old and new text.
> - Never run `git stash`: the stash stack is shared by every checkout and worktree. To set changes aside, copy the files under `tmp/scratch/` and copy them back.
> - Read slices: `npm run -s outline -- <file>` first, then the line ranges your item names. Never read a test file over 300 lines whole.
> - Scripted edits and probes go in a file under `tmp/scratch/`, never inline (no heredoc, `-c` or `-e`). Run a `.ts` probe that imports from `scripts/` or `src/` with `npx --no-install tsx`.
> - A test file registers `beforeEach` / `afterEach` inside a `describe`, never at its top level ([test hooks](../../meta/code-layout.md#test-hooks)).
> - Check with `npm run verify -- --changed` and `npm test -- FILE` for each test file you wrote or changed (files, never a directory); never the full verify, `npm run build` or a bare `npm test`. Read only new error lines from `tmp/logs/verify-last.log`. A new or edited test file is recorded with `npm run test-doc-reads -- --write FILE…` only when its check says it has no current record.
> - Stop and report, without working around, when: a premise here no longer holds (a line number has moved is not one: find the text); later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - Stop at the first clean point past 40 tool calls whatever is left, and report **left**.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **interfaces** (exports and commands added or changed, with their signatures), **`.claude/` edits** (exact old and new text, or none), **proofs** (the outputs your items ask you to report), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, everything under `.claude/`, `src/generated/`, `scripts/lib/test-doc-reads.json` and every `*.generated.ts`.

### Checks

- **At the start of each phase:** `npm run verify -- --baseline --reuse` (in phase 1 after the parser commit), then `npm run unit-worktree -- add` for the wave.
- **Each unit:** its scoped check, `npm run verify -- --changed`, and `npm test -- FILE` for each test file its items name, before its commit.
- **After each merge:** the steps for that phase above. The full verify against the phase's baseline is the phase's final check: no `npm test` before it, and no `npm run build` or `npm test` after it.

### Commits

The conductor commits each unit in its own worktree after its scoped check, then merges it with `unit-worktree merge --generate verify-worktree-fixes.md`. Phase 1, about eleven: the regenerated parser (alone, first), U1, B1, H1, R1, E1, S1, K1, T1, the `.claude/agents/conductor.md` edit, and the plan's consolidation. Phase 2, about five: F1, S2, the doc-reads record (alone), and the plan's removal as it lands. Messages start `verify-worktree-fixes U1:` and so on (`verify-worktree-fixes phase N:` for the conductor's own commits), then the co-author line.
