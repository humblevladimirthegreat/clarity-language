# Scoped verify explains stale read-by and grammar-rows blocks

**Status:** READY, 2026-12-07, planned by the run queue.
**Epic:** `optimization.md`, the story `changed-scope-stale-block-keys.md` (all of it)
**Related:** [conducting.md § Running with subagents](../../meta/procedures/conducting.md#running-with-subagents), [optimizations.md § The ledger script](../../meta/procedures/optimizations.md#ledger-script), [optimization-ledger.md](../../meta/optimization-ledger.md)

## Plan

At the end of the phase, and if the user says to stop partway, the conductor [consolidates the plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

The story's body is the spec, and its two user decisions (2026-12-07) are settled: a scoped verify counts these keys as expected, with the blocks refreshed after the merge, and OPT-006's worker sentence is retired in this story. The code as it stands (checked by the planner):

- `scripts/lib/changed-scope.ts` (222 lines): the `page readers` job is `LINT_JOBS` line 55. `regeneratedBlockKeys` (lines 165-177) unions `regeneratedSheetKeys` (lines 179-193, cheat-sheet blocks) and `regeneratedRowBlockKeys` (lines 201-221); nothing explains a `page readers` key today. `ROWS_STALE_KEY` is line 196, `ROWS_FRAME_KEY` line 197 (the header `Grammar row blocks (N)`, the `--render --write` footer, and `grammar-rows --check` / `--rulings` summaries). `regeneratedRowBlockKeys` explains a `grammar-rows blocks are stale` key when the change touches `src/grammar/` or `ROWS_INPUTS` and not the key's page, then the frame keys once every block key (`/ \| docs\/grammar\/\S+\.md: /`) is explained.
- How verify keys a job (`scripts/lib/verify.ts`): `jobKeys` (line 52) maps each line of a failed job through `issueLines`: an unindented line that starts with no path is a *header*, keyed `label | shortHeader(digitsToN(line))`, cut at the first `.`, `:` or `;` before a space or the end (`shortHeader`, line 151); an indented line is a *detail*, keyed `label | <its header> | <text>`. So:
  - `scripts/page-readers.ts` prints its problems to stderr (lines 477-486): the header `Read-by blocks (12):`, at most `MAX_PRINTED` (40, line 73) indented lines, each page's as `  docs/grammar/<band>/X.md: read-by block stale` (line 470; `missing` and `misplaced` are its other problems), then `  … 12 more; full list in tmp/logs/page-readers.log` when there are more, and the footer `Fix: run \`npm run page-readers -- --write\` …` (line 486). Keys: `page readers | Read-by blocks (N) | docs/grammar/intermediate/x.md: read-by block stale`, `page readers | Read-by blocks (N) | … 12 more; full list in tmp/logs/page-readers.log` (digits kept), `page readers | Read-by blocks (N)` and `page readers | Fix`. The whole-site block (line 417, `docs/meta/grammar-docs.md: whole-site read-by block stale`) is not a grammar page and stays out of this story.
  - `scripts/grammar-rows.ts` `--prose` prints `grammar-rows --prose: N judged page(s); …` (line 235) and one `grammar-rows --prose X.md (judged): N sentence(s) …` per judged page (line 244), keyed `grammar rows | grammar-rows --prose` and `grammar rows | grammar-rows --prose X.md (judged)`. A real prose finding is printed under its own header by `printList` (line 254), so it keeps a key of its own.
- `scripts/verify.ts` lines 351-355 drop the explained keys, mark a job whose every key is explained as passing, and count `staleBlocks` as the explained keys that name a `.md` page; the header comment's lines 48-49 name only cheat-sheet blocks.
- Tests: `scripts/lib/changed-scope.test.ts`, `describe("regeneratedBlockKeys", …)` lines 148-182 and `describe("regeneratedBlockKeys: grammar-rows blocks", …)` lines 184-205.
- The OPT-006 text is the last four sentences of `.claude/agents/worker.md` line 47, from *In a unit worktree, `verify --changed` can fail* to *dig no further.* OPT-006 is `docs/meta/optimization-ledger.md` line 173, its **Status:** `kept` on line 182. `npm run -s optimization-ledger -- --set` takes only an opportunity key: `setOpportunityStatus` (`scripts/optimization-ledger.ts` lines 414-430) looks the key up among the opportunities and throws `no opportunity OPT-006` (see [Open decisions](#open-decisions)).
- `docs/meta/procedures/conducting.md` line 228 (step 5, *Quiet verification*) says which stale blocks a scoped check counts as expected: cheat-sheet blocks only.

### Phases

One phase, which the conductor carries out in its own checkout with no workers: the code is two short functions and two test blocks in files whose lines are above, the notes are one sentence on each of three files, and a worker's cold start would cost more than the slices. C1 and D1 share no file and need nothing of each other.

- **P1, the stale-block keys.** Units: C1 (*conductor*), D1 (*conductor*), which the conductor carries out itself, with no worker. Checks: as under [Checks](#checks). Commits: as under [Commits](#commits).

### Units

**C1 Explain stale read-by blocks and the judged prose lines** (*conductor*).
Agent *conductor*, `model: opus`, effort `high`. No procedure; the design is the story's **The change** and **Definition of Done**, and `optimization.md#charter`. It reads `scripts/lib/changed-scope.ts` lines 151-221, `scripts/lib/changed-scope.test.ts` lines 140-205 and the slices of `scripts/lib/verify.ts` named under [Plan](#plan), not the whole files.
(1) **The code.** In `scripts/lib/changed-scope.ts`, add `regeneratedReaderKeys(keys, changedPaths)`, unioned into `regeneratedBlockKeys` beside the other two, with a doc comment: a key `page readers | Read-by blocks (N) | docs/grammar/<path>.md: read-by block stale` is explained when some changed path starts with `src/` and the changed paths do not hold that page; once at least one is explained and every key of the job that names a grammar page (`/ \| docs\/grammar\/\S+\.md: /`) is explained, the job's frame keys are too: `page readers | Read-by blocks (N)`, `page readers | Fix`, and the `… N more; full list in …` line (a pattern constant beside `ROWS_FRAME_KEY`). A `missing` or `misplaced` block, a registry or anchor problem, and the whole-site block keep their keys. In `ROWS_FRAME_KEY` (line 197) add the `--prose` summaries: `grammar-rows --prose` alone and `grammar-rows --prose \S+\.md \(judged\)`, so they are explained only with the rest of the frame, once every block key is; update the comment at line 217 to name them. Update the `regeneratedBlockKeys` doc comment (lines 165-172) and `scripts/verify.ts`'s header comment (lines 48-49) to say read-by and grammar-rows blocks count too.
(2) **The tests.** In `scripts/lib/changed-scope.test.ts`, build each case's keys with `jobKeys` from `scripts/lib/verify.ts` on output lines shaped as `scripts/page-readers.ts` and `scripts/grammar-rows.ts` print them (above), so the keys are the ones verify sees. Cases: (a) R6 call 43 of the speech-dependents run: changed paths `src/grammar/dependents/hinges.ts` (any `src/grammar/` file), a failed `page readers` job with two stale pages and the footer, a failed `grammar rows` job with the header, two `grammar-rows blocks are stale` lines, the footer, `grammar-rows --prose: 45 judged page(s); …` and 45 `grammar-rows --prose pN.md (judged): …` lines, plus an unrelated `lint anchors` key: every key but the unrelated one is explained; (b) the same with one of the read-by pages among the changed paths: that page's key and its job's frame are not explained, the other page's key is; (c) a change with no `src/` path (`docs/meta/interpreter.md`): no `page readers` key is explained; (d) a `read-by block missing` key and a prose finding under `printList`'s header stay unexplained, and keep their jobs' frames unexplained. Keep the existing tests as they are.
**May edit:** `scripts/lib/changed-scope.ts`, `scripts/lib/changed-scope.test.ts`, `scripts/verify.ts` (the header comment only)

**D1 Retire OPT-006 and its notes** (*conductor*).
Agent *conductor*, `model: opus`, effort `high`. Procedure `docs/meta/procedures/optimizations.md`, *Entries* (the status table) and *The ledger script*. It reads `.claude/agents/worker.md` line 47, `docs/meta/optimization-ledger.md` lines 173-190 and `docs/meta/procedures/conducting.md` line 228, nothing more.
(1) In `.claude/agents/worker.md` line 47, delete the four OPT-006 sentences (from *In a unit worktree, `verify --changed` can fail* to *dig no further.*), and widen the sentence before them to all three kinds: a stale generated block (a cheat-sheet block, a page's read-by block, or a grammar-rows block) that your edit explains is counted as expected; never run their `--write` yourself, since the conductor refreshes the blocks after the merge.
(2) In `docs/meta/procedures/conducting.md` line 228, extend the sentence *A stale generated cheat-sheet block counts as expected …* by one clause each: a page's read-by block when the change touches `src/` and leaves the page alone, and a grammar-rows block when it touches `src/grammar/` or an inventory input and leaves the page alone, with the job's frame lines (for grammar rows, the judged pages' `--prose` summaries).
(3) Run `npm run -s optimization-ledger -- --set OPT-006 kept` to confirm it refuses an entry key, then set OPT-006's **Status:** (line 182) by hand, that one line only, as [Open decisions](#open-decisions) item 1 records, and run `npm run -s optimization-ledger -- --check`: it passes.
**May edit:** `.claude/agents/worker.md`, `docs/meta/procedures/conducting.md`, `docs/meta/optimization-ledger.md` (OPT-006's **Status:** line only)

### Rule digest

> The change is the story's and no more: `verify --changed` counts as expected a stale read-by block of a grammar page that a `src/` change explains and the change leaves alone, and the judged pages' `grammar-rows --prose` summaries once every grammar-rows block key is explained. Every other key keeps its verdict: a `missing` or `misplaced` read-by block, the whole-site block, a registry or anchor problem, and a real prose finding still fail. A full `verify`, `npm run build` and every script's output are unchanged; only the scoped check's verdict on these keys moves, as the user decided. No other export of `changed-scope.ts` changes shape. Code style matches the file around it by hand (no prettier). No file under `docs/backlog/` is edited.
>
> **Reserved:** `AGENTS.md`, `data/`, `docs/grammar/`, `docs/backlog/`, `scripts/page-readers.ts`, `scripts/grammar-rows.ts`, `scripts/optimization-ledger.ts`, `scripts/lib/verify.ts`, `scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`.

### Checks

- At the phase's start: `npm run verify -- --baseline --reuse`, in the background.
- After C1: `npm test -- scripts/lib/changed-scope.test.ts` passes (the story's Definition of Done).
- After D1: `npm run -s optimization-ledger -- --check` passes (the story's Definition of Done).
- After both: `npm run verify -- --changed`: no new errors (the story's Definition of Done).
- The final check: one full `npm run verify` against the phase's baseline, which runs the build and the tests: PASS, 0 new.

### Commits

Two commits, each with the run's trailer:

1. `verify --changed: count stale read-by blocks and the judged --prose lines a src/ change explains as expected` (C1)
2. `worker.md, conducting.md: retire OPT-006's stale-block sentence; ledger: OPT-006 retired` (D1)

Then the plan's consolidation and landing commit, as for any plan.

## Open decisions

1. **OPT-006's status, and how it is set.** *Review later.* The story says `--set OPT-006 <status>`, but `--set` takes only an opportunity key (`setOpportunityStatus`, `scripts/optimization-ledger.ts` lines 414-430), and the entry statuses are `trial`, `kept`, `deferred`, `reverted <commit> <date>: <reason>`, `regressed` and `superseded by OPT-NNN`. `reverted` would name D1's commit, whose hash the rebase before the merge can change, and `superseded` needs another entry, which this story does not add. **Recommendation:** edit the one **Status:** line by hand to `kept: worker sentence retired 2026-12-07 by story changed-scope-stale-block-keys; verify --changed now counts the stale blocks as expected (scripts/lib/changed-scope.ts)`, which `--check` accepts (`kept` takes free detail, `splitStatus` line 210) and which `--open` no longer lists; extending `--set` to entries is outside the story's files.
