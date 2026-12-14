## Groups

### verify-build-and-snapshot

Kind: `tooling`. Tier: review. Cloud: yes. After: none. Shares `scripts/unit-worktree.ts` with *unit-worktree-keys*, `scripts/hooks/procedure-at-edit.mjs` with *bash-hook-missing-script* and `scripts/verify.test.ts` with *test-spawns-outline*: put each pair in one story. The open `lean-tests-trim-tooling` trims every tooling test file, these included: whichever lands second rebases.

- 2026-12-09 (`markup-next-index.md` P1): the shared `node_modules` (`/workspaces/clarity-language/node_modules`) has no `vue-tsc` (nor its `.bin` link), so `npm run build` stops at `vue-tsc -p docs/grammar/.vitepress` with `spawn … ENOENT`, before its tests. `verify` then still reports `PASS` (`every job passed`), because the start baseline holds the same crash as its one error key. Run `npm install` in the main checkout, and have `verify` fail when the build job exits before its test job.
- 2026-12-12 (retro of `lean-tests-git-mocks.md`): `lint ageben` fails on the full `verify` of the story's baseline and of its phase 4 (`failed: lint ageben` in `tmp/logs/verify-last.log`), yet its log block shows only vitepress warnings (`The language 'ageben' is not loaded`, `node:module` externalized for `clingo-wasm`) and no error line. Find what fails, fix it, and have the job print its error.
- 2026-12-09 (`reader-fixes.md` P1): the saved `sweep` record the unit worktrees read is stale: `npm run sweep -- --diff` on an unchanged tree shows many unrelated moves (readings kept 4593 → 5210, `noRow overlay:plan:th` 67 → 11); re-save it on `main` (`npm run sweep -- --save`), and have the start-of-phase save cover it as `engine-diff --save --reuse` does.
- 2026-12-12 (retro of `simplify-speech-spans-replies.md`): `npm run verify -- --baseline --snapshot --harness` (`decideSnapshot` in `scripts/verify.ts`) writes a new `engine-diff` start record over `tmp/state/engine-diff.json` even when that file already holds a clean record whose `head` is an ancestor of HEAD. In a resumed phase 1, that replaced the pre-story record with one at post-C1 HEAD, and the owner had to copy the old record back by hand before `engine-diff --diff`. Keep such a record, or refuse and say so, rather than saving over it.
- 2026-12-14 (`lean-tests-shard-load`, session build): `verify --baseline --snapshot` removes its snapshot worktree with the full run's `tmp/logs/test-times-*.json`, so `npm run test-times` (`--shards`, `--areas`) has no logs after a snapshot baseline; copy them into the checkout's `tmp/logs/` as the records are copied into `tmp/state/` (`scripts/lib/verify-snapshot.ts`).

**State at the refill:**
- Item 7: `vue-tsc` is in the shared `node_modules` now (`node_modules/.bin/vue-tsc`), so the install half is done. The check half holds. `buildCrashed` (`scripts/lib/verify.ts:291`) fails only a build that printed no failed job line. A build that fails one job and stops before the rest (`typecheck` before `test`) prints that job's line, and the compare path of `main` (`scripts/verify.ts:601-606`) passes when the job's key is in the baseline. The jobs that never ran are worked out only on a baseline (`missed`, line 593).
- Item 104: the last full verify on `main` shows `✓ lint ageben`, so the failure does not show now, and its log is gone. A silent failure has a likely cause in `scripts/build.mjs`. `run` (line 101) reads only `code` in `child.on("close", (code) => …)` (line 112). A job killed by a signal (the memory guard, an OOM kill) closes with code null and prints nothing of its own, so `report` (line 92) prints `✗ <label>` and nothing says why.
- Item 5: since 2026-12-10 the hook text for `sweep` (`scripts/hooks/procedure-at-edit.mjs:152-158`) tells a worker to `sweep --save` before its first edit. That covers the stale record by hand, but nothing saves it at a phase's start. `unit-worktree add` copies the parent's `tmp/state/*.json`, `sweep-accounting.json` among them (`scripts/unit-worktree.ts:179-185`). It skips only `PARENT_RECORDS` (line 42: the baseline and the `engine-diff` record). The snapshot's harness step runs only `engine-diff --save` (`DEFAULT_SAVE`, `scripts/lib/verify-snapshot.ts:41`).
- Item 109: `decideSnapshot` (`scripts/verify.ts:508`) calls `reuseEngineRecord` (`scripts/lib/verify-snapshot.ts:133`) only under `--reuse`. When that finds no reusable record, it asks the snapshot to save, which writes over `tmp/state/engine-diff.json` whatever it held.
- Item 132: the snapshot copies back only `tmp/logs/verify-last.log` (`scripts/lib/verify-snapshot.ts:242-246`) before it removes the worktree. The full run's `tmp/logs/test-times-*.json` go with the worktree.

**The change.**
1. Item 7, `scripts/verify.ts` `main`: move the `missed` computation (line 593: `jobLabels()` less `ran`, with `test` left out under `--fast`) above `if (options.baseline)`, so both paths share it. A full run that is not a baseline then fails with `did not run: <jobs>` when any job is missing, whatever its keys say. Put the rule in `scripts/lib/verify.ts` beside `buildCrashed` (`jobsNotRun(ran, labels, fast)`) and test it in `scripts/lib/verify.test.ts`.
2. Item 104, `scripts/build.mjs` `run` (line 101): take `(code, signal)` on `close`. When a job ends non-zero, append one line to its output saying how it ended (`exited 1`, or `killed by SIGKILL`) before `report` prints it, so a job that printed no error line still says why. Put the line's text in `scripts/lib/build-output.ts` (`exitNote(code, signal)`) and test it in `scripts/lib/build-output.test.ts`. Do not chase the old failure further: its log is gone. If it comes back, the new line names its cause.
3. Item 5, the phase-start save covers `sweep`. Pick: run it in the snapshot's harness step, not as a fifth `engine-diff` record kind. `sweep` keeps its own record, and only the harness's commands change.
   - In `scripts/lib/verify-snapshot.ts`, whenever the snapshot runs the `engine-diff` save, run `tsx scripts/sweep.ts --save` after it. Copy the snapshot's `tmp/state/sweep-accounting.json` into the checkout's `tmp/state/`, as the engine record is copied. Sweep counts read the same engine inputs as the record, so a reused record's sweep save, written beside it, still holds.
   - Add `sweep-accounting.json` to `PARENT_RECORDS` (`scripts/unit-worktree.ts:42`), so `add` no longer copies a possibly stale one.
   - In a unit worktree with no save of its own, have `sweep --diff` (`scripts/sweep.ts:67-71`) read its parent checkout's save. It waits on the parent's `engine-diff` harness lock, as `engine-diff --wait` does, and finds the parent as `readUnitBaseline` (`scripts/lib/unit-baseline.ts:75`) does.
   - Reword the `sweep` hook text (`scripts/hooks/procedure-at-edit.mjs:152-158`): the phase start saves the counts, and a unit reads its parent's.
   - The item's re-save on `main` is a local `tmp/` step, and this change makes it moot.
4. Item 109, `decideSnapshot`: pick keeping over refusing. Before asking for a save, read the checkout's `tmp/state/engine-diff.json` and keep it when it is a clean record whose `head` lies between the fork from `main` (`git merge-base HEAD main`) and HEAD. Then print `engine-diff: kept the start record of <head>; delete tmp/state/engine-diff.json to save one for HEAD` and skip the save. A record older than the fork, such as one copied from the main checkout, is saved over as now. Reason: in a resumed phase 1 the pre-story record is the start record the diff needs, and refusing would stop the start baseline over a record that is right. Put the rule beside `reuseEngineRecord` (`keptEngineRecord(root, head, git)`). Test it in `scripts/lib/verify-snapshot.test.ts` on new scenes in `scripts/lib/git-scenes/verify-snapshot.ts`, then run `npm run record-git -- verify-snapshot`.
5. Item 132: after the snapshot's build (`scripts/lib/verify-snapshot.ts:238-246`), delete the checkout's `tmp/logs/test-times-*.json` and copy the snapshot's in their place, beside the `verify-last.log` copy, so `npm run test-times` reads the run the baseline came from. Extend the snapshot test that checks the log copy.

**Files:** `scripts/verify.ts`, `scripts/lib/verify.ts`, `scripts/lib/verify.test.ts`, `scripts/build.mjs`, `scripts/lib/build-output.ts`, `scripts/lib/build-output.test.ts`, `scripts/lib/verify-snapshot.ts`, `scripts/lib/verify-snapshot.test.ts`, `scripts/lib/git-scenes/verify-snapshot.ts`, `scripts/lib/git-answers/verify-snapshot.json`, `scripts/sweep.ts`, `scripts/lib/sweep.test.ts`, `scripts/unit-worktree.ts`, `scripts/hooks/procedure-at-edit.mjs`.

**Proof:**
- `npm test -- scripts/lib/verify.test.ts scripts/lib/build-output.test.ts scripts/lib/verify-snapshot.test.ts scripts/lib/sweep.test.ts scripts/verify.test.ts scripts/unit-worktree.test.ts scripts/hooks/procedure-at-edit.test.ts`
- `npm run record-git -- --all --check`
- `npm run verify -- --since main`

### heavy-lock-signals

Kind: `tooling`. Tier: review. Cloud: no. The race shows in about 1 run in 4 under real `flock` processes and load, and its proof repeats a probe of real processes on the dev machine. After: none. The open `lean-tests-trim-tooling` trims `scripts/lib/heavy-lock.test.ts`: whichever lands second rebases.

- 2026-12-08 (`verify-worktree-fixes.md` P1): in about 1 run in 4, a SIGTERM sent to a top-level heavy caller under the two-level lock (checkout lock, then a machine slot) kills it by the signal instead of making it exit 143; the code before H1 does the same at the same rate. Find where `scripts/lib/heavy-lock.mjs` loses the forwarded signal's exit code.
- 2026-12-12 (`fail-loudly-baseline-zero`): the errno test is written three times, `hasCode` in `scripts/lib/heavy-lock.mjs` and `scripts/lib/machine-load-checkouts.ts` and `isMissing` in `scripts/lib/usage-latest.ts`; one shared helper beside `src/fs-required.ts` would replace them.

**State at the refill:**
- Item 3: no commit since the item has touched the forwarding. `runFlock` (`scripts/lib/heavy-lock.mjs:257-301`) adds `forward` for SIGINT, SIGTERM and SIGHUP at line 288 and removes it on `close` (line 291). `holdLock` (line 441) and `holdHeavySlot` (line 460) end with `sys.exit(run.code)`. Under the two-level lock, the top process runs `flock` on the checkout lock, which runs the script again; that copy's `holdHeavySlot` runs a second `flock` on a slot. Some windows have no listener at all: in the middle process, from its start to its `runFlock` call (imports, the git lookups of `heavySlotsDir`, `memoryCheck`) and during each round's `sys.sleep(poll)` (line 527); in the top process, between the `-n` try's close and the waiting `runFlock` (lines 447-451).
- Item 92: `hasCode` sits at `scripts/lib/heavy-lock.mjs:304` and `scripts/lib/machine-load-checkouts.ts:33`, and `isMissing` at `scripts/lib/usage-latest.ts:32`. `src/fs-required.ts` exports only `readRequired` (line 15) and `listDirRequired` (line 24).

**The change.**
1. Reproduce item 3 in a `tmp/scratch/` probe. It starts a two-level heavy run: a throwaway script under `holdHeavyLock`, with `HEAVY_LOCK_PATH` and `HEAVY_SLOTS_DIR` in a temp folder and a body that sleeps. It sends SIGTERM to the top pid at a random delay, runs 40 times, and counts exits by 143 against deaths by the signal (`close`'s `signal`). Each process logs to stderr, with pid and time, when its listener goes on and off.
2. From that log, find the window where the signal lands with no listener. Fix it so the top process always exits 143: take the signal listener at the start of `holdHeavyLock` and hold it to the exit, not only around each `runFlock`. Forward a signal to the child group once one runs, and exit `128 + n` when the signal came before any child started.
3. Test it in `scripts/lib/heavy-lock.test.ts` on the fake flock (`scripts/lib/heavy-lock-fake.ts`): a SIGTERM delivered in the window step 2 found, such as before the run starts or between slot rounds, gives exit 143. Keep the one real-process test as it is.
4. Item 92: export `hasErrnoCode(error: unknown, ...codes: string[]): boolean` from `src/fs-required.ts`, test it in `src/fs-required.test.ts`, and replace the three helpers with it. `heavy-lock.mjs` imports `../../src/fs-required.ts` the way it imports `./git-run.ts` (plain node strips the types; `fs-required.ts` imports only `node:fs`).

**Files:** `scripts/lib/heavy-lock.mjs`, `scripts/lib/heavy-lock.test.ts`, `scripts/lib/heavy-lock-fake.ts`, `src/fs-required.ts`, `src/fs-required.test.ts`, `scripts/lib/machine-load-checkouts.ts`, `scripts/lib/usage-latest.ts`.

**Proof:**
- `npm test -- scripts/lib/heavy-lock.test.ts src/fs-required.test.ts scripts/lib/machine-load-checkouts.test.ts scripts/lib/usage-latest.test.ts`
- the probe of step 1, 40 runs after the fix: every run exits 143

### test-spawns-outline

Kind: `tooling`. Tier: review. Cloud: yes. After: none. Shares `scripts/verify.test.ts` with *verify-build-and-snapshot*: put both in one story. The open `lean-tests-trim-tooling` trims these test files: whichever lands second rebases.

- 2026-12-08 (`cli-lint-fixes.md` P1): the `outline` closed-pipe crash is timing-dependent, and the spawn test in `scripts/outline.test.ts` also passes without the `EPIPE` handler; the first trace came through `Readable.pipe`'s onerror, so find what pipes into stdout and make the test reproduce the crash.
- 2026-12-11 (`test-cost-tool-tests` C2): test files that spawn `npx --no-install tsx` (about 1.5 s of npx start-up each) or write temp `.mts` / `.ts` probes (3–4 s of esbuild start each) pay costs that `process.execPath --import tsx` and `.mjs` probes avoid; `grep -rln '"npx", \["--no-install", "tsx"' scripts src` finds about four besides those the story changed.

**State at the refill:**
- Item 4: the handler is at `scripts/outline.ts:519-523`. The test (`scripts/outline.test.ts:148-161`) says in its comment (lines 149-150) that it guards the handler's path without reproducing the crash. It spawns `npx --no-install tsx` (line 153), so the script's stdout passes through the relays of `npx` and `tsx`. `outline.ts` itself pipes nothing, which makes those relays the likely home of the `Readable.pipe` in the first trace.
- Item 56: two test files spawn `npx --no-install tsx`: `scripts/outline.test.ts:153` and `scripts/verify.test.ts:85`. The grep's other matches are scripts, not tests (`fresh-reader.ts`, `checkpoint-pack.mjs`, `lib/retie-steps.ts`, `lib/run-queue-procs.ts`, `plan-units.ts`).

**The change.**
1. `scripts/outline.test.ts:153`: spawn `process.execPath, ["--import", "tsx", "scripts/outline.ts", …]`, as `scripts/grammar-rows.test.ts:19` does.
2. Make the closed-pipe test reproduce the crash. With the handler at `outline.ts:519-523` taken out, run the test 3 times; give the script an output long enough that writes outlive the reader's close (a long page, or `--summaries` over a large file). It must fail every time, and pass again once the handler is back. If a direct node run never crashes, the crash lived in the `npx`/`tsx` relay. Then say so in the test's comment, keep the handler, and keep the test as the path guard it is.
3. `scripts/verify.test.ts:85`: the same spawn change as step 1.
4. Temp probes: list test files that write a `.ts` or `.mts` probe and then run it (`grep -rln 'writeFileSync(.*\.m\?ts"' --include='*.test.ts' scripts src`, then read each match's spawn). Write as `.mjs` each probe that holds no types.

**Files:** `scripts/outline.ts`, `scripts/outline.test.ts`, `scripts/verify.test.ts`, and the test files step 4 finds.

**Proof:**
- `npm test -- scripts/outline.test.ts scripts/verify.test.ts`
- `grep -rln '"npx", \["--no-install", "tsx"' --include='*.test.ts' scripts src` prints nothing

### test-helpers-and-records

Kind: `tooling`. Tier: review. Cloud: yes. After: none. The other tooling checker's runner-UI group may also edit `scripts/lib/runner-api.ts`; if so, put both in one story.

- 2026-12-12 (user, moving the tests' processes to mocks): `commitFiles` (`scripts/lib/test-repo.ts`) runs `add -A` even when given no files, one git per template for a message-only commit; skip it then, unless a caller relies on it staging edits it wrote itself.
- 2026-12-13 (`lean-tests-recorded-git`, session build): three files in `scripts/lib/git-scenes/` each define their own small `caught` helper; move it to `scripts/lib/git-scene.ts` beside `defineScenes`.
- 2026-12-12 (`fail-loudly-runner-reports` P1): `TEST_PATTERNS` in `scripts/lib/test-files.ts:5` leaves out `scripts/runner-ui/*.test.ts`, so runner-UI tests sit beside `scripts/runner-ui.test.ts` instead; and `statusSlotSchema.status` in `scripts/lib/runner-api.ts` is nullable with no doc saying what null means.
- 2026-12-12 (`lean-tests-mock-clock`, session build): 17 test files on `main` have no current doc-reads record, so `verify --changed` cannot scope them; list them with `npm run test-doc-reads` and record them with `--write FILE…`.

**State at the refill:**
- Item 117: `commitFiles` (`scripts/lib/test-repo.ts:94-98`) always runs `add -A`. The one caller that passes no files is `scripts/lib/git-scenes/run-queue-merge.ts:61` (`w.commitFiles(wt, {}, …)`, through the run-queue world).
- Item 124: five scene files now define their own `caught`: `scripts/lib/git-scenes/meta-docs-tasks.ts:6`, `meta-docs-pages.ts:9`, `token-report-session-cost.ts:12`, `token-report-clusters.ts:39` and `token-report-story.ts:24`. `defineScenes` is at `scripts/lib/git-scene.ts:77`.
- Item 78: `TEST_PATTERNS` (`scripts/lib/test-files.ts:5-12`) has no `scripts/runner-ui/*.test.ts`, and no test sits in `scripts/runner-ui/` today. `statusSlotSchema.status` (`scripts/lib/runner-api.ts:103`) is nullable, and the doc above it (lines 95-99) does not say what null means. Null comes from `scripts/lib/runner-status.ts:304` (`spec?.status ?? null`): no story file names the id.
- Item 108: `npm run test-doc-reads` now lists 5 files with no record, down from 17: `scripts/lib/backlog-files.test.ts`, `scripts/lib/run-queue-status.test.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/run-queue.test.ts` and `scripts/runner-ui.test.ts`.

**The change.**
1. `commitFiles`: skip `add -A` when `files` is empty. First check `run-queue-merge.ts:61`: if the world's `commitFiles` relies on staging edits the scene wrote some other way, have that caller stage them itself. Then run `npm run record-git -- --all --check` and record each module it lists.
2. Export `caught` from `scripts/lib/git-scene.ts` beside `defineScenes`, import it in the five scenes, and record their modules again (`npm run record-git -- <module>` for each).
3. Add `scripts/runner-ui/*.test.ts` to `TEST_PATTERNS`, with a case in `scripts/lib/test-files.test.ts`.
4. `scripts/lib/runner-api.ts:95-99`: add that `status` is the story file's status, null when no story file names the id.
5. Last, after the edits above (a record older than its source counts as missing): `npm run test-doc-reads -- --write` for the five files of item 108, and for any file the edits made stale.

**Files:** `scripts/lib/test-repo.ts`, `scripts/lib/test-repo.test.ts`, `scripts/lib/git-scene.ts`, the five scene files, `scripts/lib/git-scenes/run-queue-merge.ts` (if step 1 needs it), `scripts/lib/git-answers/*.json`, `scripts/lib/test-files.ts`, `scripts/lib/test-files.test.ts`, `scripts/lib/runner-api.ts`, `scripts/lib/test-doc-reads.json`.

**Proof:**
- `npm test -- scripts/lib/test-repo.test.ts scripts/lib/test-files.test.ts`
- `npm run record-git -- --all --check`
- `npm run -s test-doc-reads` lists no file with no record
- `npm run verify -- --since main`

### test-shard-rows

Kind: `tooling`. Tier: review. Cloud: no. It reads the last full run's `tmp/logs/test-times-*.json`. After: none.

- 2026-12-12 (`lean-tests-budgets`): on that story's full verify, `npm run test-times` said its refreshed rows would pack the measured run's shards worse than the rows `test-times.tsv` holds (seconds per shard 83 / 96 / 93 / 95 now, 107 / 82 / 82 / 97 with the new rows), so the story kept the old rows. `updateTimes` (`scripts/lib/test-shards.ts`) rounds to whole seconds, lists only files of 2 s or more, and the rest weigh `DEFAULT_SECONDS`; find why the fresh rows balance worse, and have `--write` refuse rows that pack the run it measured worse.

**State at the refill:**
- `--write` (`scripts/test-times.ts:271`) writes whatever changed. It prints the shards' predicted seconds with the old rows and the new (lines 254-262) but compares nothing. `updateTimes` (`scripts/lib/test-shards.ts:224-244`) rounds to whole seconds (line 234) and adds a new file only at `LISTED_SECONDS`; an unlisted file weighs `DEFAULT_SECONDS` (0.1, line 23).
- The packer changed after the item (`lean-tests-shard-load` C4 and C7, 2026-12-14: parser shards apart, a load per file), so the item's numbers come from the old packer.

**The change.**
1. After the story's first full run, run `npm run -s test-times` and note in the handoff whether the new rows still pack the measured run worse than the old.
2. In `scripts/test-times.ts`, have `--write` and `--raise-record` refuse through `cli.refuse` when the new rows' largest predicted shard, load included, is larger on the measured run than the old rows'. The refusal names both packs and writes nothing. Put the comparison in `scripts/lib/test-shards.ts` (`packsWorse(oldSeconds, newSeconds)` over the per-shard seconds `loads` computes) and test it in `scripts/lib/test-shards.test.ts`.
3. If step 1 shows the new rows still pack worse, test the two suspects on the same logs: whole-second rounding (keep one decimal at line 234), and files under 2 s weighing 0.1 (weigh an unlisted measured file at its measured seconds). Keep whichever packs the measured run best.

**Files:** `scripts/test-times.ts`, `scripts/lib/test-shards.ts`, `scripts/lib/test-shards.test.ts`.

**Proof:**
- `npm test -- scripts/lib/test-shards.test.ts`
- `npm run -s test-times` prints both predicted packs; with `--write` it refuses when the new one is worse

### unit-worktree-keys

Kind: `tooling`. Tier: review. Cloud: yes. After: none. Shares `scripts/unit-worktree.ts` with *verify-build-and-snapshot*: put both in one story. The open `lean-tests-trim-tooling` may edit `scripts/lib/test-cost-allow.tsv` and `scripts/unit-worktree.test.ts`: whichever lands second rebases.

- 2026-12-11 (`test-cost-tool-tests` C1): `keyPrefix` in `scripts/unit-worktree.ts` (line 94) makes three git calls (`checkoutRoot`, `unitOwner`, `mainRoot`) and `unitKey` runs it once per ID, so `addUnits`, `mergeUnits`, `removeUnits` and `unitPaths` repeat it for each ID: about 300 of the 663 git calls in `scripts/unit-worktree.test.ts`, which got an allow row at 10–20 s on a full run. Work the prefix out once per call; then check whether the test's row can go.
- 2026-12-14 (`lean-tests-corpus` landing): the full verify calls the `scripts/unit-worktree.test.ts` row of `scripts/lib/test-cost-allow.tsv` stale (the file took 0.8 s, with no test near the budget, after `lean-tests-recorded-git` replayed its git); remove the row.

**State at the refill:**
- `keyPrefix` (`scripts/unit-worktree.ts:98-101`) makes three git lookups: `checkoutRoot`, `unitOwner` through `ownerRoot`, and `mainRoot`. `unitKey` (lines 104-106) runs it once per ID, from `unitPaths` (line 121), `addUnits` (200), `mergeUnits` (244) and `removeUnits` (382). Only `listUnits` (443) works it out once.
- The allow row is still at `scripts/lib/test-cost-allow.tsv:11`. Since `lean-tests-recorded-git`, `scripts/unit-worktree.test.ts` replays recorded git.

**The change.**
1. In the four functions, work out `const prefix = keyPrefix(cwd, gitRun)` once and use `prefix + id`. Keep `unitKey` for the single-ID caller (line 160).
2. Record the module's git again (`npm run record-git -- unit-worktree`), since the git calls change.
3. Run `TEST_BUDGETS=1 npm test -- scripts/unit-worktree.test.ts`. When it shows the file well under the 5 s budget, remove the row at `scripts/lib/test-cost-allow.tsv:11`.

**Files:** `scripts/unit-worktree.ts`, `scripts/lib/git-answers/unit-worktree.json`, `scripts/lib/test-cost-allow.tsv`.

**Proof:**
- `TEST_BUDGETS=1 npm test -- scripts/unit-worktree.test.ts`
- `npm run record-git -- --all --check`

### deps-and-move-decl

Kind: `tooling`. Tier: review. Cloud: yes. After: none.

- 2026-12-11 (`lint-mover-procedure-fixes.md` C3): `directImporterIndex` in `scripts/lib/deps.ts` (about line 710), which `verify.ts` and `page-readers.ts` use, still misses a `.ts` import of an `.mjs` file by its `.mjs` path when a `.d.mts` sits beside it; `--importers` now resolves it.
- 2026-12-11 (`lint-mover-procedure-fixes.md` C3): `npm run move-decl -- --method` into an existing TO with no relative imports writes TO's new import with a `.ts` ending where FROM uses `.js`; take the ending from FROM when TO has none.

**State at the refill:**
- Item 44: `directImporterIndex` (`scripts/lib/deps.ts:718-733`) resolves with `ts.resolveModuleName` (line 724), which keeps a `.d.mts`. `resolveImport` (lines 677-682), which `importersOf` uses, maps the specifier to the `.mjs`.
- Item 45: `specifierEnding` (`scripts/move-decl.ts:165-174`) returns `.ts` for a file with no relative imports (`0 > 0` is false), and line 714 uses it for a TO that exists.

**The change.**
1. `directImporterIndex`: resolve with `resolveImport(imp.spec, abs, options)` at line 724. Test it in `scripts/lib/deps.test.ts`: a `.ts` file importing `x.mjs` with `x.d.mts` beside it indexes `x.mjs`.
2. `specifierEnding`: return `undefined` when the file has no relative specifier. At line 714, an existing TO takes `specifierEnding(…) ?? fromEnding`. Test it in `scripts/move-decl.test.ts`: `--method` into an existing TO with no relative imports, from a FROM that uses `.js`, writes `.js`.

**Files:** `scripts/lib/deps.ts`, `scripts/lib/deps.test.ts`, `scripts/move-decl.ts`, `scripts/move-decl.test.ts`.

**Proof:**
- `npm test -- scripts/lib/deps.test.ts scripts/move-decl.test.ts`
- `npm run verify -- --since main`

### doc-link-and-git-tools

Kind: `tooling`. Tier: review. Cloud: yes. After: none.

- 2026-12-11 (`registry-leaf-entries.md`): `retarget-id` and `scripts/lib/link-rewrite.ts` scan page text without `blankEditorData`, so a `movedFrom` route such as `from: /a.html#x` could match a `.html#` reference they rewrite; skip the editor keys there as the lints do.
- 2026-12-11 (`cli-spec-doc-tools.md`): `checkRev` in `scripts/lib/grammar-git.ts` (line 20) throws on a bad revision, so `npm run changed-sections -- BADREV` and `wording-only --since BADREV` end in a stack trace with exit 1, not one refusal line; have the scripts refuse it through `cli.refuse`.

**State at the refill:**
- Item 32: `rewriteRepo` (`scripts/lib/link-rewrite.ts:78-94`) passes each whole file to `applyMaps` (lines 59-76). `scripts/retarget-id.ts` passes whole page text to `findReferences` (line 121) and `retargetText` (line 140), both in `scripts/lib/retarget-id.ts` (lines 47 and 69). `blankEditorData` (`src/lint/page-front-matter.ts:31`; its `EDITOR_KEYS`, line 25, are `checkpoint` and `movedFrom`) blanks those keys while keeping every offset. `lint-anchors` (line 235) and the other lints read pages through it.
- Item 40: `checkRev` (`scripts/lib/grammar-git.ts:13-16`) throws an `Error`. `scripts/changed-sections.ts:39` and `scripts/wording-only.ts:30` call it, and each has its `cli` (line 13).

**The change.**
1. For a Markdown file, have `applyMaps` and the two `retarget-id` functions find their matches in `blankEditorData(text)` and apply each edit to the original text. The offsets agree, so nothing inside `checkpoint:` or `movedFrom:` changes. Test it in `scripts/lib/link-rewrite.test.ts` and `scripts/lib/retarget-id.test.ts`: a page whose `movedFrom` holds `from: /a.html#x` keeps it, while a body link to `a.html#x` is rewritten.
2. Replace `checkRev` with `revRefusal(rev, run): string | null`, which returns `not a revision: <rev>`. In both scripts: `const why = revRefusal(rev); if (why) cli.refuse(why);`. Test it on a recorded scene of a bad revision (a new `scripts/lib/git-scenes/grammar-git.ts`, `npm run record-git -- grammar-git`) in a new `scripts/lib/grammar-git.test.ts`.

**Files:** `scripts/lib/link-rewrite.ts`, `scripts/lib/link-rewrite.test.ts`, `scripts/lib/retarget-id.ts`, `scripts/lib/retarget-id.test.ts`, `scripts/lib/grammar-git.ts`, `scripts/lib/grammar-git.test.ts`, `scripts/lib/git-scenes/grammar-git.ts`, `scripts/lib/git-answers/grammar-git.json`, `scripts/changed-sections.ts`, `scripts/wording-only.ts`.

**Proof:**
- `npm test -- scripts/lib/link-rewrite.test.ts scripts/lib/retarget-id.test.ts scripts/lib/grammar-git.test.ts`
- `npm run -s changed-sections -- BADREV; echo "exit $?"` prints one refusal line and no stack trace
- `npm run -s wording-only -- --since BADREV; echo "exit $?"` prints one refusal line and no stack trace

### find-cli-flags

Kind: `other` (the files are under `src/`). Tier: review. Cloud: yes. After: none.

- 2026-12-11 (`cli-spec-bundled.md`): `defineCli` refuses an empty string value for every string flag, so `node scripts/find.mjs … --replace ''` (replace each matched word with nothing), which the old hand parser took, is now refused; decide whether `--replace` should accept an empty template (a flag-level `empty: true`) or the refusal stands beside `--delete`.
- 2026-12-11 (`cli-spec-bundled.md`): `find`'s `--over F --under G` pairing reads `given`, which holds flags only, so `--over a PATH --under b` is now one pair where the old parser made two queries; harmless in practice, but `given` could record positionals' places if order across them ever matters.

**State at the refill:**
- Item 24: `defineCli` refuses an empty string for every string flag with `needs a value` (`src/define-cli.mjs:234`), and `--replace` (`src/find/cli-args.ts:111-115`) has no way out.
- Item 25: `src/find/pass.ts:263-264` makes the queries from `given` in command-line order, and `given` holds flags only (`src/define-cli.mjs:177`). A positional between `--over a` and `--under b` does not split the pair, which is harmless today.

**The change.**
1. Item 24. Pick: `--replace` accepts an empty template. Reason: `--replace ''` drops each matched word for any query, which `--delete N` cannot do without a `--seq` term number, and the old parser took it. Add a flag-level `empty: true` to `defineCli`: the check at line 234 lets such a flag take `''`. Set it on `--replace`.
   - First check that an empty `to` in the edit pass (`src/find/edits.ts`) removes one separator as `--delete` does, rather than leaving two side by side. If it does not, keep the refusal for `--replace` and add `use --delete N to remove a term` to its message instead.
   - Test it in `src/define-cli.test.ts` and `src/find/edit-pass.test.ts`.
2. Item 25: no behaviour change. Add a comment at `src/find/pass.ts:263`: since `given` holds flags only, a positional between `--over` and `--under` does not split their pair.

**Files:** `src/define-cli.mjs`, `src/define-cli.test.ts`, `src/find/cli-args.ts`, `src/find/pass.ts`, `src/find/edit-pass.test.ts`, maybe `src/find/edits.ts`.

**Proof:**
- `npm test -- src/define-cli.test.ts src/find/edit-pass.test.ts`
- a dry run of `node scripts/find.mjs --word <query> --replace ''` lists its replacements as `<word> → ∅`, or refuses with the `--delete` hint

### lexicon-review-tool

Kind: `tooling`. Tier: review. Cloud: yes. After: none.

- 2026-12-11 (`cli-spec-language-tools.md` L2): `lexicon-review`'s `config()` throws *Set LM_STUDIO_MODEL* (exit 1) even for `status` and `report`, which call no model; read the model setting only in the commands that call one.
- 2026-12-12 (`fail-loudly-data-site`): `compoundSubjects` in `scripts/lib/lexicon-review-subjects.ts` gives 84 compound members (closed-inventory roots such as `ha`, `ye`, `al`) an empty member sense (marked `// fallback:`), since they have no published row; whether to take their English from the overlay rows is open.
- 2026-12-12 (`fail-loudly-data-site`): `readTriage` in `scripts/lib/lexicon-review-report.ts` reads `triage.csv` with no header check, so a missing `human_decision` or `notes` column carries over as empty; check the header against its column list.

**State at the refill:**
- Item 48: `config` (`scripts/lexicon-review.ts:174-180`) throws when no model is set. `status` (line 225), `cmdReport` (365) and `cmdTriage` (374) call it only for `tagOf(args, cfg)` (line 191), the tag their results are cached under. So they call no model, but they need a tag to pick results by.
- Item 70: `compoundSubjects` (`scripts/lib/lexicon-review-subjects.ts:140-160`) gives an empty member sense at lines 155-158. The 84 empty members are 30 distinct roots. 12 of them have a row in `data/closed-words.csv` (its `english` column, such as `al` → `*additionally*`). None is in `data/lexicon-overlays.csv`, whose `sense_form` holds overlay forms, not these roots. 18 are in neither: `ha`, `he`, `ho`, `oel`, `oem`, `ual`, `uam`, `uel`, `uem`, `uol`, `uom`, `wa`, `wu`, `ya`, `ye`, `yu`, `za`, `ze`.
- Item 72: `readTriage` (`scripts/lib/lexicon-review-report.ts:162-165`) calls `parseCsv` with no header check, against `TRIAGE_HEADERS` (line 101). `parseCsv`'s `requireCols` cannot serve, since it also requires a cell in each row, and `human_decision` and `notes` are often empty.

**The change.**
1. Item 48. Pick: with no model set, `status`, `report` and `triage` take the tag from the stored records, since they read cached results only and the cache is keyed by tag. Each record in a `ReviewStore` (`scripts/lib/lexicon-review-store.ts:20`) holds its `tag`. One tag across the stores is used. None, or several, refuse through `cli.refuse`, naming the tags and `--model`. `ping`, `run`, `calibrate` and `pairs` keep the model requirement, refused through `cli.refuse` rather than a throw.
2. Item 70. Pick: a member with no published row takes its English from `data/closed-words.csv` (`english`, with its `*` markup stripped). Reason: that table holds the closed inventory's English, and the overlay rows hold none of these roots. The 18 in neither keep an empty sense, with the `// fallback:` comment naming why.
   - This changes the compound subjects' prompts, so `cacheKeyFor` (`lexicon-review-store.ts:11`) gives new keys, and cached compound results on the machine that ran them are re-asked on the next `run`. Say so in the handoff.
3. Item 72: `readTriage` compares the parsed header with `TRIAGE_HEADERS` and throws naming each missing column.
4. Test all three in `scripts/lib/lexicon-review.test.ts`.

**Files:** `scripts/lexicon-review.ts`, `scripts/lib/lexicon-review-subjects.ts`, `scripts/lib/lexicon-review-report.ts`, `scripts/lib/lexicon-review-store.ts`, `scripts/lib/lexicon-review.test.ts`.

**Proof:**
- `npm test -- scripts/lib/lexicon-review.test.ts`
- `env -u LM_STUDIO_MODEL -u LEXICON_REVIEW_MODEL npm run -s lexicon-review -- status` prints the table, or one refusal line naming the stored tags, and no stack trace

### checkpoint-pack-csv

Kind: `tooling`. Tier: review. Cloud: yes. After: none.

- 2026-12-11 (`fail-loudly-helpers`): `scripts/checkpoint-pack.mjs` has its own `parseCsv` (line 39) for `data/lexicon-published.csv`, apart from the strict one in `src/csv.ts`, so a short row there still loads with empty cells. Have it read through `src/csv.ts` (run it with `tsx`, or move it to `.ts`).

**State at the refill:**
- `scripts/checkpoint-pack.mjs` reads `data/lexicon-published.csv` with its own `parseCsv` (lines 39-56, used at line 61). That parser fills a short row's cells with `""`. The script already imports a `.ts` file under plain node (`../src/tmp-paths.ts`, line 16), and `src/csv.ts` imports nothing, so plain node can load it too.

**The change.**
1. Delete the local `parseCsv` and import `parseCsv` from `../src/csv.ts`. Line 61 becomes `parseCsv(text, "data/lexicon-published.csv").rows`. The strict parser's own tests (`src/csv.test.ts`) show the short-row throw.
2. Run the pack once before and once after on the same unit, and compare `tmp/scratch/checkpoint-pack/free-roots.tsv`: it must be byte-identical.

**Files:** `scripts/checkpoint-pack.mjs`.

**Proof:**
- `node scripts/checkpoint-pack.mjs --unit I6 --band Intermediate in-clause-hooks.md`, before and after, with `cmp` on the two `free-roots.tsv`
- `npm test -- src/csv.test.ts`

### devcontainer-packages

Kind: `other` (`.devcontainer/`). Tier: review. Cloud: yes. After: none.

- 2026-12-09 (`browser-checks.md` P1): `pdftoppm` (poppler-utils) is not installed in the dev container, so the Read tool cannot show the pages of a cheat-sheet PDF from `lint:cheat-sheet-print -- --calibrate` and a worker judges page fill from `--report` heights only; add `poppler-utils` to the `apt-get install` step of `.devcontainer/post-create.sh`.

**State at the refill:**
- `.devcontainer/post-create.sh:41` runs `sudo apt-get install -y python3-venv earlyoom`, and `pdftoppm` is not on this container's PATH.

**The change.**
1. Add `poppler-utils` to that line.
2. The running container gets it only from a rebuild, or from `sudo apt-get install -y poppler-utils` by hand. That is the user's step, outside the story.

**Files:** `.devcontainer/post-create.sh`.

**Proof:**
- `bash -n .devcontainer/post-create.sh`
- `grep -n 'poppler-utils' .devcontainer/post-create.sh`

### bash-hook-missing-script

Kind: `tooling`. Tier: review. Cloud: yes. After: none. Shares `scripts/hooks/procedure-at-edit.mjs` with *verify-build-and-snapshot*: put both in one story.

- 2026-12-13 (retro of `lean-tests-recorded-git.md`): `npm run -s <name>` for a script `package.json` lacks prints nothing and exits 1, since `-s` hides npm's *Missing script* line; the build session ran `npm run -s lint-meta-docs 2>&1 | tail -5` (the script is `lint:meta-docs`) and saw an empty result. Have a Bash hook name the missing script and the nearest one `package.json` has (an advisory, as `scripts/hooks/` does for other commands).

**State at the refill:**
- No hook names a missing npm script. `scripts/hooks/procedure-at-edit.mjs` is the PreToolUse hook that already reads `npm run NAME` from a Bash call (its header, line 8), and it is registered for Bash, so no `.claude/` change is needed.

**The change.**
1. In `procedure-at-edit.mjs`, when a Bash call's `npm run [-s] NAME` names no script in the checkout's `package.json`, add an advisory to every such call, not once per session: `npm run NAME: package.json has no such script; nearest: <name>`. Find the nearest name by edit distance after treating `-` and `:` as the same, so `lint-meta-docs` finds `lint:meta-docs`.
2. Test it in `scripts/hooks/procedure-at-edit.test.ts`, in process through `decide`.

**Files:** `scripts/hooks/procedure-at-edit.mjs`, `scripts/hooks/procedure-at-edit.test.ts`.

**Proof:**
- `npm test -- scripts/hooks/procedure-at-edit.test.ts`

## Urgent

- *verify-build-and-snapshot*: item 7 lets `verify` print `PASS` when the build stopped before its test job, so a check passes when it should fail. Item 104's failed job prints no error line, which hides a failure's cause.

## Dropped

- 2026-12-11 (`lint-mover-procedure-fixes.md` C3): the item that `move-decl` writes a method moved out as a function without `export` did not reproduce (new and existing TO, async methods, calls in arrows, aliases, an unexported class); a regression test now pins the export. Note the exact move if it recurs.
  Already settled: the item did not reproduce, and a regression test pins the export (`scripts/move-decl.test.ts:269`). There is nothing to change unless it recurs.
- 2026-12-11 (`cli-spec-lint`, session build): a claim made with `npm run run-story -- <id> --session` inside a longer command (`cd … && … | tail`) gets no `RUN_STORY_SESSION` from the guard hook (`scripts/hooks/deny-run-queue.mjs` sets it only for a lone command), so `sessionId` (`scripts/lib/run-story-session.ts`) falls back to the newest transcript in the project folder, which with several sessions open may be another session's: the claim named `c104682a-…`, written that minute, not the claiming session `2c8139bf-…`, and the hook then refused that session's `--footprint` and `--land`. Make `--session` refuse to guess when the env var is unset and more than one transcript is recent (pointing to a lone command), or have the hook set it for a call inside a longer command.
  Fixed by 1855de2a7 (2026-12-11): `sessionId` (`scripts/lib/run-story-session.ts:77-89`) reads only `RUN_STORY_SESSION` and never guesses a transcript. The hook denies a claim that is not the whole command (`LONE_CLAIM_REASON`, `scripts/hooks/deny-run-queue.mjs:335`).
- 2026-12-11 (`test-cost-tool-tests` C2): `npm run grammar-rows -- --prose`, as `scripts/grammar-rows.test.ts` runs it, writes its log under the checkout's `tmp/logs`, against *No live state* (`docs/meta/testing.md#test-cost`): give the script an override for the log path that the test sets.
  Fixed: `scripts/grammar-rows.test.ts` no longer runs `--prose`. Its one spawn runs `--render` (line 19), which writes no log (d4323c123).
- 2026-12-12 (`fail-loudly-runner-reports` P1): `tempCheckout` in `scripts/lib/temp-checkout.ts:13` makes an empty `.git` folder, so a test that reaches git through it fails now that git failures throw; run `git init` there.
  Covered by the done `lean-tests-recorded-git` (2026-12-13): a test replays recorded git, and `lint:test-git` fails a test file that starts git unmarked. A `git init` in `tempCheckout` would start git in its 40-odd importers. The file's header (`scripts/lib/temp-checkout.ts:1-3`) says a test that needs git runs `git init` itself.
- 2026-12-12 (retro of `simplify-speech-spans-turn-words.md`): `scripts/lib/verify-snapshot.test.ts` ran 2.8 s on that story's full verify, well within the 5 s test cost budget; the test cost check asks to remove its row from `scripts/lib/test-cost-allow.tsv` (line 6).
  Fixed: `scripts/lib/test-cost-allow.tsv` holds no `verify-snapshot.test.ts` row.
- 2026-12-12 (`lean-tests-cli-lint`): `scripts/lint-forward-links.ts` and `scripts/lint-prose-style.ts` run their whole lint at module top level and export no function, so their tests spawn the lint once per case (6 and 2 spawns, each file with a comment saying why). Move each body into an exported function called after the `defineCli` parse, and run all but one wiring test in process.
  Fixed by bcc3b27c6 and f982a5234 (2026-12-12): both lints export their bodies' functions, which are tested in process, with one spawn each.

## Ideas

### eslint-over-code.md

- 2026-12-11 (`backlog-store-types.md` P5): eslint ignores `scripts/**` (a *File ignored* warning), so no file under `scripts/` is linted by it.

### scoped-check-machine-load.md

- 2026-12-12 (`lean-tests-mock-clock`, session build): `verify --changed` takes the shared heavy lock and no slot (`scripts/verify.ts`, the `holdHeavyLock(REPO_ROOT, { shared: true })` call), so two stories' scoped checks and a third's full build ran at once on 2026-12-12; a scoped check peaks at 2 to 3.5 GB and a full build at 12 GB. Put the scoped check's test step under a slot, or count scoped checks against the slots.

### test-process-counts.md

- 2026-12-12 (user, moving the tests' processes to mocks): nothing stops a test file's process count from growing back. The count came from a `--require` preload that logs each `node:child_process` call with the test file and line it came from; put it under `scripts/lib/` as `npm run test-processes -- FILE…`, and record each file's count so a full `npm test` warns on a rise, as `scripts/lib/test-cost.ts` does for time.
