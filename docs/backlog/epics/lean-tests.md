# Lean tests: halve the time of a full `npm test`

**Status:** READY, 2026-12-12. Written at the user's request after a measure of the last full `npm test`. User decisions, 2026-12-12: cut a full run's time by at least half, the more the better; the rules [lean tests](../../meta/testing.md#lean-tests) and the per-test budget in [test cost](../../meta/testing.md#test-cost) are adopted (commit `cd33b430e`); a known library such as git is mocked with an existing package, never a hand-built fake; trimming trivial and redundant tests is aggressive, with at least one story for each area; the agent sets the stories' priorities within the epic. *Decided by agent* (`lean-tests-budgets`, built in session, so with no handoff), 2026-12-12, each high confidence, not flagged, `3550436c8`: (1) the suite record is an `@suite` row of `test-times.tsv`, the higher of two after a union merge, and `--write` also sets it when there is none; (2) a test over the budget is not timed again alone, since the slow tests of a full run lie in some 50 files; (3) an allow row is stale only when its file's slowest test is also well under the per-test budget; (4) `--areas` counts an allowed file's tests too, and caps a file's over-budget seconds at its own seconds, since tests that run concurrently (`script-help`, `engine-diff`, `verify-snapshot`) overlap; (5) the baseline lines are recorded under [Measuring](#measuring), since a session build writes no handoff. *Decided by agent* (`lean-tests-cli-lint`, built in session), 2026-12-12, not flagged: (1) the CLI entry lint's *work* is an `await`, a loop, or a call to anything but a pure builder (`PURE_CALLS` and `PURE_ROOTS` in `scripts/lib/cli-entry-lint.ts`), read in run order through the entry's own functions; what an imported module does at load is not read, as the design names only the entry (high confidence); (2) a script's own `check` functions and `cli.refuse` refusals after the parse are its rules, not usage errors, and their tests stay when they run in process (medium); (3) a test file whose several spawns cannot run in process without a new fake (real lock and store races, `failClosed`'s crash exits, the two lints that are top-level code) keeps them with the reason in a comment, for `lean-tests-git-mocks` and `lean-tests-mock-clock` to take up (high); (4) `src/find/pass.test.ts` keeps its key-table test, which checks hand-written help prose against `TERM_KEYS`, not what `defineCli` prints (medium); (5) a test file whose one wiring spawn is over the per-test budget gets an allow row naming that spawn (`grammar-rows`, `procedure-at-edit`, `token-report`), since only running the script shows its wiring (high). *Decided by agent* (`lean-tests-git-mocks`), 2026-12-12, review later: (1) `wave-active.ts` and `unit-baseline.ts` run their `worktree list` and `rev-parse HEAD` through `cleanGit`, dropping git's location vars, which differs only inside a git hook (code shape); (2) the store's upgrade tests keep SQLite files, since `upgradeStore` upgrades a file in place (autonomous); (3) a test that builds no repo moves out of a file that builds one, so the repo-building measure counts git's cost (`engine-diff-run.test.ts`, `heavy-lock-repo.test.ts`, `verify-snapshot-repo.test.ts`, `token-report-script.test.ts`) (test layout); (4) `scripts/backlog.test.ts`'s backup/restore runs on `objectGit`, a `mockGit` with a stateful `input` that holds the snapshot's objects by sha-1, as `backlog-store-backup.test.ts`'s `fakeGit` does, since no package stands in for git's object store (medium). *Decided by agent* (`lean-tests-mock-clock`, its second half built in session), 2026-12-12, each high confidence, not flagged: (1) `verify-reuse` needs no change: it has no wait, clock or process (autonomous); (2) `heavy-lock`'s one real-process test is the npm-ci run with a second heavy run waiting on its lock; the killed-holder and outside-git tests are in-process tests (test layout); (3) an injected clock or spawn is a `sys` option of the function, never a module-level setter, so a fake cannot leak between the files of a shard (`holdHeavyLock`, `snapshotBaseline`, `runAgent`; code shape); (4) `backlog-store-procs`'s three two-process races are one test on stories of their own, with an allow row (test layout); (5) `unit-baseline`'s wait test takes the lock in process on `busyFlock` (`scripts/lib/heavy-lock-fake.ts`), shared with `engine-diff`'s unit tests: `unit-baseline.ts` waits on nothing itself, and its real processes are the real repository's git (test layout); (6) `scripts/engine-diff.test.ts` gets an allow row for its one wiring spawn, `--wait` (test layout). *User decision* (`lean-tests-mock-clock`), 2026-12-12: no test may be one mistake away from a fork bomb. `verify-snapshot`'s test of the whole command under real `flock` is dropped for one real `sh`; its probe imported the test file, so each probe ran the test again, and the machine crashed three times. The rule is in [lean tests](../../meta/testing.md#lean-tests) (*A child process that cannot multiply*). *User decision* (`lean-tests-recorded-git`), 2026-12-13: a test never starts git; it replays answers that `npm run record-git` records from a real repo outside the suite, so real git runs only when a module's git commands, its scene or git's version change ([recorded git](#recorded-git)); a test of a write checks the commands and the recorded answers, not the repo's state afterwards. *User decision*, 2026-12-13: `lean-tests-recorded-git` and `lean-tests-result-cache` need neither the other, and either may run first. *Decided by agent* (`lean-tests-trim-workflow`, finished in a session build after its run crashed), 2026-12-13, each high confidence, not flagged: (1) a trim never merges cheap, independent branch tests into one long test only to cut the count; a test may check several outcomes of one command when they share a costly setup (a repo, a spawn, a server), and separate tests of one function with one assertion shape fold into one test over a table; (2) the coverage guard compares the trimmed tests with the tests at the branch's new base, not at the base the first phase measured, when `main` changed the area's sources and tests in between. *User decision* (`lean-tests-recorded-git`), 2026-12-13: each recorded call keeps a hash of the files on disk just before it, and replay fails when they differ ([recorded git](#recorded-git)). *User decision*, 2026-12-13: a trim has no count target, since the one-third target drew leaves into merging tests to meet it; the handoff reports the count, and the rules decide each cut ([trimming](#trimming)). The learner trim rides with `lean-tests-trim-language`. *User decision*, 2026-12-13: no story's Definition of Done sets a number to reach (seconds, a ratio, a count), since targets that prove unrealistic draw the owners into meeting the number rather than the rules; each story makes the change its design names and gives the measures before and after in its handoff ([no number to reach](../../meta/procedures/planning.md#what-a-plan-holds)). The half in [Goals](#goals) is the gain hoped for, not a bar. *Decided by agent* (`lean-tests-recorded-git`, built in session), 2026-12-13: the tests of 78 modules replay recorded git, one scene file each in `scripts/lib/git-scenes/`; only the seam's, the recorder's and testRepo's own tests and `procedure-at-edit.test.ts`, which spawns a hook that runs git, keep `// test-git: real`, the mark now allowed on any file that spawns a process; five hand-written answers stay, each with its reason: three spawn failures, a `rev-list --count` that prints no number, and a colored diff failing after the plain one passed; tests on the plain run-queue world that give no git answer and assert nothing about git keep its fake; a world on a scene's repo commits each phase's work file and handoff; the runner page's chain (`rankedNext`, the backlog pick, `backlogView`) takes the git runner it is given, so its tests replay too; two lint-meta-docs tests and one meta-docs-shape test, which repeat checks the lint makes on the repo, were dropped; the store's import scan lets git scenes make a store, as the commit scan already passes them over; a run whose stories limit is spent still exits 3 when the stories left are blocked, since those need the user. Measured: a full `npm test` started git 567 times before and 47 after, all in the four marked files, besides the 6 calls of `npm test`'s own heavy lock; with `TEST_BUDGETS=1`, 21 tests were over the per-test budget, none added or slowed by this story, all in the areas of the open trim stories. *Decided by agent* (`lean-tests-shard-load`, built in session), 2026-12-14, each high confidence, not flagged: (1) a test file builds the parser when its static import closure, read by a scan of import lines (`import type` does not count), reaches `src/parse/sentence-parser.ts` (`scripts/lib/test-imports.ts`); (2) a shard's load is the time from its spawn to its first test's start, since with no isolation a shard imports every file first; (3) parser files go in the first k shards only, any other file fills any shard, and k is the one with the lightest predicted slowest shard; (4) each file's load is weighed by kind, from `@load-parser` and `@load-other` rows of `test-times.tsv` that `--write` sets, and an unlisted file's test time falls from 0.5 s to 0.1 s, since load is now counted apart; (5) `loadDefaultTables` moved to `src/parse/default-tables.ts`, and the barrel keeps its re-export for find --diff's past-revision bundles; `tryParseWithTables` moved to `parse-core.ts`, and the word-level lint to `src/lint/ageben-words.ts`; (6) the before measure is the baseline verify on the first commit, which only records the load; (7) a test whose file changed only in an import line counts as neither added nor changed for the per-test budget; (8) each shard's peak memory is recorded too, at the user's question. Measured under [Measuring](#measuring). *Decided by agent* (`lean-tests-corpus`, built in session), 2026-12-14: (1) `fast-first.test.ts` keys its memo of Chevrotain's answer by the decision's own inside and after lists (`ruleSites`), serialized with Chevrotain's `serializeProduction`, so Chevrotain stays the reference for each distinct list; a probe found no two decisions that share a key but differ (medium confidence, flagged: a `ruleSites` bug that made two sites alike would hide behind the memo); (2) the Vite check is `scripts/lib/solve-browser-build.ts`, run by `npm run release` after the recordings check, on the working tree (high); (3) the cached corpus parse is `src/parse/corpus-parse.ts`, a parse with constructions keyed by text per tables, read by the example index, the find walk's `CORPUS_PARSER` (the accounting walk), the sweep test and `gloss-inverse.test.ts`; `round-trip/corpus.ts`'s cached build log already reads each example once a shard, so it stays as it is (high); (4) the cache stays in memory, since a parse written under `tmp/` would be live state a test reads (high). *User decision* (`lean-tests-result-cache`), 2026-12-14: `npm run release` runs no tests, so it passes no `--no-cache`; only `verify --baseline` does (`TEST_NO_CACHE=1` through the build). *Decided by agent* (`lean-tests-result-cache`, built in session), 2026-12-14, not flagged: (1) a full run that runs every file only for `--no-cache`, `--budgets`, `TEST_NO_CACHE` or `TEST_BUDGETS` still saves its passes, since its tests run as in any full run; `UPDATE_GOLDEN`, `AGEBEN_TRACE` and `AGEBEN_DEBUG` change what a test does or prints, so such a run saves nothing (high); (2) the record keeps the tracked and untracked files and listed directories a test reads, less the modules its own imports reach, which the key already hashes; a probe of a file that does not exist is dropped, and a listing of the root is `./`, which stands for every file (high); (3) an entry recorded before the record covered every file counts as no record for the cache (`tracked: true` marks the new ones), and still serves `verify --changed` (high); (4) a shard that fails with no failing test named in its log vouches for none of its files (high); (5) only a file specifier (relative, absolute, `#`, `file:`) that names no file makes a module blind, and a bare one is a package that `package-lock.json` pins; 11 of 563 test files are blind, most through a fixture string or a real computed import (medium); (6) `SHARED_INPUTS` adds `package.json`, `tsconfig.json` and the cache module to the design's list, since tsx reads the first two in every test and the third is the key's recipe (high). Measured under [Measuring](#measuring). *User decision*, 2026-12-15: the ideas `load-order-cycle-check.md` and `test-process-counts.md` become the stories `lean-tests-load-order` and `lean-tests-process-counts`, each taking its idea's recommendations. *Decided by agent* (`lean-tests-load-order`, built in session, so with no handoff), 2026-12-15, not flagged: (1) the lint is a third part of the build's `lint typed` job over its one program of `tsconfig.json` (`scripts/lint-load-order.ts`, `npm run lint:load-order`), so it reads the `.ts` files of `src/` and `scripts/` and no `.mjs` file (high confidence); (2) an import whose names are read only as types makes no edge, since esbuild drops it as tsc does (high); (3) the walk follows a reference into a function only when it calls it: the callee of a call, `new` or tagged template, or a callback handed to a library function such as `map`; a function stored in a table or handed to a function of the program's own runs only when that code calls it. Following every reference, as `deps --split` does, flagged 2,972 reads, nearly all through realizer tables built by `termEntry(…, fn)` (high); (4) a script's entry guard (`if (import.meta.url === …) main()`) is not load-time code, since an entry runs after every module of its cycles and a test that imports the file never runs it (high); (5) a `const` that holds only arrow or function expressions is followed like a function (high). **Count before the lint landed**: 0 load-time reads across a cycle in `scripts/` and 0 in `src/` (15 cycles, 118 files), so `move-decl` moved nothing; 66 more lay under the entry guards of `scripts/backlog.ts`, `conduct.ts` and `run-queue.ts`, passed over by (4). On the tree before `206849c96` the lint finds the one read that made `run-queue-settings.test.ts` fail alone (`USAGE` in `runner-lock.ts` reads `STOP_WHENS`), and that test throws there when run alone. User decision (`lean-tests-process-counts`, built in session), 2026-12-15: a test file whose process count varies from run to run (`heavy-lock.test.ts` polls real locks: 72, 51, 51 and 52 seen) keeps the strict rule, any count above its row a rise; its row holds its highest count seen, and `test-times -- --write` lowers it as any other, to its count alone. *Decided by agent* (`lean-tests-process-counts`, built in session), 2026-12-15, high confidence, not flagged: (1) a spawn made through a helper counts against the test file on its stack, the innermost, and its line names the helper's call site: a helper runs nothing alone, and the budget, the shards and the result cache all key on test files; a process the preload starts carries its test file to its own children, which count against it too; (2) the record is `scripts/lib/test-processes.tsv`, beside `test-times.tsv` and merged by union, and a file with no row may start none; (3) a row is the file's count run alone, not its count in a full run: a shard's files share one process, so a spawn a module makes once per process (`runner-ui.ts` building its bundle, a cached git call of `test-repo.ts`) counts against the first file that needs it, and seeding from a full run gave `runner-ui-park.test.ts` no row and `test-repo.test.ts` 21, which the next full run, packed otherwise, exceeded at 1 and 22, their steady counts alone; (4) `test-times -- --write` never raises or adds a row, and lowers one only to its file's count alone, counted again for each file that started fewer than its row in the run, so a rise is written only by naming the file, `npm run test-processes -- --write FILE`, and the record was seeded by counting all 573 test files alone; (5) a shard that fails leaves no counts, and `test-processes -- --write` leaves out a file whose tests fail, since their counts may be short; (6) only a spawn with a frame of the repo's own code counts: a tool's spawn for itself (tsx starting the esbuild service on a cold transform cache, npm its shell) came and went with that cache, and gave `src/interpret/cli.test.ts` 2 in the landing verify against 1 alone.

**Related:** [testing.md](../../meta/testing.md#lean-tests) (*Lean tests*, *Test cost*, *Test hooks*), `scripts/test.mjs`, `scripts/lib/test-shards.ts`, `scripts/lib/test-times-reporter.mjs`, `scripts/lib/test-cost.ts`, `scripts/lib/test-cost-allow.tsv`, `scripts/test-times.ts`, `scripts/lib/git-run.ts` (`GitRun`), `scripts/lib/story-areas.ts` (`areaOf`), `scripts/lib/cli-entry-lint.ts`, `src/define-cli.test.ts`, `scripts/lib/changed-scope.ts`, `scripts/lib/doc-reads.ts`, `scripts/lib/no-write-guard.mjs`.

**Design authority:** *none*. No form or reading changes, and no grammar page changes. A test is deleted or rewritten only under the lean tests rules; what the code does is unchanged.

## Problem

A full `npm test` runs at every build, every full verify, each phase's baseline and each landing. The last full run (`tmp/logs/test-times-*.json`, 2026-12-11) took 457 test-seconds over 544 files and 8,290 tests, in five shards; the slowest shard took 149 s of wall time, about 40 s of it loading before its first test.

- **A few hundred tests are most of the time.** The 224 tests over half a second take 377 s, 83% of the total; the 6,061 tests under 10 ms take 10 s.
- **Processes and git repos.** Test files that spawn processes take 165 s (61 files), and those that build real git repos 50 s (12 files). Many check git's own behaviour (a push that fast-forwards, a clone that restores) or stage real races between processes for a lock or a wait.
- **`--help` spawns.** `scripts/script-help.test.ts` spawns about 90 scripts for `--help` (21 s), and 87 more tests named for `--help`, usage errors or `exits 0` take 24 s; `defineCli`'s own test covers that behaviour.
- **Corpus passes.** About ten files walk every doc example or compare our code with a reference (`accounting` 19 s, `round-trip-ratchet` 12 s, `fast-first` against Chevrotain 16 s, `gloss-inverse` 8 s, `lexicon-published-lint` 6 s, a Vite build 6 s), each reading the corpus again.
- **Redundant tests.** Thousands of quick tests cost little time, but many restate another test or check a value's existence before pinning it. They cost each reader, agent or person, the reading.

By area (`areaOf`), test files and seconds: workflow 157 files, 166 s; engine 160, 145 s; tooling 110, 83 s; language 79, 51 s; learner 38, 12 s.

## Goals

- A full `npm test`'s test-seconds and its slowest shard's wall time drop as far as the stories' changes take them, ideally to half of the measure above (228 s and 75 s) on the same machine; the half is the hope, not a bar any story must clear.
- Every area's tests meet [lean tests](../../meta/testing.md#lean-tests): redundant tests and assertions deleted, known libraries mocked, one spawn a script, one pass over each corpus.
- The per-test budget is checked, so a new slow test shows in the next full run: with `--budgets` while the epic's stories run, and in `npm run hygiene` for every other change ([budgets](#budgets)).

## Non-goals

- Changing what any source does. A source edit is made only to give a test a seam (a `GitRun` parameter, an injected clock).
- Fewer full runs. How often a phase runs a full verify is [conducting.md](../../meta/procedures/conducting.md)'s.
- Lowering coverage to meet the goal: a deleted test's lines are still reached by another, or listed with why they need no test ([trimming](#trimming)).

## Design

### Measuring
<a id="measuring"></a>

`npm run test-times -- --areas` prints, from the last full run, each area's test files, tests and seconds, and the seconds of its tests over the budget. Each story records the lines for its area from a full run before its first change and after its last in its handoff, and its Definition of Done asks for those lines, not a drop of a given size.

**Baseline**, the full run of `lean-tests-budgets`'s verify, 2026-12-12 (suite record 368 s; 6 files over 5 s and 128 tests over half a second with no allow row):

```
area      files  tests  seconds  over 0.5 s
language     79   2060     32.3        24.3
engine      160   2338     90.5        58.0
learner      37    524      8.7         2.4
workflow    154   2001    174.3        87.7
tooling     110   1410     62.2        44.7
none          0      0      0.0         0.0
total       540   8333    368.0       217.1
```

**`lean-tests-mock-clock`**, its areas' lines. Before, main's last full run of 2026-12-11; after, the story's full verify of 2026-12-12 with `TEST_BUDGETS=1` (a suite total moves with the machine's load):

```
          area      files  tests  seconds  over 0.5 s
before    workflow    154   1982    166.3        67.0
before    tooling     110   1401     83.5        63.0
before    total       539   8290    457.2       266.0
after     workflow    158   1995     77.5        23.0
after     tooling     116   1357     32.1        15.8
after     total       554   8304    268.3       133.9
```

In those runs `heavy-lock.test.ts` took 10.2 s before and 2 s after, `verify-snapshot.test.ts` 5.4 s and under 1 s, and `engine-diff.test.ts` 7.9 s (7.4 s of it a round-trip test since moved to `engine-diff-run.test.ts`) and 2 s.

**After `lean-tests-cli-lint`**, its landing verify, 2026-12-12 (tooling and workflow, its areas; the total moves with the machine's load):

```
area      files  tests  seconds  over 0.5 s
workflow    154   1993    139.5        54.5
tooling     112   1336     46.2        28.1
total       543   8258    323.1       158.8
```

**`lean-tests-shard-load`**, each shard's seconds, 2026-12-14. Before, the baseline verify on the story's first commit, which only records the load (shard status lines; the per-shard logs went with the snapshot); after, the story's full verify with `TEST_BUDGETS=1`. Shard 5 is the own-process shard, and its peak memory is its parent process only:

```
          shard  files  parser   test s   load s   wall s  peak MB
before        1      -  -            -     22.6     55.2        -
before        2      -  -            -     35.3     65.9        -
before        3      -  -            -     20.5     63.3        -
before        4      -  -            -     34.7     71.1        -
before        5      3  own          -      6.7      6.8        -
after         1    117  yes       30.4     23.4     56.7     1928
after         2    116  yes       25.2     16.7     43.9     1814
after         3    118  yes       33.1     26.7     62.7     1871
after         4    209  no        29.9      9.0     40.1     1066
after         5      3  own        3.9      4.4      4.5       66
```

Slowest shard 71.1 s before, 62.7 s after; summed load 119.8 s before, 80.2 s after. A first after-run with the parser files on two shards and every other file on the rest made it worse (85.3 / 89.4 / 39.3 / 36.3 s wall), since the packer did not weigh load; the load rows fixed that. Test files under tooling and workflow that reach the parser: 48 before, 25 after, each of the 25 testing a function that parses; all test files: 255 of 563 before, 219 after. The tests over the per-test budget in files the story changed changed only in an import line. Areas after:

```
area      files  tests  seconds  over 0.5 s
language     81   2068     19.9        15.5
engine      161   2350     61.2        32.9
learner      38    533      5.4         0.6
workflow    159   1505     20.4         2.4
tooling     124   1418     15.5         7.9
total       563   7874    122.4        59.2
```

**`lean-tests-corpus`**, 2026-12-14. Before, a full `npm test` with `TEST_BUDGETS=1` on the story's base; after, the story's full verify with `TEST_BUDGETS=1`. The machine was loaded in both, so totals move by several seconds from run to run:

```
          area      files  tests  seconds  over 0.5 s
before    language     81   2068     21.9        17.6
before    engine      161   2350     70.8        38.7
before    learner      38    533      6.5         1.4
before    workflow    159   1505     19.4         2.5
before    tooling     124   1418     16.1         7.5
before    total       563   7874    134.8        67.7
after     language     81   2068     16.1        11.3
after     engine      160   2349     61.3        29.1
after     learner      38    533      5.9         0.5
after     workflow    159   1505     21.9         2.8
after     tooling     124   1418     18.2        10.3
after     total       562   7873    123.4        53.9
```

Shards, wall s, before / after: 49.9 / 56.4, 56.6 / 57.2, 48.1 / 55.4, 41.7 / 44.6, 2.1 / 5.1; summed load 57.8 s of 198.4 s wall before, 80.8 s of 218.7 s after. Load and wall time moved with the machine: the story changed what the corpus tests do once loaded, not what a shard loads. The corpus tests named in [Problem](#problem), seconds before / after:

```
round-trip-ratchet  every listed ok trip still round-trips          7.2 / 7.1
accounting          translate() never throws, every part used       6.0 / 3.4
fast-first          optional first tokens match chevrotain          5.7 / 0.6
fast-first          reachable tokens match the firstSet             2.5 / 2.2
fast-first          alternation first tokens match chevrotain       0.2 / 0.2
lexicon-published   every root + ending its own morph gloss label   3.8 / 3.6
solve-browser       a Vite build of a one-line entry                3.1 / -  (in npm run release)
meaning             projects every doc example                      2.3 / 1.8
gloss-inverse       round-trips every morph-glossed example         2.3 / 2.4
sweep               reads every doc example without throwing        1.1 / 0.1
llm-prompt          checkpoint answers as the test set              0.7 / 0.1
```

`fast-first.test.ts` took 8.4 s in the full run before and 3.0 s after; alone, 4.08 s before and 1.57 s after (`test-times --compare`, two runs each). Its 2,604 decisions have 757 distinct lists of alternatives. No corpus test was one test an example, before or after. The release's Vite build took 2.0 s in a probe.

**`lean-tests-result-cache`**, 2026-12-14, on the story's branch with every test file recorded. The cache check, from start to the packed shards, over 563 test files and 1,421 modules: 0.21 s with no scan cache, 0.12 s with one (two probes each). Full runs, wall from the shell: with `--no-cache`, 64.4 s (shards 63.2 / 60.1 / 53.0 / 48.3 / 5.0 s, 7,890 tests); a second full run with no change, 3.4 s, with 552 of 563 files skipped and 72 tests run in the 11 files with no key (slowest shard 2.3 s). The first run with `TEST_BUDGETS=1` had 21 tests over the per-test budget, none added or changed by this story.

**`lean-tests-process-counts`**, the counting preload's cost on a full `npm test -- --no-cache`, 2026-12-15, in the run worktree while the runner built beside it (load 9 to 10). Four runs alternating, the preload off by a temporary switch and on; CPU is user plus system seconds of the whole process tree, and the shards' seconds are the slowest three:

```
       cpu s   slowest shards s
off    241.4   53.0 51.9 51.5
on     254.5   57.1 54.9 54.5
off    239.7   50.1 49.6 48.4
on     248.1   55.5 54.1 52.1
```

The preload's own work, timed inside it on a further full run: 85 processes loaded it in 231 ms in all, and its 191 calls spent 75 ms reading their stacks, about 0.3 s of CPU. The gap between the pairs above, about 11 s of CPU and 5 s on the slowest shard, is far more than that, and what makes it up was not found; a run beside the runner's builds is a noisy measure. That run counted 186 processes in 51 test files, none of them unattributed.

### Budgets
<a id="budgets"></a>

The test cost check (`scripts/lib/test-cost.ts`) also warns on a test over half a second in a full run whose file has no row in `test-cost-allow.tsv`, listed as files are now, likely new ones first. It also keeps a suite record, the full run's total test-seconds, in `test-times.tsv`, and warns when a full run is more than 15% over it; `test-times -- --write` lowers the record and never raises it, and raising it takes `--raise-record`. Both are warnings, as the file budget is, since a busy machine can double a run's times. Both print only with `npm test -- --budgets` (or `TEST_BUDGETS=1` before `npm run build` or `verify`), so runs outside this epic get no lines they are not asked to act on: every story of this epic sets it for its full runs. Outside them, the file, per-test and suite checks are hygiene findings, which `npm run hygiene` reports and the hygiene epic's refill turns into stories; no run prints them by default ([epic-only checks](../../meta/procedures/planning.md#epic-only-checks)).

### `--help` and usage tests
<a id="help-tests"></a>

`scripts/script-help.test.ts` is replaced by a lint, run by the build, that reads each `package.json` script's entry (`scriptEntries`, `scripts/lib/script-specs.ts`) and fails when a top-level statement before its `defineCli` parse does work (a call, an `await`, a top-level `for`), and when a script with no `defineCli` is not one of the listed non-CLIs. Every other test whose subject is `--help`, a usage error or an exit code on a bad flag is deleted; a script's own test file keeps one spawn, for its wiring ([lean tests](../../meta/testing.md#lean-tests)).

### Mocking git
<a id="git-mocks"></a>

Every module that runs git takes a `GitRun` (`scripts/lib/git-run.ts`); a module that spawns git itself (about 22 under `scripts/`) is moved onto `git`, `gitRaw` or `gitInput`. Its tests pass a `node:test` mocked function as the `GitRun`, answering each command with what the module needs to read, and assert the commands it ran and what it did with the answers. Each such module keeps one test against a real `git init` repo, for its wiring, until [recorded git](#recorded-git) replaces it with a recording. The backlog store's tests open SQLite in `:memory:` unless a file is their subject. A mocking package is added only for a library `node:test`'s mock cannot stand in for, and is named in the handoff with why.

### Recorded git
<a id="recorded-git"></a>

A test never starts git. Every git answer a test hands a module is git's own, recorded from a real repo by a script outside the suite, and a test fails as soon as the module asks git for anything the recording does not hold. Real git runs again only when a recording is stale: the module's commands changed, its scene changed, or git's version did.

- **Scenes.** A module's scenes are in `scripts/lib/git-scenes/<module>.ts`. That file is not a test file, since the recorder imports it ([lean tests](../../meta/testing.md#lean-tests), *A child process that cannot multiply*). A scene has a name, the files it writes, its git setup (commits, branches, a remote, a conflict), and its run: the calls into the module, given a `GitRun` (and a `GitInputRun` where the module takes one) and the repo's root. Each failure the module handles (a conflict, a missing ref, an empty repo, a dirty tree) is a scene of its own, built on a real repo like any other.
- **Recording.** `npm run record-git -- <module>…` (`--all` for every module) builds each scene's repo with `testRepo`, under fixed `GIT_AUTHOR_DATE` and `GIT_COMMITTER_DATE`, runs its setup, then runs its run on a recording `GitRun`. It writes `scripts/lib/git-answers/<module>.json`: `git --version`, a hash of the scene file, and each scene's calls in order. A call holds its runner (`git`, `gitRaw`, `gitInput`, or one of `cleanGit`'s), its folder, its arguments, its input, `ok`, `out` and `reason`. The setup's own git calls are not recorded. The repo's path and the temp folder become placeholders. Anything else that varies from run to run is replaced by a rule in the scene file, with a comment saying why; a rule that hides a whole output is refused.
- **Replay.** `replayGit(module, scene)` (`scripts/lib/git-replay.ts`) writes the scene's files to a temp folder and returns a `GitRun` (and a `GitInputRun`) that answers the recorded calls in order. Each call must match the next recorded one exactly: runner, folder, arguments and input, and the files on disk, by a hash of the working tree the recording keeps for each call, so an answer holds only for the files git saw (a scene names under `ignore`, with why, a path whose files differ from run to run). A call that differs, or one past the end, throws, naming the call, the recorded one, and the fix, `npm run record-git -- <module>`. A recorded call the test never made fails it the same way at its end. Unlike `mockGit`, replay has no prefix match and no fallback.
- **Why replay is sound.** git's answer depends on the repo, the command, git's version and its environment. The scene fixes the repo, and the recording holds the rest. So while the module makes the same calls in the same order, each answer is what git would print now, and the moment it makes another call, replay fails. A change to how the module reads an answer needs no new recording.
- **Stale recordings.** A test in the suite, with no git, checks each recording's scene hash against its scene file, and fails naming the module. `npm run record-git -- --all --check` records every scene again in memory and fails on any difference, naming the call and both outputs, or on a git version other than the recorded one, naming both. `npm run release` runs it, so a new git is caught before a deploy.
- **What stays real.** A test file that starts git says so with `// test-git: real` on a line of its own after its imports, followed by why. `npm run lint:test-git`, run by the build, fails on a test file that starts git without it: one that imports `testRepo`, `testClone`, `builtRepo`, `git`, `gitRaw`, `gitInput` or `cleanGit`, or spawns `git`. Only the git seam's own tests (`scripts/lib/git-run.test.ts`, `scripts/lib/test-repo.test.ts`), the recorder's and replay's, and a test whose module reads files git itself wrote that a scene's files cannot stand in for, carry the mark.
- **Hand-written answers.** `mockGit` stays only for a failure no scene can make git give (a spawn failure, a `busy` lock), each answer with a comment naming why.
- **What a test of a write checks.** A module that writes to the repo is checked by the commands it runs and what it makes of git's recorded answers, not by the repo's state afterwards; that state is git's promise ([lean tests](../../meta/testing.md#lean-tests), *No test of code we did not write*).

### Mocking time and processes
<a id="clock-mocks"></a>

Lock, wait, timeout, poll and retry logic (`heavy-lock`, `verify-snapshot`, `verify-reuse`, the waits in `engine-diff`, `backlog-store-procs`, `run-queue-procs`, `unit-baseline`, the runner UI's polls) is tested under `node:test`'s mocked timers and a mocked lock or process, so a test of a wait takes no real time. A source that reads the clock or sleeps directly takes an injected clock. Each module keeps one test with real processes, for its wiring, of a kind that cannot multiply ([lean tests](../../meta/testing.md#lean-tests)).

### Corpus passes
<a id="corpus"></a>

The tests that walk every doc example share one parse of the corpus per shard: a cached index they all read, with the files in one `test-shard-group`, so the corpus is parsed once a shard, not once a file. A check over the corpus is one test, not one test an example. The Vite build test (`src/interpret/solve-browser.test.ts`) moves to `npm run release`'s checks. The Chevrotain comparisons in `src/parse/allstar/fast-first.test.ts` are kept, made cheaper by computing each grammar's lookahead once for both of its tests.

### Trimming
<a id="trimming"></a>

An area's trim reads every test file the area owns (`areaOf`) and applies [lean tests](../../meta/testing.md#lean-tests) aggressively: it deletes each existence, type or length assertion a later assertion makes redundant, merges `match` runs into one `deepEqual`, deletes each test that restates another or a type, and folds a row-by-row table test into one test over the table. No count is a target: a cut is as large as the rules make it, and the handoff gives the area's tests before and after.

The guard is coverage: Node's test coverage (`npm test -- <files> -- --experimental-test-coverage`), run over the area's test files before and after, shows no line or branch of the area's non-test sources that the old tests reached and the new ones do not, except each one the handoff lists with why it needs no test (it is only reached by a deleted test of code we did not write, or is dead).

### Shard loading
<a id="shard-load"></a>

`npm test` records each shard's load seconds beside its test-seconds, and `test-times` prints them. The packer keeps the test files that build the sentence parser apart from those that do not, so a shard with no parser-building file never builds it, and no tooling test imports the parser when the function it tests does not need it.

### Result cache
<a id="result-cache"></a>

A full `npm test` skips a test file whose inputs are unchanged since its last passing run. The check runs in `scripts/test.mjs` before the shards are packed, loads no test code, and costs well under a second: `git ls-files -s` (4 ms) gives the content hash of every tracked file, `git status --porcelain` (9 ms) names the edited ones, and only those are hashed (all of `src`, `scripts`, `docs` and `data` hash in 80 ms).

A test file's **key** hashes three parts:

1. **Its import closure**, from a scan of each source file's static `import` and `export … from` lines. Each file's imports are cached by its blob hash, so a run scans only the files edited since the cache was written. A dynamic `import()` whose path is not a string literal, or a path the scan cannot resolve, makes the file uncacheable: it always runs.
2. **The files it reads that are not imported**, from the doc-reads map (`scripts/lib/test-doc-reads.json`, `scripts/lib/doc-reads.ts`), extended from `docs/` to `data/` and every other tracked file a test reads. The map is recorded in its own run, one test file a process (`npm run test-doc-reads -- --write`), so a read is never credited to the wrong file, as it would be in a shard's shared process; a full run records nothing. A test whose record is missing, or whose source has changed since it was recorded, runs, as `verify --changed` already treats it.
3. **What every test depends on:** Node's version, `package-lock.json`, `scripts/test.mjs`, `scripts/lib/test-shards.ts` and the reporter.

The last passing key of each test file is kept under `tmp/`, by `tmpPath()`, with its times and its test keys. A skipped file's times and keys carry over, and the run's summary counts the files skipped. A file runs when its key differs, it has no passing key, or it failed last time.

The shards are packed from the files that run, so a run whose skipped files include every parser-building file never builds the parser (`lean-tests.md#shard-load`).

**Guards.** `--no-cache` runs every file; `npm run release` and `verify --baseline` pass it. Any environment variable passed through to the tests (`UPDATE_GOLDEN=1`, `TEST_BUDGETS=1`) turns the cache off for that run, and so does `--budgets`: the suite record and the per-test budget need every file's times. A test that reads what no key holds (git history, `tmp/`, the network, the clock as data) is already barred by the no-live-state rule ([test cost](../../meta/testing.md#test-cost)); a test found to depend on one is fixed, never given a key part of its own.

## Open decisions

None.
