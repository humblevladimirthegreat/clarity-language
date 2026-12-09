# Cache the checked row `rejectionRow` returns

**Status:** READY, 2026-12-08; planned by the run queue.
**Epic:** `optimization.md`, the story `rejection-row-memo.md` (all of it): `rejectionRow` in `src/parse/enforce-rows.ts` keeps each row that passed its checks in a module-level map keyed by shape and id, so the parser stops checking the same row's slots on every word of every parse; a failing row is not cached and throws on every call. Kind `lookup`, output unchanged (`optimization.md#charter`). Nothing is handed back.
**Related:** `src/parse/enforce-rows.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/slot-match.ts`.
**Depends on:** none.

## Implementation plan

One phase of two units: M1 adds the cache to one function of one file, and T1 adds one test to the existing test file; the test holds on the tree before M1 and after it. At the end of the phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Checked on this worktree's fork of `main` (`6c740d0d2`), 2026-12-08. `src/parse/enforce-rows.ts` is 806 lines. `type RejectionRow` is line 63, `ROWS` line 66 (built once from `expandFiles(GRAMMAR_FILES)`), `rejectionRow` lines 81-88 (not exported). Its callers: line 156 (`enforceWordRow`, shape `"word"`), 267 and 729 (`"partner"`), 456 (`"placement"`), 672 (`ROWS.get(id)?.shape ?? "placement"`, so the shape varies by id and the key must hold it) and 801 (`"predicate"`). `readWordRow` (lines 159-164) checks a row given by value and stays uncached. `checkSlot` is `src/parse/slot-match.ts` lines 95-106 and stays as it is. `src/parse/enforce-rows.test.ts` is 835 lines; its describe *which way a word row's slots read* (lines 76-111) has the helpers `word` (line 77) and `rejection` (lines 78-85), which returns a `ConstructionError`'s rejection id or `not a ConstructionError: …`, and calls `enforceWordRow("hookPrefixSlot", …)` at lines 90-91. `hookBeforeJoin` is a placement row (line 139), so `enforceWordRow("hookBeforeJoin", …)` fails `rejectionRow`'s shape check with `grammar row hookBeforeJoin: no word row with a rejection`.

The shared `node_modules` still has no `vue-tsc` (the retro of `markup-next-index.md`), so a full `npm run verify` crashes the build before its tests, at the baseline and at the end alike, and prints PASS in seconds; [the checks](#checks) say what to do in its place.

### Phases

- **P1 One check per row.** Units: M1, T1. M1 edits only `src/parse/enforce-rows.ts` and T1 only `src/parse/enforce-rows.test.ts`, so they share no file; T1's test goes through the exported `enforceWordRow` and holds with or without the cache, so neither needs the other's output. Before launching them, the conductor runs `npm run verify -- --baseline --reuse` in its own checkout (the pre-change tree), in the foreground. After the merge, the conductor runs [the checks](#checks) in order. This is the last phase.

### Units

**M1 Cache the row `rejectionRow` checked.**
Agent `worker`, `model: opus`, effort `medium`. No procedure. Design: `optimization.md#charter` (output never changes), `optimization.md#kinds`, `rejection-row-memo.md` (the story's body: the change, its steps 1-3 and its Definition of Done). The new test is T1's, not yours.
(1) Before any edit, in your unit worktree, each command in its own Bash call in the foreground: `npm run engine-diff -- --save --reuse`; `npx --no-install tsx scripts/lint-ageben-docs.ts --no-cache > tmp/scratch/rejection-lint-before.txt 2>&1`. Check with `wc -c` that the file is not empty; never read it whole. Then, not as a check, run `time (npx --no-install tsx scripts/lint-ageben-docs.ts --no-cache > /dev/null 2>&1)` once and note the time.
(2) Read `src/parse/enforce-rows.ts` lines 60-90 with the Read tool, then make the change as the story's steps 1-3 say: beside `ROWS`, a module-level `const CHECKED = new Map<string, RejectionRow>();` with a one-line comment (the rows that passed `rejectionRow`'s checks, by `` `${shape} ${id}` ``; `ROWS` never changes during a run). `rejectionRow` returns the cached row when the key is there; otherwise it runs today's lookup and checks unchanged, in the same order, and stores the row only after every `checkSlot` has passed, then returns it. A row that fails throws as today and is never stored. Leave `readWordRow` and `checkSlot` as they are, and touch nothing else in the file. Read `git diff src/parse/enforce-rows.ts` once: one file, under 15 lines changed.
(3) Each command in its own Bash call in the foreground: the lint command of item (1) to `tmp/scratch/rejection-lint-after.txt`, then `cmp tmp/scratch/rejection-lint-before.txt tmp/scratch/rejection-lint-after.txt`: it prints nothing. A difference is a stop: report the first differing line (`cmp` gives its byte offset; show that one line with `sed -n`) and revert your edit. Time the lint once as in item (1), not as a check. Then `npm test -- src/parse/enforce-rows.test.ts` (it passes), `npm run verify -- --changed`, `npm run engine-diff -- --diff` (no difference), `npm run round-trip -- --check` (no change to the ratchet) and `npm run grammar-check` (no new failure: `src/parse/` is a parser-stage path). Report; the conductor commits.
**May edit:** `src/parse/enforce-rows.ts`.

**T1 Test that a bad row still throws on a second call.**
Agent `worker`, `model: sonnet`, effort `medium`. No procedure. Design: `rejection-row-memo.md` (the story's body, its step 4). You write the test only; M1 adds the cache in `enforce-rows.ts` beside you, and your test must pass on either version.
(1) Read `src/parse/enforce-rows.test.ts` lines 1-20 and 76-111 with the Read tool, then add one `it` at the end of the describe *which way a word row's slots read* (before its closing `});`), reusing its `word` and `rejection` helpers: (a) `enforceWordRow("noSuchRow", …)` called twice throws both times with `/grammar row noSuchRow: no word row with a rejection/` (`assert.throws`, once per call); (b) `enforceWordRow("hookBeforeJoin", …)`, a placement row asked for as a word row, called twice throws both times with `/grammar row hookBeforeJoin: no word row with a rejection/`; (c) a good row called twice gives the same verdict both times: `enforceWordRow("hookPrefixSlot", …)` on the `v` word of lines 89-91 raises `"hookPrefixSlot"` twice, and on the `g` word raises nothing twice. Name it for what it checks, for example *a row's verdict is the same on a second call: a bad id or shape still throws*. Import nothing new unless you need it, and add no top-level hook.
(2) Run `npm test -- src/parse/enforce-rows.test.ts`: it passes on the unchanged code. Then, to show the test can fail, change the id in (a)'s regex to one the error does not name, run the test again and see it fail with one short message, then undo that change and run it once more: it passes. Last, `npm run verify -- --changed` in the foreground. Report; the conductor commits.
**May edit:** `src/parse/enforce-rows.test.ts`.

### Rule digest

> Story `rejection-row-memo` (epic `optimization.md`): `rejectionRow` (`src/parse/enforce-rows.ts`) keeps each row that passed its checks in a module-level map keyed by `` `${shape} ${id}` `` and returns it on later calls; a row that fails is not cached and throws on every call; `readWordRow` stays uncached; a new test in `src/parse/enforce-rows.test.ts` checks that a bad id or shape still throws on a second call.
>
> - Output never changes: the lint output is byte-identical (`cmp` prints nothing), `npm run engine-diff -- --diff` shows no difference, `npm run round-trip -- --check` shows no change, and `npm run grammar-check` shows no new failure. A difference is a stop, not something to fix elsewhere.
> - Engine item: `npm run engine-diff -- --save --reuse` before the edit (not `--save`: the worktree already holds the record saved on its fork commit), and `npm run engine-diff -- --diff` after it, in the foreground after `verify -- --changed`, never in the background with a wait loop.
> - The cache is keyed by shape and id, since one caller (line 672) asks for the shape the row has. It stores only a row whose every check passed. No other function in `enforce-rows.ts` or `slot-match.ts` changes.
> - Test hooks (`beforeEach` / `afterEach`) only inside a `describe`, never at a test file's top level. A failing assertion prints one short message, never a whole row list.
> - The scratch files (`tmp/scratch/rejection-*.txt`) are not committed. Never read them whole; use `wc -c`, `cmp` and `sed -n` on one line.
> - Only the conductor commits; a worker never does. `scripts/lib/test-doc-reads.json` is the conductor's: never run `test-doc-reads --write`.
> - Touch only the files on your **May edit** line. Never edit `AGENTS.md`, anything under `.claude/`, `data/` or `docs/grammar/`. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Read a slice with the Read tool before you Edit it: an Edit on an unread file fails. Match the surrounding code's formatting by hand; no prettier. Edits by Edit or Write calls, never a heredoc, `sed -i` or `-e`. Never use `git stash`. Run a `.ts` script with `npx --no-install tsx`, never plain `node`. The repo compiles with `noUncheckedIndexedAccess`: a `Map.get` is `T | undefined`.
> - Read slices, not whole files. Run each long command (`npm run verify`, `engine-diff`, `round-trip`, `grammar-check`, the lint) in its own Bash call, in the foreground.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `docs/backlog/`, `docs/plans/`, `package.json`, `scripts/lib/test-doc-reads.json`, and every file not on your **May edit** line.
>
> *Report* (about 80 words): done: one line | files: count, with lines changed | check: M1: the `cmp` result, the lint timings before and after, the test file's result, the `verify --changed` line, the `engine-diff --diff` line, the `round-trip --check` line, the `grammar-check` line; T1: the test's three runs (pass, the deliberate failure's message, pass), the `verify --changed` line | anything that needs the user | **left:** | **read:** | inefficient:

### Checks

The story's Definition of Done (`rejection-row-memo.md`), run as below, each command in its own Bash call in the foreground.

- **Before the launch** (the conductor, pre-change tree): `npm run verify -- --baseline --reuse`.
- **M1:** `engine-diff --save --reuse` and the lint output before the edit, the edit, the lint output after and its `cmp` (nothing printed), the test file, its scoped `npm run verify -- --changed`, `npm run engine-diff -- --diff` (no difference), `npm run round-trip -- --check` (no change) and `npm run grammar-check`, per its three items.
- **T1:** the new test passing on the unchanged code, failing once on a broken regex and passing again, and its scoped `npm run verify -- --changed`.
- **After the merge** (the conductor):
  1. `git diff --stat` against the commit before the units': `src/parse/enforce-rows.ts` and `src/parse/enforce-rows.test.ts` only.
  2. One full `npm run verify` against the phase's baseline. It runs the build and `npm test` (the story's last proof command), and so runs T1's test on M1's cache for the first time: a failure there is a stop to report, not a test to loosen. It is the final check; don't run `npm test` or `npm run build` before or after it, except as below.
  3. A full verify that prints PASS in under a minute ran no build: the shared `node_modules` lacks `vue-tsc`, and the build crashed before its tests, as it did at the baseline. Do not look for the cause and add no follow-up for it. Run `npm test` once in the foreground in its place, and before you count a failing test file against the phase, run that file on the fork commit (`src/interpret/view-spell.test.ts` line 113 failed there in the last run and is already in follow-ups).
- No style tail, recall check, test record or checkpoint work: nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes, and the changed test reads the docs it read before.

### Commits

1. M1's commit, made by the conductor: `rejection-row-memo M1: cache the row rejectionRow checked [skip-cd]`.
2. T1's commit: `rejection-row-memo T1: test that a bad row still throws on a second call [skip-cd]`.
3. The landing commit: the plan's consolidation and removal, and the epic's Status clause.

Expected: 3.
