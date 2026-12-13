# lean-tests-recorded-git

**Status:** IN PROGRESS, 2026-12-13. Phase 1 (the pilot), owned in the session the user talks to. *Decided by agent:* see **Decisions settled**.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 replay and record, replay's test | C1 | open |
| D2 the recorder's test | C1 | open |
| D3 recording twice leaves no diff | C1 | open |
| D4 the suite's stale-scene test | C1 | open |
| D5 the three pilot modules adopt it | C2, C3, C4 | open |
| D6 the pilot's list for the user | C5 | open |
| D7 every other module | C6 | open |
| D8 `lint:test-git` | C7 | open |
| D9 no hand-written `mockGit` answer left | C6 | open |
| D10 `npm run release` runs `--check` | C7 | open |
| D11 git process count of a full run | C8 | open |
| D12 `docs/meta/testing.md#lean-tests` | C8 | open |
| D13 full runs with `TEST_BUDGETS=1` | C8 | open |
| D14 `verify --since main` | C8 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- **C1** the tool: `scripts/lib/git-scene.ts` (scene types), `scripts/lib/git-replay.ts` and its test, `scripts/lib/git-record.ts` and its test, `scripts/record-git.ts`, `scripts/lib/git-answers.test.ts` (stale scenes), `package.json` (`record-git`). D1, D2, D3, D4.
- **C2** `run-queue-dirty`: `scripts/lib/git-scenes/run-queue-dirty.ts`, `scripts/lib/git-answers/run-queue-dirty.json`, `scripts/lib/run-queue-dirty.test.ts`. D5.
- **C3** `main-commit`: `scripts/lib/git-scenes/main-commit.ts`, its recording, `scripts/lib/main-commit.test.ts`. D5.
- **C4** `backlog-areas`: `scripts/lib/git-scenes/backlog-areas.ts`, its recording, `scripts/lib/backlog-areas.test.ts`. D5.
- **C5** this handoff's pilot list, and the counts. D6.
- **C6** (a later phase) the rollout: every other module's scene file, recording and test file, and each hand-written answer replaced. D7, D9.
- **C7** (a later phase) `scripts/lint-test-git.ts`, its test, `package.json`, the build's lint list, `scripts/release.ts`. D8, D10.
- **C8** (a later phase) `docs/meta/testing.md`, the counts and the full runs. D11, D12, D13, D14.

## Open files

None.

## Facts

- `mergeOverlap` and `awaitClean` are in `scripts/lib/run-queue-dirty.ts`, not `run-queue-procs.ts` as the story says.
- Git processes before the story, each file run alone under a logging `git` first on `PATH` (`tmp/scratch/git-log-bin/git`, which appends each command's arguments to `$GIT_LOG_FILE` and runs the real git): `run-queue-dirty.test.ts` 9, `main-commit.test.ts` 14, `backlog-areas.test.ts` 13. The backlog store and `loadBacklog` start no git.
- `mainCheckout` (`scripts/lib/checkouts.ts`) needs a `.git` folder; `runCheckout` a `.git` file.

## Decisions settled

1. **A scene's setup gets a helper, and a scene file imports no git runner** (code shape, agent, high confidence). The setup is given `{ root, git, write, commit }`, whose `git` throws on a failure, so a test that imports a scene file cannot start git by mistake.
2. **The recording holds the working tree after the setup** (code shape, agent, high confidence): its text files, outside `.git`, and whether `.git` is a folder, a file (with its text) or absent. Replay writes them to a temp folder, with an empty `.git` folder for a main checkout, so the module reads the files the setup left.
3. **A scene's run may read the repo with git after the module's call** (`show HEAD:a.md`), and those reads are recorded too (code shape, agent, high confidence). So a test of a write still checks the state real git was left in, as of the last recording.
4. **A scene's fixtures live in its scene file** (code shape, agent, medium confidence): the stale-scene check hashes only that file, so a fixture imported from elsewhere would not mark a recording stale. A test imports the fixtures it shares with a scene from the scene file.
