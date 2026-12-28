# Handoff: folders listed through git in the result cache's key

**Status:** IN PROGRESS (2026-12-28, phase 1, preflight)

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (a test shows that a page added under `docs/meta/` is in the key of `procedure-at-edit.test.ts`): C1, open
- D2 (every other test that lists the real checkout through `scripts/lib/git-files.ts` is covered): C1, open
- D3 (`test-caches.md#result-cache` says how such a folder counts): C1, open
- D4 (`read-records` names no file for the test): C1, open
- D5 (`npm test`): C1, open
- D6 (`npm run verify -- --since origin/main`): C1, open

Clusters:

- C1 (D1, D2, D3, D4, D5, D6): landable. The recorder logs the folders of each `git ls-files` call; its tests; the page; the records of the tests that list through git, made again.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5, D6): `scripts/lib/doc-reads-preload.cjs`, `scripts/test-doc-reads.ts`, `scripts/lib/doc-reads.ts`, `scripts/lib/doc-reads.test.ts`, `scripts/lib/test-cache.test.ts`, `scripts/lib/test-doc-reads.json`, `docs/meta/test-caches.md`

## Open files

None yet.

## Facts

- `scripts/lib/git-files.ts` and `runner/src/lib/git-files.ts` are the same file twice, each running git through its own `git-run.ts` (`spawnSync("git", ["ls-files", …flags, "--", …pathspecs], { cwd })`).
- A faked `GitRun` starts no process, so a log made where the process starts counts only real lists.

## Decisions settled

- **The recorder logs the folders, not a `// reads:` line.** Class: autonomous (implementation). It settles every test that lists through git, one written later too, where a stated line settles one. The log is made in the preload, where git is started, so both copies of `git-files.ts` are seen and neither knows of the recorder.
