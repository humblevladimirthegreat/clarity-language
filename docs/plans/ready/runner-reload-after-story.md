# The runner reloads after a story

**Status:** READY, 2026-12-07, planned by the run queue.
**Epic:** `optimization.md`, the story `runner-reload-after-story.md` (all of it)
**Related:** [queues.md § The settings file](../../meta/procedures/queues.md#the-settings-file), [queues.md § Keeping in step](../../meta/procedures/queues.md#keeping-in-step), [backlog.md § Stories](../../meta/procedures/backlog.md#stories), [code-layout.md § Limits](../../meta/code-layout.md#limits)

## Plan

At the end of the phase, and if the user says to stop partway, the conductor [consolidates the plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

The story's body is the spec. It names no user decision. Here is where the code it names sits now, after `split-run-queue` and `runner-skips-finished-phases`:

- **The loop.** `QueueRun.run()` is in `scripts/run-queue.ts`, lines 311-367. Line 318 reads `{ plans, stop, reload }` from `refreshLimits()`. Lines 319-324 are the `end` check, which returns 0 on plans 0 or a stop. Lines 326-329 are the settings-file reload, `if (reload && !story.stop)`, which logs `run-queue: reload in the settings file; starting again before <id>` and returns `RELOAD_EXIT`. `RELOAD_EXIT = 75` is on line 174. The story runs in the `try` at lines 345-350: `advance`, `this.merged++`, `deps.merged`, `countMerge(this)`. The type `Deps` is on lines 130-163, and its `git(cwd, ...args): Git` is on line 141. `main()` wires the real deps at about line 755. The header comment's *Reload:* paragraph is lines 55-57.
- **The merge.** `merge(tr, story)` is in `scripts/lib/run-queue-phases.ts`, lines 142-183. Line 165 is the `--no-ff` merge, `const merge = tr.gitMain("merge", …)`, and line 166 stops when it is refused. Line 167 runs `fold-run-state`, which commits on main and moves `HEAD`. Then come the worktree and branch removal, `tr.previous = story.id` (line 178), and `setStatus(story, "done", …)` (line 181). The merge commit's SHA is not kept today. The story's frontmatter is `story.spec` (a `Story`), which the runner already reads that way for `kind` (line 147).
- **Import closure.** `importsOf(fileName, text)` is in `scripts/lib/deps.ts`, line 614. It returns `{ spec, names, typeOnly }[]` for each import declaration, and it imports `typescript`. No runner file calls it yet. The runner's imports use both `./lib/x.ts` and `../src/repo-paths.js` specifiers. A `.js` specifier names the `.ts` file beside it.
- **Story keys.** These are in `scripts/lib/backlog.ts`. The type `StoryFront` is lines 27-45: `kind?`, `audit?` and `opportunity?` are lines 39-43, and the `[extra: string]: unknown` catch-all is line 44. The check `storyFront(raw)` is lines 126-152, with one `fail(...)` line per key (lines 139-141 for `kind`, `audit` and `opportunity`). `FRONT_KEYS` is line 155 and `OPTIONAL_KEYS` is line 156. `storyText` (lines 158-170) skips an optional key that is unset. The check reaches `npm test` through `loadBacklog`, then `validate`, then `scripts/backlog-data.test.ts`.
- **`backlog new`.** This is in `scripts/backlog.ts`. `USAGE` is lines 41-47, and the `new` flags are on line 45. The `BacklogArgs` `new` variant is lines 54-64. `parseArgs` is lines 70-147: any `--x` not in the `valued` set (line 74) is stored as `true`, and the `new` case is lines 107-130, with `allow(...)` on line 108. `--reverted` (line 134) is the model for a flag with no value. `newStory` is lines 290-309, and its `extra` on line 304 adds the optional keys only when set.
- **Tests.**
  - The tests for bad values are in `scripts/lib/backlog.test.ts`, lines 146-159: *rejects a bad kind, audit or opportunity*, with a list of `[field, /re/]` pairs that each run through `readStory`.
  - The `parseArgs` tests are in `scripts/backlog.test.ts`, lines 51-77. The CLI test *writes a story's kind, audit label and opportunity* is lines 259-265.
  - In `scripts/run-queue.test.ts` (1469 lines), the fake world spans lines 198-347: `type World`, then `limitsOf` (238), `world()` (248-344) and `addLone` (347). Its helpers `planWith` (35), `settingsOf` (42), `storyOf` (52), `backlogRoot` (57) and `writeEpic` (64) sit near the top. The world's git is a fake that returns `{ ok: true, out: "" }`. A test answers a git call first through `w.gitHook = (cwd, args) => …` (field on line 217; the hook on line 1198 answers a `diff`). Log lines are in `w.lines`, and the exit code is `await new QueueRun(w.deps, { resume: false }).run()`.
  - The models for the new tests are on these lines: 686 and 719 (a settings reload, `RELOAD_EXIT`), 997 (plans 1 lets the plan merge, then exit 0) and 618 (plans counting down).
- **Length.** The four new loop tests would take `scripts/run-queue.test.ts` past the 1500-line ceiling ([code-layout.md § Limits](../../meta/code-layout.md#limits)), which says to split rather than squeeze. So C1 first moves the fake world out of the file with `npm run move-decl`, as its own fenced commit.

Carried over from the `runner-skips-finished-phases` run: the conductor carried out its one unit itself in about 6 minutes, with one rerun. That story's tests were kept short for the same 1500-line reason. Its retro wrote no idea about it.

### Phases

One phase, which the conductor carries out in its own checkout with no workers. The change is one rule across short code slices whose line numbers are above, and the new helper file is used by the loop edits and the tests. A worker's cold start would cost more than reading the slices.

- **P1, the reload.** No worker units: C1 (*conductor*) is the whole phase. Checks: as under [Checks](#checks). Commits: as under [Commits](#commits).

### Units

**C1 Reload after a story** (*conductor*).
Agent *conductor*, `model: opus`, effort `high`. No procedure for the code; the move in item 1 follows [code-layout.md § Splitting a file](../../meta/code-layout.md#splitting-a-file), and the rule is the story's body, `runner-reload-after-story.md`. It reads the slices named under [Plan](#plan), not the whole files.
(1) **Move the fake world** (its own commit, before any other edit). Run `npm run -s move-decl -- scripts/run-queue.test.ts World,limitsOf,world,addLone,planWith,settingsOf,storyOf,backlogRoot,writeEpic scripts/lib/run-queue-world.ts --dry-run`, then run it without `--dry-run`. Add any top-level helper that `world()` calls and the dry run reports as missing. Leave a helper only the tests use where it is. Give the new file a one-line header comment: the fake world for the runner's tests. Run `npm test -- scripts/run-queue.test.ts` and commit. If move-decl refuses, do not move code by hand: skip this item, log the refusal under Open decisions, and accept the size warning.
(2) **The flag.** In `scripts/lib/backlog.ts`, add `reload?: boolean` to `StoryFront`, with a doc comment: `true` has the runner reload after this story merges. Put `"reload"` in `FRONT_KEYS` after `"defer_until"`, and in `OPTIONAL_KEYS`. In `storyFront`, after the `defer_until` check, fail with `` `reload` must be true or false, or left out `` when the value is defined and not a boolean. In `scripts/backlog.ts`, add `[--reload]` to `USAGE` line 45, allow `--reload` in the `new` case, carry it as `reload: boolean` in the `new` variant of `BacklogArgs`, and have `newStory`'s `extra` add `reload: true` only when it is set.
(3) **The runner's code list.** In a new file `scripts/lib/run-queue-reload.ts` (with a header comment), export two functions:
    - `runnerCode(root, entry = "scripts/run-queue.ts"): string[]` follows the closure of relative imports from `entry` through `importsOf` (`scripts/lib/deps.ts`). It follows only specifiers that start with `./` or `../`, and maps a `.js` specifier to the `.ts` file beside it when that file exists. It skips a target that does not exist, visits each file once, and returns paths relative to `root` with `/` separators, sorted.
    - `reloadReason(flag: boolean, changed: string[], code: ReadonlySet<string>): string | null` returns `story flag` when `flag` holds. It returns `the merge changed a, b` for the changed files that are in `code`, sorted: up to five, then `, and N more`. When both hold, it joins the two with `; `. With neither, it returns `null`.
    - The doc comments cite the story. The launcher block at the end of `main()` is out of scope, and so is runner code committed to `main` by hand.
(4) **At launch and at the merge.**
    - In `scripts/run-queue.ts`, add `runnerCode: () => string[]` to `Deps`, wired in `main()` to `runnerCode(root)` for the main checkout's root. `QueueRun` reads it once, in its constructor, into a public `runnerFiles: ReadonlySet<string>`. Add a public field `reloadAfter: { id: string; reason: string } | null = null`.
    - In `merge()` (`scripts/lib/run-queue-phases.ts`), right after line 166 and before `fold-run-state` moves `HEAD`, read the merge commit with `tr.deps.git(root, "rev-parse", "HEAD")`. Then list its files with `tr.deps.git(root, "diff", "--name-only", "<sha>^1", "<sha>")`. When either call fails or the SHA is empty, log `run-queue: <id> merge diff unread (<out>); only the story flag can reload`, and use no files.
    - Set `tr.reloadAfter` from `reloadReason(story.spec.reload === true, files, tr.runnerFiles)` when that is not `null`.
(5) **Where it ends.** In `run()`, keep the `end` check (lines 319-324) first, so plans 0 or a stop after the merge just ends the run with 0. The reload check on lines 326-329 becomes `if ((reload || this.reloadAfter) && !story.stop)`:
    - With `this.reloadAfter` set, it logs `run-queue: reload after <id>: <reason>`. If the settings key is also set, it logs the settings line too.
    - It returns `RELOAD_EXIT`. `noneReady` still runs first when no story is ready, so that run exits as it does now.
    - A stopped next story leaves `reloadAfter` pending until the next boundary, as the settings reload does.
    - Update the comment above the check, and the header comment's *Reload:* paragraph (lines 55-57), in one line: a story's `"reload": true`, or a merge that changes a file in the runner's import closure, ends the child between stories the same way.
(6) **Tests.**
    - New `scripts/lib/run-queue-reload.test.ts`, its tests inside one `describe` ([code-layout.md § Test hooks](../../meta/code-layout.md#test-hooks)). The first test is `runnerCode` on the repo: the list holds `scripts/run-queue.ts`, `scripts/lib/runner-lock.ts`, `scripts/lib/run-queue-reload.ts` and `src/repo-paths.ts`, and no `node:` or package name. The second is `reloadReason`: the flag alone, two files with one outside `code` (only the inside one is named), seven files (five named, `, and 2 more`), both triggers joined, and `null` for neither.
    - `scripts/run-queue.test.ts`, in the `run-queue loop` block. The world's deps gain `runnerCode: () => ["scripts/run-queue.ts", "scripts/lib/runner-lock.ts"]`. Four tests, each with two stories, alpha then beta:
      - alpha written with `"reload": true` (through `storyOf`) gives `RELOAD_EXIT`, alpha `done`, beta still `todo` with no phase run, and the log line `run-queue: reload after alpha: story flag`;
      - a `w.gitHook` answering `rev-parse` with a fake SHA and `diff --name-only` with `scripts/lib/runner-lock.ts\ndocs/meta/procedures/queues.md` gives `RELOAD_EXIT`, with the line `run-queue: reload after alpha: the merge changed scripts/lib/runner-lock.ts`;
      - the same hook with only `docs/meta/procedures/queues.md` goes on to beta, and both merge;
      - alpha with the flag, and `w.afterPhase` setting plans 1 as in the test on line 997, gives exit 0 and no reload line.
    - `scripts/lib/backlog.test.ts`: add `['"reload": "yes"', /`reload` must be true or false/]` to the pairs on lines 146-159, and add a case that `"reload": true` reads and writes back in place.
    - `scripts/backlog.test.ts`: `parseArgs` reads `new … --reload` (lines 51-77), and the CLI `new --reload` writes `"reload": true` (beside lines 259-265).
(7) **The pages.** Keep them in step with the code ([queues.md § Keeping in step](../../meta/procedures/queues.md#keeping-in-step)), one sentence each.
    - `docs/meta/procedures/queues.md`:
      - line 25, the **Reload** bullet: name the two new triggers, a story's `"reload": true` and a merge whose diff touches the runner's import closure, which reload between stories after the merge. Keep the existing out-of-scope sentences: runner code committed to `main` by hand still needs `--reload`, and the launcher is not reloaded.
      - line 64, the settings file's `reload` bullet: say the two triggers end the child at the same point with the same log, with no key written.
      - line 172, *Keeping in step*: name `scripts/lib/run-queue-reload.ts` (the runner's code list and the reload reason).
    - `docs/meta/procedures/backlog.md`:
      - line 34: add a **`reload`** bullet after `defer_until`. It is `true` to have the runner reload on its new code after this story merges; it is left out otherwise.
      - line 212: add `--reload` to the `new` row.
**May edit:** `scripts/run-queue.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-reload.ts`, `scripts/lib/run-queue-reload.test.ts`, `scripts/lib/run-queue-world.ts`, `scripts/run-queue.test.ts`, `scripts/lib/backlog.ts` (`StoryFront`, `storyFront`, `FRONT_KEYS`, `OPTIONAL_KEYS` only), `scripts/lib/backlog.test.ts`, `scripts/backlog.ts`, `scripts/backlog.test.ts`, `docs/meta/procedures/queues.md`, `docs/meta/procedures/backlog.md`

### Rule digest

> The change is the story's rule and no more. Two triggers are read once per story, at its merge: the story's `"reload": true`, and a merge commit whose diff against its first parent names a file in the runner's import closure as listed at launch. Either one makes the next pass of `run()` end the child with `RELOAD_EXIT` at the settings-file reload's check, after the `end` check. So plans 0 or a stop still end the run with exit 0, and no ready story still ends it as now. No stop is recorded, and the settings file is not written. `--status`, the runner UI, the launcher and `RELOAD_EXIT`'s value do not change. No story file, state file or plan under `docs/backlog/` or `docs/plans/` is edited by hand. Edits to the runner's code take effect in a running queue only after a reload ([queues.md § The settings file](../../meta/procedures/queues.md#the-settings-file)), so nothing here assumes the running runner has the change. Report: the commits, the checks with their results, and anything left open; stop and report on any check that fails twice.
>
> **Reserved:** `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `docs/backlog/` (the story file is the runner's), `scripts/lib/deps.ts`, every other export of `scripts/lib/backlog.ts`, the launcher block at the end of `main()`.

### Checks

- At the phase's start: `npm run verify -- --baseline --reuse`, in the background.
- After item 1: `npm test -- scripts/run-queue.test.ts`.
- After items 2 to 7: `npm test -- scripts/run-queue.test.ts` and `npm test -- scripts/lib/backlog.test.ts` (the story's Definition of Done), then `npm test -- scripts/lib/run-queue-reload.test.ts` and `npm test -- scripts/backlog.test.ts`, then `npm run verify -- --changed`: no new errors (also the Definition of Done). `wc -l scripts/run-queue.test.ts` stays under 1500.
- The final check: one full `npm run verify` against the phase's baseline, which runs the build and the tests: PASS, 0 new.

### Commits

Three commits, each `[skip-cd]` with the run's trailer:

1. `run-queue.test.ts: move the fake world to lib/run-queue-world.ts` (item 1, a pure move)
2. `run-queue: reload after a story's flag or a merge that changes the runner's code` (items 2 to 6)
3. `queues.md, backlog.md: the runner reloads after a story` (item 7)

Then the plan's consolidation and landing commit, as for any plan.
