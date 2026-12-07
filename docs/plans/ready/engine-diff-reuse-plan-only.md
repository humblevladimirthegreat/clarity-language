# engine-diff `--reuse` across plan-only commits

**Status:** READY, 2026-12-07, planned by the run queue.

**Epic:** `optimization.md`, the story `engine-diff-reuse-plan-only.md` (all of it). The story's body is the design: its change, the user's two decisions of 2026-12-07 (an allow-list of plan-only paths, `docs/plans/`, `docs/backlog/`, `tmp/`, which fails closed; a looser reuse rule is acceptable with it), and its Definition of Done.

**Related:** `scripts/lib/engine-diff-record.ts`, `scripts/engine-diff.ts`, `scripts/engine-diff.test.ts`, `scripts/unit-worktree.ts` (`engineDiffWarning`, read only), `.claude/agents/conductor.md` (line 40).

**Depends on:** nothing. `harness-diff-wait.md` runs after this story and edits the same files and the same `conductor.md` sentence.

## Implementation plan

One phase, one worker unit and one conductor edit. At the end of the phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends. Design authority *none*: tooling only. `--diff` and `--save` print and record what they do now; only `--save --reuse` changes, and only by keeping a record it used to re-record.

What the planner found on 2026-12-07, for the unit's notes:

- **`scripts/lib/engine-diff-record.ts`** (233 lines, pure): `SavedRecords` line 19 (`head?`, `clean?`); `TreeState` line 22, `{ head: string; clean: boolean }`; `reusable(saved, tree, kinds)` lines 125-133, doc comment 125-128, false unless `saved.head === tree.head`, both clean and every kind held; `RecordOrigin.since` lines 135-147 and `recordProvenance` lines 152-170 (`--diff`'s provenance line; unchanged here).
- **`scripts/engine-diff.ts`** (369 lines): header sentence on reuse lines 26-28; `treeState()` lines 262-267 (`git rev-parse HEAD`, `git status --porcelain --untracked-files=no`); `recordOrigin()` lines 276-286, whose local `git` helper (line 282), `merge-base --is-ancestor` (line 283) and `rev-list --count` over paths (lines 284-285) are the precedent for the new git calls; the reuse branch in `main()` lines 322-327 prints `engine-diff: record reused (${tree.head})` and returns; `writeSaved` lines 298-301.
- **`scripts/engine-diff.test.ts`** (157 lines): the reuse case is `it("reuses a record only when it ran clean on HEAD, …")` lines 94-105, pure calls of `reusable` on literal records; `toSaved` cases lines 107-116.
- **Why the record must name HEAD after a cross-commit reuse:** the conductor runs the start-of-phase save before `unit-worktree add`; `add` warns when the record "ran on another tree than HEAD" (`engineDiffWarning`, `scripts/unit-worktree.ts` lines 454-468), and a worker's `--diff` refuses a record whose `head` is not the fork commit (`recordProvenance`, inside a unit worktree). A record reused across plan-only commits that kept its old `head` would be refused by every worker. See Open decision 1.

### Phases

- **P1 Reuse across plan-only commits.** Units: W. W owns the three script files; the one `.claude/` sentence is the conductor's ([conductor edits](#conductor-edits)), applied after W's merge. No unit needs another's output. After the merge the conductor runs the [probe](#checks), then the full verify, the final check.

### Units

**W Keep the record across plan-only commits.**
Agent `worker`, `model: opus`, effort `medium`. No procedure; read `docs/meta/code-layout.md` (*Test hooks*) and the story `engine-diff-reuse-plan-only.md` (its body: the change, the evidence, the Definition of Done).
(1) In `scripts/lib/engine-diff-record.ts`: export `PLAN_ONLY_PATHS = ["docs/plans/", "docs/backlog/", "tmp/"] as const`, with a comment saying these are the paths the engines never read and the list is an allow-list, so a new folder re-records (fails closed). Add to `TreeState` (line 22) an optional `sinceRecord?: { from: string; commits: number; paths: string[] } | null`: the record head it was gathered against, the commits from it to HEAD, and the paths `git diff --name-only --no-renames <from> HEAD` lists; `null` when `from` is not an ancestor of HEAD. Export `planOnly(paths)`: true when every path starts with one of `PLAN_ONLY_PATHS` (an empty list is true). Change `reusable()` (lines 125-133) so it also keeps the record when `saved.head !== tree.head` but `tree.sinceRecord` is non-null, its `from` equals `saved.head`, and `planOnly(tree.sinceRecord.paths)`; the clean and kinds conditions hold in both cases, and a record with no `head` is never reused. It stays pure. Rewrite its doc comment to say both cases. (2) In `scripts/engine-diff.ts`: gather `sinceRecord` only when `--reuse` is given, the saved record has a `head` other than HEAD, and both trees are clean (no git calls otherwise), with a helper beside `treeState()` in the style of `recordOrigin`'s `git` calls: `merge-base --is-ancestor`, `rev-list --count <from>..HEAD`, `diff --name-only --no-renames <from> HEAD` (`--no-renames`, so a file moved out of `src/` lists its old path too). When the reuse is across commits, rewrite the saved file with the same kinds and `head` set to HEAD, `clean: true` (so `unit-worktree add` and a worker's `--diff` see a record from the fork commit, Open decision 1), and print `engine-diff: record reused (<record head>, <n> plan-only commit(s) since)`, `commit` singular for 1; the same-HEAD reuse keeps printing `engine-diff: record reused (<sha>)`. Update the header sentence (lines 26-28) to say both reuse cases, the path list's name, and that a cross-commit reuse renames the record's `head` to HEAD. `--diff` and `--save` output stay as they are. (3) In `scripts/engine-diff.test.ts`, keep the case at lines 94-105 passing and add cases with a `sinceRecord`: a commit under `docs/plans/` reuses; a list with a path under `src/grammar/` re-records; a list mixing `docs/backlog/` and `data/` re-records; a dirty tree (`clean: false`) with a plan-only `sinceRecord` re-records; `sinceRecord: null` (the record head not an ancestor of HEAD) re-records; a `sinceRecord` whose `from` is not the record's head re-records; `planOnly` refuses a file in a sibling folder whose name only starts with plans (docs/plansx). Run `npm test -- scripts/engine-diff.test.ts`, then `npm run verify -- --changed`. Report, as exact old and new text, any change your wording needs in the `conductor.md` sentence of [conductor edits](#conductor-edits); else report "conductor.md sentence as planned".
**May edit:** `scripts/lib/engine-diff-record.ts`, `scripts/engine-diff.ts`, `scripts/engine-diff.test.ts`.

### Conductor edits
<a id="conductor-edits"></a>

After W's merge, in `.claude/agents/conductor.md` line 40, replace

> it prints `engine-diff: record reused (<sha>)` and exits at once when the record ran clean on `HEAD` and the tree is still clean.

with

> it exits at once, printing `engine-diff: record reused (<sha>)`, when the record ran clean on `HEAD` and the tree is still clean, or `engine-diff: record reused (<sha>, <n> plan-only commits since)` when the tree is clean and every commit since the record's clean run touches only `docs/plans/`, `docs/backlog/` or `tmp/`; the record then names `HEAD`, so `unit-worktree add` copies a record from the fork commit.

Use W's reported wording when it differs. Leave the rest of the bullet as it is.

### Rule digest (pasted into every brief)

> - Read `AGENTS.md` first; it routes. This is tooling (design authority *none*): `--diff` and `--save` print and record what they do now; only `--save --reuse` keeps a record it used to re-record. No grammar page, data file, engine or parser rule changes.
> - The path list is the user's: an allow-list, `docs/plans/`, `docs/backlog/`, `tmp/` (story `engine-diff-reuse-plan-only.md`, decision 1). Never widen it, never turn it into a deny-list.
> - `reusable()` stays pure: git is called only in `scripts/engine-diff.ts`, and only on the `--reuse` path.
> - Read slices: `npm run -s outline -- <file>` first, then the ranges you need. A new export gets a doc comment whose first sentence says what it does. Tests are pure calls on literal records; no test writes the real `tmp/state/engine-diff.json` or makes a git repo.
> - Scripted edits go in a file under `tmp/scratch/`, never inline (`node -e`, heredoc to an interpreter). No prettier.
> - Wave units: every Bash command starts `cd <wt> && `, every Read / Edit / Write path starts `<wt>/`.
> - Verify with `npm test -- scripts/engine-diff.test.ts` and `npm run verify -- --changed` at the end of the item; read only new error lines from `tmp/logs/verify-last.log`. Never run a full `verify`, `npm run build`, a bare `npm test`, or `npm run engine-diff` itself (the conductor's probe runs it after the merge).
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met. Never loosen a test or add an exemption to get the tree green.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched. Stop by about 40 tool calls in any case.
> - Do not commit. Report in these fields, about 150 words: **done**, **files touched** (count), **findings**, **verify** line, **conductor.md** (as planned, or exact old and new text), **edited beyond the brief**, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `docs/backlog/`, `data/`, `docs/grammar/`, `src/`, `package.json`.

### Checks

- At the phase's start, `npm run verify -- --baseline`, before `npm run unit-worktree -- add W`. No start-of-phase `engine-diff` save and no per-phase engine diff: W changes the script, not the engines.
- W: `npm test -- scripts/engine-diff.test.ts` (the story's Definition of Done) and its scoped `npm run verify -- --changed`, before its commit in its worktree.
- After the merge and the [conductor edit](#conductor-edits), the conductor runs the story's probe in the run checkout, in the foreground (Bash timeout 600000 ms for each `engine-diff` call), so the probe commit never reaches the run branch:
  1. `git worktree add -b engine-diff-probe tmp/scratch/engine-diff-probe`, then `ln -s "$(readlink -f node_modules)" tmp/scratch/engine-diff-probe/node_modules`.
  2. In `tmp/scratch/engine-diff-probe`, on its clean tree: `npm run engine-diff -- --save`.
  3. There, `mkdir -p docs/plans && echo probe > docs/plans/engine-diff-probe.md && git add docs/plans/engine-diff-probe.md && git commit -m probe`.
  4. There, `npm run engine-diff -- --save --reuse` prints `engine-diff: record reused (<sha>, 1 plan-only commit since)` and exits at once; `grep -o '"head":"[0-9a-f]*"' tmp/state/engine-diff.json` shows the probe's new HEAD (`git rev-parse HEAD`).
  5. Back in the run checkout: `git worktree remove --force tmp/scratch/engine-diff-probe` and `git branch -D engine-diff-probe`. Put the reuse line in the phase report.
- Then one full `npm run verify` against the phase's baseline; its test job runs the suite (no separate `npm test`). It is the final check; neither `npm run build` nor `npm test` runs after it.
- No style tail, round-trip or recall check: no unit edits a grammar page, `src/realize/`, `src/interpret/` or the English helper.

### Commits

Three, each ending with the co-author line; only the conductor commits:

1. `engine-diff-reuse-plan-only W: reuse the engine-diff record across plan-only commits` (W's three files).
2. `engine-diff-reuse-plan-only: conductor.md start-of-phase save reuses across plan-only commits` (`.claude/agents/conductor.md` alone).
3. `engine-diff-reuse-plan-only phase 1: consolidate` (this plan).

## Open decisions

1. **A cross-commit reuse renames the record's `head` to HEAD** (autonomous, code shape). The story says the record is kept, not what it names after. Kept as is, its old `head` makes `unit-worktree add` warn and every worker's `--diff` refuse it as a stale copy, which is the case the start-of-phase save exists for. **Recommendation:** rewrite the saved file with `head` set to HEAD and `clean: true`, the kinds untouched, since the engines' inputs at HEAD are those the record ran on; the printed line still names the commit the record ran on.
