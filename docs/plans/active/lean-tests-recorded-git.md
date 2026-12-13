# lean-tests-recorded-git

**Status:** IN PROGRESS, 2026-12-13. Phase 1 (the pilot) done, owned in the session the user talks to; phase 2 starts at C6. *Decided by agent:* decisions 1 to 8 under **Decisions settled**, not yet reviewed by the user; decision 9 is the user's.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 replay and record, replay's test | C1 | holds |
| D2 the recorder's test | C1 | holds |
| D3 recording twice leaves no diff | C1 | holds |
| D4 the suite's stale-scene test | C1 | holds |
| D5 the three pilot modules adopt it | C2, C3, C4 | holds |
| D6 the pilot's list for the user | C5 | holds |
| D7 every other module | C6 | open |
| D8 `lint:test-git` | C7 | open |
| D9 no hand-written `mockGit` answer left | C6 | open |
| D10 `npm run release` runs `--check` | C7 | open |
| D11 git process count of a full run | C8 | open |
| D12 `docs/meta/testing.md#lean-tests` | C8 | open |
| D13 full runs with `TEST_BUDGETS=1` | C8 | open |
| D14 `verify --since main` | C8 | open |

## Done items that hold

- **D1** `scripts/lib/git-replay.test.ts` (phase 1).
- **D2** `scripts/lib/git-record.test.ts` (phase 1).
- **D3** phase 1 ran `npm run record-git -- --all` twice: no diff; `--check` then matched, and failed with exit 1 on a recording edited by hand, naming the call and both answers.
- **D4** `scripts/lib/git-answers.test.ts` (phase 1).
- **D5** `scripts/lib/run-queue-dirty.test.ts`, `scripts/lib/main-commit.test.ts`, `scripts/lib/backlog-areas.test.ts` replay their scenes and start no git (phase 1, counted under **Facts**).
- **D6** the pilot list under **Facts** (phase 1).

## Closed files

- `scripts/lib/git-scene.ts`
- `scripts/lib/git-record.ts`
- `scripts/lib/git-record.test.ts`
- `scripts/lib/git-replay.ts`
- `scripts/lib/git-replay.test.ts`
- `scripts/lib/git-answers.test.ts`
- `scripts/record-git.ts`
- `scripts/lib/git-scenes/run-queue-dirty.ts`
- `scripts/lib/git-answers/run-queue-dirty.json`
- `scripts/lib/run-queue-dirty.test.ts`
- `scripts/lib/git-scenes/main-commit.ts`
- `scripts/lib/git-answers/main-commit.json`
- `scripts/lib/main-commit.test.ts`
- `scripts/lib/git-scenes/backlog-areas.ts`
- `scripts/lib/git-answers/backlog-areas.json`
- `scripts/lib/backlog-areas.test.ts`

## Clusters left

- **C6** the rollout: every other test file that builds a repo (`testRepo`, `testClone`, `builtRepo`) or answers git by hand (`mockGit`), each module getting a scene file, a recording and a replaying test; each hand-written answer replaced. Start with `grep -rlE 'testRepo|testClone|builtRepo|mockGit' scripts src --include='*.test.ts'` (37 files built a repo at the story's start, 28 of them beside mocked tests). Split it into clusters by module family when mapping. D7, D9.
- **C7** `scripts/lint-test-git.ts`, its test, `package.json`, the build's lint list, `scripts/release.ts`. D8, D10.
- **C8** `docs/meta/testing.md`, the counts and the full runs. D11, D12, D13, D14.

## Open files

None.

## Facts

**The API.**
- `scripts/lib/git-scene.ts`: `defineScenes(module, scenes)` gives a `SceneSet`; a `Scene` has `repo?` (`testRepo`'s options; `null` for a folder that is no repo), `setup?(s: SceneSetup)` with `{ root, git(...args): string, write(files), commit(files, message?) }`, `run(c: SceneContext)` with `{ root, git, gitRaw, gitInput, clean: { git, gitRaw, gitInput } }`, `vary?: { pattern, as, why }[]`, and `ignore?: { path, why }[]` (paths neither the snapshot nor a call's tree hash reads). Also `RecordedCall` (with `tree`, the hash of the files on disk just before the call), `treeFiles(root, ignore, norm)`, `filesHash(files)`, `Recording`, `ROOT_MARK` (`<root>`), `TMP_MARK` (`<tmp>`), `SCENES_DIR`, `ANSWERS_DIR`, `recordCommand(module)`, `sceneHash`, `readRecording`, `recordingText`, `callLine`, `staleRecordings(scenesDir?, answersDir?)`.
- `scripts/lib/git-record.ts`: `RECORD_DATES` (2026-01-01, author and committer), `gitVersion()`, `recordScene(scene)`, `recordScenes(set, sceneText, version?)`, `compareRecordings(module, recorded, fresh)`, `sceneModules(dir?)`, `recordModules(modules, check, dirs?)`.
- `scripts/lib/git-replay.ts`: `replay(set, name, recording?)` gives `{ result, root }`.
- A scene file is `scripts/lib/git-scenes/<module>.ts` and exports `SCENES`, whose `module` is the file's base name; `record-git` refuses one that does not. Its fixtures live in it, and a test imports them from it.
- The recorder's own test is the one file marked `// test-git: real` (with `// test-process: own`); the marker is a line of its own after the imports: `// test-git: real: <why>`.
- Recorded with `git version 2.55.0`.

**The pilot (D6).** Every mocked case became a scene on real git; no hand-written answer is left in the three files.
- `run-queue-dirty`: `overlap` (an edited file the branch changes, one it does not, an untracked folder holding a file the branch adds, one it does not), `clean`, `noBranch` (a branch that does not exist: git's `no-such-ref`), `staysDirty` and `clears` (`awaitClean`'s waits, the run's `sleep` putting the files back), `noRepo` (a folder that is no repo).
- `main-commit`: `onlyItsPaths` (the old real test, now with the commit's contents read back through recorded `git show`), `deletes`, `busy` (a real `.git/index.lock`, removed at the second pause), `refused` (a real `pre-commit` hook that exits 1; the index read before and after through recorded `git ls-files -s`).
- `backlog-areas`: `measure` (14 patch cases, each a branch `run/<case>` off a `base/<case>` that holds its prep commit; every hand-written `git log -p` text is gone, and every expected weight held on real git's patches), `alpha` (the old real test, also feeding `doneAreasLines` and the weights the mocked `alphaGit` answered).
- Git processes, each file run alone under a logging `git` first on `PATH` (`tmp/scratch/git-log-bin/git` in the main checkout appends each call's arguments to `$GIT_LOG_FILE`, then runs the real git): before, `run-queue-dirty.test.ts` 9, `main-commit.test.ts` 14, `backlog-areas.test.ts` 13 (36); after, 0, 0, 0, and the new `git-record.test.ts` 10, `git-replay.test.ts` 0, `git-answers.test.ts` 0.
- A change to the files a module writes is caught too, with its git calls unchanged: with `commitFiles` writing `${w.text}!`, `main-commit.test.ts` fails with `call 3: git add --all -- a.md dir/new.md (in <root>): the files on disk differ from those git answered it on`.
- A module change is caught as the story means: with `-z` dropped from `statusEntries`'s `git status`, `run-queue-dirty.test.ts` fails with `call 1: [gitRaw] git status --porcelain=v1 (in <root>), where the recording has [gitRaw] git status --porcelain=v1 -z (in <root>); if the module's git commands changed, run npm run record-git -- run-queue-dirty`.

**For C6.**
- A scene's repo is a `testRepo` only. A module tested on `testClone` or `testBareRepo` needs a scene option for an `origin`, and its folder a placeholder of its own (its name is random), added to `recordScene`, `replay` and their tests: `git-record.ts`, `git-replay.ts` and `git-scene.ts` reopen for it, under **Incidents**.
- The tree snapshot reads every file as UTF-8 text; a module whose setup leaves a binary file (a SQLite store) needs it written in the run instead, as `backlog-areas`'s `alpha` seeds its store in its run.
- A scene whose run leaves files that differ from run to run (a SQLite store, a timestamp) names their folder under `ignore`, with why, as `backlog-areas`'s `alpha` ignores `tmp`; otherwise its replay fails on the files.
- A module that catches git's errors (`mergeOverlap`) would hide a mismatch; replay throws the first mismatch again after the run, so the failure still names the call.

## Decisions settled

1. **A scene's setup gets a helper, and a scene file imports no git runner** (code shape, agent, high confidence). The setup is given `{ root, git, write, commit }`, whose `git` throws on a failure, so a test that imports a scene file cannot start git by mistake.
2. **The recording holds the working tree after the setup** (code shape, agent, high confidence): its text files, outside `.git`, and whether `.git` is a folder, a file (with its text) or absent. Replay writes them to a temp folder, with an empty `.git` folder for a main checkout, so the module reads the files the setup left.
3. **A scene's run may read the repo with git after the module's call** (`show HEAD:a.md`), and those reads are recorded too (code shape, agent, high confidence). So a test of a write still checks the state real git was left in, as of the last recording.
4. **A scene's fixtures live in its scene file** (code shape, agent, medium confidence): the stale-scene check hashes only that file, so a fixture imported from elsewhere would not mark a recording stale. A test imports the fixtures it shares with a scene from the scene file.
5. **One scene may hold many cases** (test layout, agent, high confidence): `backlog-areas`'s `measure` builds 14 branches in one repo and measures each, so one recording and one replay serve 9 tests.
6. **Replay throws the first mismatch again after the run** (code shape, agent, high confidence), since a module that catches git's errors turns it into a result of its own.
7. **A vary rule is checked after the root and temp placeholders** (code shape, agent, high confidence), so a rule written against `<root>` is refused when it would hide a whole output.
8. **The recorder's test pins the fixed-date commit id rather than recording twice** (test layout, agent, high confidence): the id is fixed by `RECORD_DATES`, and a second recording cost 6 git processes.
9. **Each recorded call keeps a hash of the working tree's files just before it, and replay fails when the files differ** (code shape, user, 2026-12-13): an answer holds only for the files git saw, so a module that writes other text with the same git calls fails instead of being answered from the old state. `.git` and a scene's `ignore` paths are left out.
