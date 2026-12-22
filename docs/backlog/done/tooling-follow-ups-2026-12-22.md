---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling",
    "workflow"
  ],
  "kind": "tooling",
  "audit": "review"
}
---
Fixes eleven tooling follow-ups: the guard and diagnosis hooks, the recall check's baseline write, the memory guard's floor rule, the test runner's timeout and doc-reads record, and the build and verify jobs.

Parts, in order: Part 1, Guard and diagnosis hooks; Part 2, The test runner and its doc-reads record; Part 3, The recall check script; Part 4, The memory guard; Part 5, The build and verify jobs.

Story `agent-guards` later rewrites the hooks Part 1 edits, so this story is best built before it.

## Part 1: Guard and diagnosis hooks

**Group:** Kind: `tooling`. Tier: `review` (items 2 and 5 carry a *Needs-user reason*: item 2 sets the model and effort of every `Explore` launch, which is spending, and items 5 and 36 narrow a deny hook, which weakens a check). Cloud: yes (every proof is a unit test on code in git; `diagnose-background.test.ts` reads `/proc` and skips where it cannot). After: none. Open stories on the same files: `agent-guards` (epic `provider-agnostic.md`, todo, no priority, after `agent-runtime`) rewrites every hook in `scripts/hooks/` as a pure policy; it is far down its chain, so this group goes first and `agent-guards` carries the changes over.

**Items:**

- 2026-12-20 (optimization-refill-2026-12-20, tips `tips-from_forms-fragment-tags.md` sketch 2): an `Explore` launch with no `model` or no `effort` passes, though `conducting.md#running-with-subagents` step 3 asks for both on every launch; `scripts/hooks/deny-generic-agent.mjs` denies only generic types. Widen it to deny such an `Explore` call, its reason quoting step 3, with a test from the retro's call-15 input. Needs-user reason: "the deny would apply to every session, the user's included, and it sets the model and effort of read-only launches (spending)".
- 2026-12-20 (optimization-refill-2026-12-20, tips `tips-from_highlight-pages.md` sketch 1): `patternKill` (`scripts/hooks/deny-pattern-kill.mjs:61-62`) denies any `kill` in a command that also runs `pgrep` or `pidof`, even when every kill target is a literal pid listed earlier. Deny it only when a target is not a literal number or `-<pgid>` (a `$(…)`, a backtick, or no targets as after `xargs`), keeping `kill $(pgrep -f x)` and `pgrep x | xargs kill` denied, with the retro's call-103 command on the test's pass list. Needs-user reason: "it narrows a deny hook, which the *Unattended* kinds do not include."
- 2026-12-21 (retro of `forms-fixed-codes.md`): `deny-stdin-read` denied a `grep` that had file arguments: in C9a's `grep -nE "…[\"'](l|m|…)[\"']…" $(cat …/files.txt) | cut -d: -f1,2 > …` beside a heredoc, `blankSingleQuoted` (`scripts/hooks/deny-stdin-read.mjs:36`) takes the `'` inside the double-quoted regex as opening a single-quoted span, so `stdinReader` sees the statement end before `$(cat …)` and calls the `grep` unfed. Skip quotes inside a double-quoted span, with a test from this command
- 2026-12-21 (`runner-follow-ups-2026-12-20`, phase 1, leaves C3 and C4): `describe` in `scripts/hooks/diagnose-background.mjs:116-120` calls a process "blocked reading stdin …, so it never ends" when no process of the tree has that pipe as its fd 1, so esbuild's service process under `tsx`, whose stdin pipe its parent writes on another fd, is flagged as stuck during every `verify --changed` that moves to the background, and the hook tells the agent to stop a run that then passes; count a writer that holds the pipe on any fd (`/proc/<pid>/fd/*`), not fd 1 only.

**State at the refill:**

- Item 2 holds. `scripts/hooks/deny-generic-agent.mjs` denies only the types in `GENERIC` (line 21: `general-purpose`, `claude`) through `genericType` (lines 23-27); the main block (lines 30-45) reads nothing but `tool_input.subagent_type`. Step 3 of `conducting.md#running-with-subagents` (`docs/meta/procedures/conducting.md` line 116) asks for `model` and `effort` on every launch and says *an `Explore` launch passes `effort: low`*. The retro's call-15 input is described in `tips-from_forms-fragment-tags.md` (finding 1, sketch 2): an `Agent` call with `subagent_type: "Explore"` and neither `model` nor `effort`.
- Item 5 holds. `patternKill` (`scripts/hooks/deny-pattern-kill.mjs` lines 54-64) still denies when any `kill` stands beside a `pgrep` or `pidof` that picks by name (lines 61-62), whatever the kill's targets; `killTargets` (line 45) gives a kill's targets. The pass list is the `it("lets a stop by id through, and a mention")` block of `scripts/hooks/deny-pattern-kill.test.ts` (line 43). The retro's call-103 command is described in `tips-from_highlight-pages.md` (finding 1, sketch 1) but not quoted, so the test writes one of that shape: `pgrep -af "vitepress preview"` and then `kill 12345 12346` in one command.
- Item 36 holds, but its cause is not the one it names. `blankSingleQuoted` (`scripts/hooks/deny-stdin-read.mjs` lines 35-56) already skips a `'` inside double quotes (its `inDouble` flag). A probe on 2026-12-21 shows the deny comes from `stdinReader` (lines 173-191), which splits the command into statements at `$(` and at a backtick (line 177), so a filter whose only file operands come from a command substitution is judged with no file: beside a heredoc, `grep -n foo $(cat tmp/x.txt)` and `wc -l $(cat tmp/x.txt)` are both denied (`` `grep` with no file reads stdin ``), quotes or none, while `grep -n foo src/b.ts $(cat tmp/x.txt)` passes.
- Item 39 holds. `describe` (`scripts/hooks/diagnose-background.mjs` lines 110-130) finds a writer of the blocked process's stdin pipe only on fd 1 (line 118: ``link(`/proc/${o.pid}/fd/1`) === stdin``) and otherwise reports it stuck (line 120). `link` (line 49) is the `orGone` wrapper of `readlinkSync`; `readdirSync` is imported (line 17).

**The change.**

1. Item 2: in `scripts/hooks/deny-generic-agent.mjs`, add an exported `exploreMissing(input)` beside `genericType` (line 24): for a `tool_input` whose `subagent_type` is `Explore`, the list of `model` and `effort` that are missing or blank, else an empty list. In the main block (line 30), after the generic check, deny such a call with a reason that names the missing field(s) and quotes step 3's sentence (*an `Explore` launch passes `effort: low`*, with the model the question needs), logging a fire as the generic deny does (line 34). Other named types (`worker`, `researcher`, `Plan`) are left alone: step 3's rule is for every launch, but the item and its sketch widen the hook only for `Explore`, and `researcher` sets its effort in its file.
2. Item 2's test: in `scripts/hooks/deny-generic-agent.test.ts` (`describe` at line 14), a case that `exploreMissing` names both fields for the call-15 shape (`{ subagent_type: "Explore", prompt: "…" }`), one field when only one is given, and none for `Explore` with both or for `worker` with neither; and a run of the hook on the call-15 input that prints a deny.
3. Item 5: in `patternKill` (line 54), replace the condition at line 62 with one that denies only when a `kill` beside the lister has a target that is not a literal pid (`/^\d+$/`) or a process group (`/^-\d+$/`): a `$(…)` or backtick target, or no target at all (as after `xargs`). `kill -1` stays denied at line 60. Read `killTargets` (line 45) for how a target list is cut from the flags, and how a `$(pgrep …)` target reaches it after `segments`.
4. Item 5's test: in `scripts/hooks/deny-pattern-kill.test.ts`, add the call-103 shape (`pgrep -af "vitepress preview"; kill 12345 12346`, and with `kill -- -12345`) to the pass list (line 43), and keep `kill $(pgrep -f x)` and `pgrep x | xargs kill` in the deny list (line 19).
5. Item 36: in `stdinReader` (`scripts/hooks/deny-stdin-read.mjs` line 173), count a command substitution standing as a word of a statement as one operand of that statement: before the split at line 177, replace each balanced `$(…)` and `` `…` `` that sits in an argument position of the outer statement with a placeholder word (for example `__SUBST__`), and check the substitution's own text as a statement of its own, as it is checked now. One way is chosen over the item's *skip quotes inside a double-quoted span* because `blankSingleQuoted` already does that and the probe shows the deny without any quote. A filter fed only by `$(…)` then has a file operand, while `x=$(cat)` beside a heredoc (the test at line 47 of `deny-stdin-read.test.ts`) is still denied, since `cat` inside the substitution has none.
6. Item 36's test: in `scripts/hooks/deny-stdin-read.test.ts`, add to the pass case (line 59) a heredoc beside `grep -nE "code[\"'](l|m)[\"']" $(cat tmp/x.txt) | cut -d: -f1,2 > tmp/out.txt` (the item's command, its paths shortened) and `wc -l $(cat tmp/x.txt)`, and keep every case of the deny test (line 38).
7. Item 39: in `describe` (`scripts/hooks/diagnose-background.mjs` line 118), find the writer among the tree's other processes by every fd they hold: list `/proc/<pid>/fd/` with `readdirSync` under an `orGone` wrapper as `link` is (line 49), and take a process any of whose fd links equals `stdin`. Keep the message at line 119 for a writer found.
8. Item 39's test: in `scripts/hooks/diagnose-background.test.ts` (`describe` at line 53, under its `skip`), spawn a child whose stdin is a pipe its parent holds open on fd 3 (`stdio: ["pipe", "ignore", "ignore", "pipe"]` with the parent's end kept), and assert `describe` reports it as reading another process's output, not stuck.

**Files:** `scripts/hooks/deny-generic-agent.mjs`, `scripts/hooks/deny-generic-agent.test.ts`, `scripts/hooks/deny-pattern-kill.mjs`, `scripts/hooks/deny-pattern-kill.test.ts`, `scripts/hooks/deny-stdin-read.mjs`, `scripts/hooks/deny-stdin-read.test.ts`, `scripts/hooks/diagnose-background.mjs`, `scripts/hooks/diagnose-background.test.ts`.

## Part 2: The test runner and its doc-reads record

**Group:** Kind: `tooling`. Tier: `review` (item 11 has a *Needs-user reason*: it changes `npm test`'s default for every caller). Cloud: yes. After: none. Open stories on the same files: `forms-job-role-letters-rows` records its own tests with `test-doc-reads -- --write`, which writes `scripts/lib/test-doc-reads.json` too (its merge keeps both sides' entries).

**Items:**

- 2026-12-20 (optimization-refill-2026-12-20, tips `tips-from_runner-idle-and-pause.md` open question 1): a named-file `npm test` run has no per-test timeout by default (`--test-timeout` in `scripts/test.mjs:81` is opt-in; `TEST_RUN_TIMEOUT_MS` caps only the whole run), so a hung runner test costs up to 15 min. Give named-file runs a default `--test-timeout` (say 60 s), `0` turning it off, beside OPT-120's warning. Needs-user reason: "changes the default of `npm test` for every caller."
- 2026-12-20 (retro of `tooling-follow-ups-2026-12-20.md`): 62 of 702 test files have no current doc-reads record (`npm run -s test-doc-reads` lists them, 26 under `scripts/lib`, 14 under `src/realize`), so each always runs in a full `npm test` and `verify --since main` reports them on every run; the phase owner left them as pre-existing. Record them with `npm run test-doc-reads -- --write FILE…`.
- 2026-12-21 (`decisions-fork-point-and-merge`, phase 1): `scripts/test-doc-reads.ts:72` keeps its own copy of the not-recorded rule that `unrecordedChanged` in `scripts/verify.ts` now has; one shared module would keep the list and the `--since` check from drifting apart.

**State at the refill:**

- Item 11 holds. `--test-timeout` (`scripts/test.mjs` line 81) is passed to node only when given; `flags` (line 120) is built from the given options and goes into each shard's arguments (line 284). `named` is line 121. The help text for `TEST_RUN_TIMEOUT_MS` is line 56. The scoped check's `test` job is itself a named run (`npm test --silent -- …`, `scripts/lib/changed-scope.ts` line 109), so the default reaches `verify --changed` too. The slowest single test of the main checkout's last full run (2026-12-19) took 13.5 s (`src/forms/drill.test.ts`), so 60 s leaves room.
- Item 17 holds in part: `npm run -s test-doc-reads` now gives 713 of 716 recorded; the three not recorded are `scripts/backlog-data.test.ts`, `scripts/grammar-rows.test.ts` and `scripts/lib/backlog-decision-check.test.ts`.
- Item 32 holds. `scripts/test-doc-reads.ts` line 72 tests `!map[t]?.tracked || map[t]?.hash !== hashOf(t)`, and `unrecordedChanged` (`scripts/verify.ts` lines 393-395) tests the same by its own copy. Both import from `scripts/lib/doc-reads.ts`, which holds `DocReads` (line 18) and `sourceHash` (line 21).

**The change.**

1. Item 11: in `scripts/test.mjs`, after `flags` (line 120), when `named.length` and no `test-timeout` was given, add `--test-timeout=60000` to the shard arguments only (line 284), not to `flags`, since `flags` also decides the cache mode (line 170) and the record (line 168). `--test-timeout=0` still turns it off, as node reads it. Say so in the flag's help (line 81) and in the usage text near line 56: *a run of named files fails a test past 60 s unless given --test-timeout*.
2. Item 11: in `scripts/hooks/procedure-at-edit.mjs`, the `npm-test-file` warning (lines 75-76, OPT-120's) tells a caller to add `--test-timeout=20000`; keep that advice, and add that a named run now stops a test at 60 s by default.
3. Item 32: in `scripts/lib/doc-reads.ts`, add `export function recorded(map: DocReads, test: string, hash: string): boolean` (an entry that covers the whole checkout, `tracked`, with this source hash), beside `sourceHash` (line 21). Use it in `scripts/test-doc-reads.ts` line 72 and in `unrecordedChanged` (`scripts/verify.ts` line 394). Add a case to `scripts/lib/doc-reads.test.ts`: no entry, an entry without `tracked`, one of another hash, and a current one.
4. Item 17, last, once every test the story touches is in: `npm run test-doc-reads -- --write` on each file `npm run -s test-doc-reads` still lists (the three above, plus any added since), and on the tests the story changed.

**Files:** `scripts/test.mjs`, `scripts/hooks/procedure-at-edit.mjs`, `scripts/lib/doc-reads.ts`, `scripts/lib/doc-reads.test.ts`, `scripts/test-doc-reads.ts`, `scripts/verify.ts`, `scripts/lib/test-doc-reads.json`.

## Part 3: The recall check script

**Group:** Kind: `other` (a script flag, a hook's warning and a procedure section). Tier: `review` (a *Needs-user reason*: the user deferred `--check`, and the change alters what an existing flag does). Cloud: yes (the proof exits at once and scores nothing). After: none. Open stories on the same files: `recall-check-back-on` (epic `recall-check-in-runs.md`, todo) removes the pause notes from `docs/meta/procedures/english-helper.md`, and `recall-baseline` runs `--check --write-baseline` (step 4); both run once the check is back on, when this gate ends with the deferral (step 1).

**Items:**

- 2026-12-20 (optimization-refill-2026-12-20, tips `tips-from_plus-minus-bound-on-w.md` sketch 1): `english-helper-recall --write-baseline` still writes while `--check` is deferred (`scripts/english-helper-recall.ts:141-146`), so an unchecked write can record drift the change did not cause. Make it exit at once while the check is deferred, with `--write-baseline --unchecked` to write anyway after a measured helper change, and name the flag in the `english-helper-recall` warning (`scripts/hooks/procedure-at-edit.mjs:153`) and in *Changing the helper* of `english-helper.md`. Needs-user reason: "the user deferred `--check` (it is "the user's word" in the script), so whether a baseline write still needs a gate while it is deferred is their call; it also changes what an existing flag does."

**State at the refill:** holds, at new lines. In `scripts/english-helper-recall.ts` the `--check` deferral is lines 144-149 (it exits 1 before the lock); `--write-baseline` (flag at line 134) is not gated, so it takes the lock (line 150) and writes. The exits table is line 137. The warning in `scripts/hooks/procedure-at-edit.mjs` is the `english-helper-recall` entry (lines 154-160). `docs/meta/procedures/english-helper.md` *Changing the helper* is lines 20-28 (its first bullet, line 26, names `npm run english-helper-recall`); *The loop*'s step 4 (line 129) ends *Then `--write-baseline`*, and *Regression net*'s **Baseline** bullet is line 107.

**The change.**

1. In `scripts/english-helper-recall.ts`, name the deferral once, `const CHECK_DEFERRED = true` with the comment at lines 144-145, so turning the check back on (`recall-check-in-runs.md`) lifts both gates in one place. Add a boolean flag `unchecked` (help: *with --write-baseline while --check is deferred: write anyway, after a measured helper change*). After the `--check` block (line 149), when `CHECK_DEFERRED && writeBaseline && !flags.unchecked`, print `english-helper-recall --write-baseline: refused while --check is deferred (an unchecked write can record drift the change did not cause); pass --unchecked to write after a measured helper change` and exit 1, before the lock. Add the case to the exits table (line 137).
2. In `scripts/hooks/procedure-at-edit.mjs`, the `english-helper-recall` warning (line 158): name `--write-baseline --unchecked` as the way to write a baseline while the check is deferred.
3. In `docs/meta/procedures/english-helper.md`, *Changing the helper*'s recall bullet (line 26), *The loop*'s step 4 (line 129) and the **Baseline** bullet (line 107): while the check is deferred, the write is `--write-baseline --unchecked`.
4. In `scripts/hooks/procedure-at-edit.test.ts`, if it asserts the warning's text, update it.

**Files:** `scripts/english-helper-recall.ts`, `scripts/hooks/procedure-at-edit.mjs`, `scripts/hooks/procedure-at-edit.test.ts`, `docs/meta/procedures/english-helper.md`.

## Part 4: The memory guard

**Group:** Kind: `tooling`. Tier: `review` (a *Needs-user reason*: it changes when the user-applied guard stops a job). Cloud: yes (a unit test on a process list). After: none. Open stories on the same files: none.

**Items:**

- 2026-12-20 (optimization-refill-2026-12-20, tips `tips-from_realizer-follow-ups-2026-12-17.md` sketch 3): the memory guard's floor rule (`verdict`, `scripts/lib/mem-guard.mjs:147-154`) can stop a job whose processes are all waiting on a `flock` that has not yet run its command, as it stopped two verifies in `realizer-follow-ups-2026-12-17`. Skip such a job in the floor rule, leaving the process and memory limits as they are, with a test in `scripts/lib/mem-guard.test.ts` from the stopped verify's process list. Needs-user reason: "changes when the user-applied memory guard stops a job (OPT-083, judged `harm` below)".

**State at the refill:** holds. `verdict` (`scripts/lib/mem-guard.mjs` lines 147-155) takes `{ procs, heldMb, availableMb, mark, peers }`; its floor rule is lines 150-154, with no notion of a job waiting on a lock. Its caller is the guard loop (`check`, line 381: `verdict({ procs: job.members.size, heldMb, availableMb, mark, peers }, limits)`); `scan` (lines 96-129) keeps `job.members` (pid to start time) with each member's `ppid`, and `commonCommands` (line 198) shows how a member's `cmdline` is read (`proc.read(pid, "cmdline")`). The floor tests are in `scripts/lib/mem-guard.test.ts` (`describe("the memory guard's verdict")`, line 121, cases at lines 128-138). The stopped verify's process list is in `tips-from_realizer-follow-ups-2026-12-17.md` finding 3: five processes holding 1.1 GB, among them `flock -s …/heavy.lock`.

**The change.**

1. In `scripts/lib/mem-guard.mjs`, add an exported `waitingOnLock(job, proc)`: true when some member's `cmdline` starts with `flock` and no member has that pid as its parent (the `flock` has not yet started its command). Read the member's parent from its `stat` as `scan` does.
2. Give `verdict` (line 147) a `waiting = false` input, and return null from the floor rule (line 150) when it is true; the process and memory limits (lines 148-149) stay before it, unchanged.
3. In the loop (line 381), pass `waiting: waitingOnLock(job, realProc)`, computed only when `availableMb < limits.floorMb`, as the peers are (line 380).
4. In `scripts/lib/mem-guard.test.ts`, under line 121: a job of five processes holding 1.1 GB on a machine under its floor is stopped with `waiting: false` and left alone with `waiting: true`, and still stopped by the memory limit when `waiting`; and `waitingOnLock` on a fake `proc` with the stopped verify's tree (`npm`, `node … verify`, `flock -s …/heavy.lock` with no child) is true, and false once the `flock` has a child.

**Files:** `scripts/lib/mem-guard.mjs`, `scripts/lib/mem-guard.test.ts`.

## Part 5: The build and verify jobs

**Group:** Kind: `tooling`. Tier: `review` (the kind's tier). Cloud: yes. After: none. Open stories on the same files: `effect-foundation` (epic `effect-v4.md`, todo, after `typescript-6`) names `scripts/lib/build-jobs.ts`, which this group does not edit; none edits `scripts/build.mjs` or `scripts/unit-worktree.ts`.

**Items:**

- 2026-12-22 (retro of `forms-job-closed-sets.md`): the `grammar exceptions` build job (`scripts/lib/build-jobs.ts:139`) runs only in the full `verify`: `verify --changed` does not run it and `POST_MERGE_GENERATORS` (`scripts/unit-worktree.ts`) has no `grammar-exceptions -- --write`, so a row edit that changes `docs/meta/grammar-exceptions.md` shows stale first in the phase's full verify (P2 of `forms-job-closed-sets`). Add it to the scoped check or to the generators.
- 2026-12-22 (`worker-lookup-chain-nudge`, phase 1): the full `verify` reported FAIL with 0 new errors and every job passed, `did not run: lint json format, realizer tables, agent rules`: `scripts/build.mjs` (`run`, about line 118) times a job with `Date.now()`, which a wall-clock step back made print `✓ agent rules (-0.4s)`, and the `STATUS` pattern of `scripts/lib/verify.ts:30` accepts no minus sign, so verify counted the three jobs as not run. Time jobs with `performance.now()` there (and for `build ok in`, line 128).

**State at the refill:**

- Item 47 holds. The `grammar exceptions` job is `scripts/lib/build-jobs.ts` line 139 (`--check`). The scoped check's jobs are `LINT_JOBS` in `scripts/lib/changed-scope.ts` (lines 53-81), with no `grammar exceptions`; `POST_MERGE_GENERATORS` (`scripts/unit-worktree.ts` lines 309-322) has no `grammar-exceptions`. `npm run grammar-exceptions -- --write` (package.json line 46; `--write` at `scripts/grammar-exceptions.ts` line 35) rewrites the page; its `--check` took 6.7 s on 2026-12-21. The generators' test is `scripts/unit-worktree.test.ts` lines 110-123, replayed on recorded git from `scripts/lib/git-scenes/unit-worktree.ts`; `conducting.md` line 328 names the list only by its constant.
- Item 48 holds. `scripts/build.mjs` times with `Date.now()` at lines 103 and 118 (`run`), 128 (`finish`, `build ok in`) and 155 (`t0`). `STATUS` (`scripts/lib/verify.ts` line 30) accepts `\d+(?:\.\d+)?s` only.

**The change.**

1. Item 47, by the generators, not the scoped check: the page is generated output like the grammar-rows blocks, which a leaf never writes, so a scoped job would fail a leaf on a page it may not fix, while a generator keeps it current at the merge, where the other generated blocks are refreshed and before the phase's full verify. In `POST_MERGE_GENERATORS` (`scripts/unit-worktree.ts` line 309), add `{ script: "grammar-exceptions", args: ["--write"] }` after `grammar-rows` (line 312).
2. Update `scripts/unit-worktree.test.ts` (lines 110-123): the step list and `first.scripts` gain `grammar-exceptions` after `grammar-rows`, with result `nothing`; add its recorded call to the `generate` scene in `scripts/lib/git-scenes/unit-worktree.ts` if the replay needs one.
3. Item 48: in `scripts/build.mjs`, use `performance.now()` at lines 103, 118, 128 and 155 (a global in Node, no import), so a step of the wall clock cannot give a negative time. Leave `STATUS` (`scripts/lib/verify.ts` line 30) as it is: a negative time is a bug, and a monotonic clock gives none.

**Files:** `scripts/unit-worktree.ts`, `scripts/unit-worktree.test.ts`, `scripts/lib/git-scenes/unit-worktree.ts`, `scripts/build.mjs`.

## Definition of Done

- Part 1: `npm test -- scripts/hooks/deny-generic-agent.test.ts scripts/hooks/deny-pattern-kill.test.ts scripts/hooks/deny-stdin-read.test.ts scripts/hooks/diagnose-background.test.ts`
- Part 1: `npm run test-doc-reads -- --write scripts/hooks/deny-generic-agent.test.ts scripts/hooks/deny-pattern-kill.test.ts scripts/hooks/deny-stdin-read.test.ts scripts/hooks/diagnose-background.test.ts`
- Part 2: `npm test -- scripts/lib/doc-reads.test.ts scripts/verify.test.ts scripts/lib/test-shards.test.ts`
- Part 2: `npm run -s test-doc-reads` (prints `N of N test files recorded`)
- Part 3: `timeout 30 npm run -s english-helper-recall -- --write-baseline; test $? -eq 1` (exits 1 at once with the gate; without it the run would score for minutes, so `timeout` stops it with 124 long before it writes)
- Part 3: `npm test -- scripts/hooks/procedure-at-edit.test.ts`
- Part 4: `npm test -- scripts/lib/mem-guard.test.ts`
- Part 4: `npm run test-doc-reads -- --write scripts/lib/mem-guard.test.ts`
- Part 5: `npm test -- scripts/unit-worktree.test.ts scripts/lib/verify.test.ts`
- Part 5: `test "$(grep -c 'Date.now' scripts/build.mjs)" = 0`
- `npm run verify -- --changed`
