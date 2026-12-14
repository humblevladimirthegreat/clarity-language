---
{
  "epic": "follow-ups.md",
  "after": [
    "lean-tests-trim-tooling"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "areas": [
    "tooling",
    "workflow"
  ],
  "kind": "tooling",
  "audit": "review",
  "effort": "high"
}
---
Fixes the verify, snapshot, unit-worktree, heavy-lock and test-time tooling, led by an urgent item: `verify` says `PASS` when the build stops before its test job, which hides a failure.

Parts, in order: 1. verify-build-and-snapshot; 2. unit-worktree-keys; 3. bash-hook-missing-script; 4. test-spawns-outline; 5. `verify --changed`: the round-trip ratchet's scope; 6. Test times reporter: own-process counts; 7. test-shard-rows; 8. heavy-lock-signals; 9. devcontainer-packages.

## Part 1: verify-build-and-snapshot

**Items:**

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

## Part 2: unit-worktree-keys

**Items:**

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

## Part 3: bash-hook-missing-script

**Items:**

- 2026-12-13 (retro of `lean-tests-recorded-git.md`): `npm run -s <name>` for a script `package.json` lacks prints nothing and exits 1, since `-s` hides npm's *Missing script* line; the build session ran `npm run -s lint-meta-docs 2>&1 | tail -5` (the script is `lint:meta-docs`) and saw an empty result. Have a Bash hook name the missing script and the nearest one `package.json` has (an advisory, as `scripts/hooks/` does for other commands).

**State at the refill:**
- No hook names a missing npm script. `scripts/hooks/procedure-at-edit.mjs` is the PreToolUse hook that already reads `npm run NAME` from a Bash call (its header, line 8), and it is registered for Bash, so no `.claude/` change is needed.

**The change.**
1. In `procedure-at-edit.mjs`, when a Bash call's `npm run [-s] NAME` names no script in the checkout's `package.json`, add an advisory to every such call, not once per session: `npm run NAME: package.json has no such script; nearest: <name>`. Find the nearest name by edit distance after treating `-` and `:` as the same, so `lint-meta-docs` finds `lint:meta-docs`.
2. Test it in `scripts/hooks/procedure-at-edit.test.ts`, in process through `decide`.

**Files:** `scripts/hooks/procedure-at-edit.mjs`, `scripts/hooks/procedure-at-edit.test.ts`.

## Part 4: test-spawns-outline

**Items:**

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

## Part 5: `verify --changed`: the round-trip ratchet's scope

**Items:**

- 2026-12-12 (retro of `fail-loudly-interpret.md`): `npm run verify -- --changed` does not run `src/round-trip/round-trip-ratchet.test.ts` for a change under `src/interpret/` or `src/realize/`. The test imports those folders only through `src/round-trip/round-trip.ts`, and the scope (`scripts/lib/changed-scope.ts`) takes only direct importers. In phase 2, a narrowed `spell` catch broke the round trip of `y@[azozon alazun].`, and only the full verify caught it. Add the ratchet test to the scope of a change to the reader or the realizer, or say in the `--changed` help that it is left to the full verify.

**State at the refill:** holds. `scripts/lib/changed-scope.ts` L135-136 say transitive importers are left to the phase's `npm test`; the one test added for a folder whatever imports it is `BROWSER_ENTRIES_TEST` (L128, added at L179 on any `src/` change). The ratchet test is recorded at 11 s (`scripts/lib/test-times.tsv` L34).

**The change.** Add the test, not a help line: a broken round trip in a phase is caught at the phase's own check rather than after the merge, for about 11 s.
1. `scripts/lib/changed-scope.ts`: beside L128, `export const ROUND_TRIP_RATCHET_TEST = "src/round-trip/round-trip-ratchet.test.ts"`, with a doc comment naming why (it reaches the reader and the realizer only through `round-trip.ts`); beside L179, add it when a changed path that is neither a test nor Markdown starts with `src/interpret/`, `src/realize/` or `src/round-trip/` and the test exists.
2. The header (L8-11): name the ratchet test beside the browser-entries test.
3. `scripts/lib/changed-scope.test.ts` (beside L30-31): a change to `src/realize/x.ts` adds the ratchet test; a change to `src/interpret/x.test.ts` alone does not.

**Files:** `scripts/lib/changed-scope.ts`, `scripts/lib/changed-scope.test.ts`.

## Part 6: Test times reporter: own-process counts

**Items:**

- 2026-12-13 (lean-tests-trim-workflow): in a multi-file `npm test -- FILE… --times` run, the reporter's per-file test count for a `// test-process: own` file varies from run to run (41, 30, 34, 28 for `scripts/backlog.test.ts`, 41 alone), so a count taken that way undercounts.

**State at the refill:** not settled by reading. A named `--times` run gives each `// test-process: own` file its own process, two at a time (`--test-isolation=process --test-concurrency=2`, `scripts/test.mjs` line 213), with one `test-times-reporter` per shard writing `timesLog(index)` (line 207); interleaved events of two files in one reporter are the likely cause of the short counts.

**The change.**

1. Reproduce: `npm test -- scripts/backlog.test.ts scripts/lib/backlog-store-cli.test.ts --times` up to 3 times, comparing `scripts/backlog.test.ts`'s count with a run of it alone.
2. Fix the cause in `scripts/lib/test-times-reporter.mjs`: key each test by its event's `file` (node gives it on every test event) and its nesting within that file, not by the order of events, so two files' events in one stream cannot mix. If the cause is elsewhere, fix it there and name it in the handoff.
3. A test in `scripts/lib/test-times-reporter.test.ts` that feeds two files' interleaved events and gets each file's count.

**Files:** `scripts/lib/test-times-reporter.mjs`, `scripts/lib/test-times-reporter.test.ts`.

## Part 7: test-shard-rows

**Items:**

- 2026-12-12 (`lean-tests-budgets`): on that story's full verify, `npm run test-times` said its refreshed rows would pack the measured run's shards worse than the rows `test-times.tsv` holds (seconds per shard 83 / 96 / 93 / 95 now, 107 / 82 / 82 / 97 with the new rows), so the story kept the old rows. `updateTimes` (`scripts/lib/test-shards.ts`) rounds to whole seconds, lists only files of 2 s or more, and the rest weigh `DEFAULT_SECONDS`; find why the fresh rows balance worse, and have `--write` refuse rows that pack the run it measured worse.

**State at the refill:**
- `--write` (`scripts/test-times.ts:271`) writes whatever changed. It prints the shards' predicted seconds with the old rows and the new (lines 254-262) but compares nothing. `updateTimes` (`scripts/lib/test-shards.ts:224-244`) rounds to whole seconds (line 234) and adds a new file only at `LISTED_SECONDS`; an unlisted file weighs `DEFAULT_SECONDS` (0.1, line 23).
- The packer changed after the item (`lean-tests-shard-load` C4 and C7, 2026-12-14: parser shards apart, a load per file), so the item's numbers come from the old packer.

**The change.**
1. After the story's first full run, run `npm run -s test-times` and note in the handoff whether the new rows still pack the measured run worse than the old.
2. In `scripts/test-times.ts`, have `--write` and `--raise-record` refuse through `cli.refuse` when the new rows' largest predicted shard, load included, is larger on the measured run than the old rows'. The refusal names both packs and writes nothing. Put the comparison in `scripts/lib/test-shards.ts` (`packsWorse(oldSeconds, newSeconds)` over the per-shard seconds `loads` computes) and test it in `scripts/lib/test-shards.test.ts`.
3. If step 1 shows the new rows still pack worse, test the two suspects on the same logs: whole-second rounding (keep one decimal at line 234), and files under 2 s weighing 0.1 (weigh an unlisted measured file at its measured seconds). Keep whichever packs the measured run best.

**Files:** `scripts/test-times.ts`, `scripts/lib/test-shards.ts`, `scripts/lib/test-shards.test.ts`.

## Part 8: heavy-lock-signals

**Items:**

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

## Part 9: devcontainer-packages

**Items:**

- 2026-12-09 (`browser-checks.md` P1): `pdftoppm` (poppler-utils) is not installed in the dev container, so the Read tool cannot show the pages of a cheat-sheet PDF from `lint:cheat-sheet-print -- --calibrate` and a worker judges page fill from `--report` heights only; add `poppler-utils` to the `apt-get install` step of `.devcontainer/post-create.sh`.

**State at the refill:**
- `.devcontainer/post-create.sh:41` runs `sudo apt-get install -y python3-venv earlyoom`, and `pdftoppm` is not on this container's PATH.

**The change.**
1. Add `poppler-utils` to that line.
2. The running container gets it only from a rebuild, or from `sudo apt-get install -y poppler-utils` by hand. That is the user's step, outside the story.

**Files:** `.devcontainer/post-create.sh`.

## Definition of Done

- Part 1: `npm test -- scripts/lib/verify.test.ts scripts/lib/build-output.test.ts scripts/lib/verify-snapshot.test.ts scripts/lib/sweep.test.ts scripts/verify.test.ts scripts/unit-worktree.test.ts scripts/hooks/procedure-at-edit.test.ts`
- Part 1: `npm run record-git -- --all --check`
- Part 1: `npm run verify -- --since main`
- Part 2: `TEST_BUDGETS=1 npm test -- scripts/unit-worktree.test.ts`
- Part 2: `npm run record-git -- --all --check`
- Part 3: `npm test -- scripts/hooks/procedure-at-edit.test.ts`
- Part 4: `npm test -- scripts/outline.test.ts scripts/verify.test.ts`
- Part 4: `grep -rln '"npx", \["--no-install", "tsx"' --include='*.test.ts' scripts src` prints nothing
- Part 5: `npm test -- scripts/lib/changed-scope.test.ts`
- Part 6: `npm test -- scripts/lib/test-times-reporter.test.ts`
- Part 6: `npm test -- scripts/backlog.test.ts scripts/lib/backlog-store-cli.test.ts --times`
- Part 7: `npm test -- scripts/lib/test-shards.test.ts`
- Part 7: `npm run -s test-times` prints both predicted packs; with `--write` it refuses when the new one is worse
- Part 8: `npm test -- scripts/lib/heavy-lock.test.ts src/fs-required.test.ts scripts/lib/machine-load-checkouts.test.ts scripts/lib/usage-latest.test.ts`
- Part 8: the probe of step 1, 40 runs after the fix: every run exits 143
- Part 9: `bash -n .devcontainer/post-create.sh`
- Part 9: `grep -n 'poppler-utils' .devcontainer/post-create.sh`
- `npm run verify -- --changed`
