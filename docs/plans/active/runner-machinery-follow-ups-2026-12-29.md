# Handoff: runner-machinery-follow-ups-2026-12-29

**Status:** IN PROGRESS (2026-12-31, phase 1, parked at preflight a second time: the user chose to update the runner first, and that update failed)

**Landable cut:** none (no cluster is built)

## Work map

Paths under `R:` are in the runner's repository, read at `87a1fef` (its `origin/main`), not in this repo and never in the installed copy.

- D1 (Part 1, each item fixed or dropped): C1, open. One of its three items is dropped.
- D2 (Part 1, a test or scene for each fix): C1, open.
- D3 (Part 2, each item fixed or dropped): C2, open. One of its five items is dropped.
- D4 (Part 2, the records name the hooks and modules read): C4, open. Only `scripts/hooks/parser-missing.test.ts` still has a record here.
- D5 (Part 2, a test of a call judged wrongly before and of one beside it): C2, open.
- D6 (Part 3, each item fixed or dropped): C3, open.
- D7 (Part 3, a test for each fix): C3, open.
- D8 (the runner's `npm run check`): C4, open.
- D9 (`npm test`): C4, open.
- D10 (`npm run verify -- --changed`): C4, open.

Clusters:

- C1 (D1, D2): landable.
- C2 (D3, D5): landable.
- C3 (D6, D7): landable.
- C4 (D4, D8, D9, D10): landable.

Forecast: 2 phases, as the story's `size` says, so no resize. C1 is the largest: `R:src/lib/run-queue-phases.ts` is 23k tokens and `R:docs/queues.md` 23k, both to be read by slices. C2 is about 20k of files, C3 about 27k, C4 small.

## Done items that hold

None.

## Closed files

None.

## Clusters left

1. C1, the gates (D1, D2). The merge that runs no full check comes first, as the story asks.
   - `R:src/lib/run-queue-phases.ts:938-1010` (`mergeCommit`): `owed` starts true only after a stopped `verify`, or a `merge` begun on another tip, so a `DONE` phase with `main` unmoved merges on the owner's own run. Owe the check when no gate passed on the branch's tip.
   - `R:docs/queues.md:346` (`#the-gate`, *A `DONE` phase skips the gate*) and its `#the-merge` state today's rule, and change with it. `R:src/sample-shell.test.ts` (`greet-by-name`) shows the fault.
   - The settings a merge brings: `parseProjectSettings` (`R:src/lib/project-settings.ts:229`) and `settingsRefusal` (`:259`) are called on the checkout itself, by the launch, the landing and optimize, and nothing reads the branch's file with the running version's schema. Refuse before the merge, with the key named. `R:docs/project-settings.md` states the order for a new setting.
2. C2, the hooks (D3, D5).
   - `R:src/hooks/without-parser.ts:6`: `WITHOUT_PARSER` is a constant that replaces `NODE_OPTIONS`. Its users are `R:src/hooks/parser-missing.test.ts:43`, `R:src/hooks/fail-closed.test.ts:57`, and, through `R:src/exports/testing.ts:14`, this repo's `scripts/hooks/parser-missing.test.ts:19`.
   - `R:src/hooks/procedure-at-edit.mjs:259-267` (`commandDir`: one leading `cd DIR &&` alone), `:304-335` (`callOf`: one root for a call, and an absolute write elsewhere takes the whole call), `:450-460` (the missing-script note). Tests in `R:src/hooks/procedure-at-edit.test.ts`.
   - `R:src/hooks/diagnose-background.mjs:88-92` (`stdinWriter`: the first other process of the tree with a writing end, the `sh -c` that waits included) and its tests at `R:src/hooks/diagnose-background.test.ts:58` and `:74`. Two items, one fix. The cause is under **Facts**: no `ss` on the machine. The tests pass on this one, which has it, so a test of the fix hides `ss`.
3. C3, the commands (D6, D7).
   - `R:src/unit-worktree.ts:347-375` (`removeUnits` returns a path for each ID, found or not) and `:619` (prints `removed`). Scenes in `R:src/lib/git-scenes/unit-worktree.ts`, recorded again after the change.
   - `R:src/lib/runner-commands.ts:37` (`inProjectForm`) reaches the prompts, the doctor and `setup` only; 93 files of `R:src/` that are no tests hold the words `npm run`, comments counted. Pass what is printed through it where it is written out. `R:src/start-project.test.ts` shows the fault.
   - `R:src/lib/define-cli.mjs:112` (`helpText`) prints a spec as it stands, `runner/docs/` paths included. The same function as the item above settles it, but `define-cli.mjs` is plain JavaScript that loads no TypeScript.
   - A lint in `R:src/lints/` with its entry in `R:src/lints/run.ts` and a section in `R:docs/changing-the-runner.md`, its rule copied from this repo's `scripts/lib/cli-entry-lint.ts` (about 2.5k tokens).
4. C4, this repo's part and the landing (D4, D8, D9, D10): record `scripts/hooks/parser-missing.test.ts` again (`npm run test-doc-reads -- --write scripts/hooks/parser-missing.test.ts`) and check that `scripts/lib/test-doc-reads.json` names the hooks. It has to pass on the version before the change too, since the merge moves no pin.

## Open files

None.

## Facts

- The pin in `.runner/package.json` is `eeeef65`, still so on 2026-12-31, which refuses the key `target`. `87a1fef` knows it. Neither story file on `main` has the key, and the runner's worktree for this story is not made.
- The user asked for the update, and the runner tried it at its reload on 2026-12-30 at 00:44. It failed, and the version before it was put back: `backlog migrate --write` refuses while a runner holds the lock, and the process that makes the update at a reload is that runner. `87a1fef` raises the store from version 18 to 19, so the next try at a reload fails the same way. The failed one is in `tmp/state/queues/update-failed.json` of the main checkout, and the cause is a follow-up in `docs/backlog/follow-ups.md`.
- `npm run update` makes the update at once, with no reload, when no runner runs and no story is under way (`R:src/update.ts`, `storeStands`). A parked story doesn't count as under way. `ageben-marked-in-tests` does: its decision is answered and its park cleared.
- Under `87a1fef`, the runner makes a story's runner worktree in `plan` alone (`R:src/lib/run-queue-planning.ts:51`), which runs for a story at `todo`. A story parked in the middle of its run is at `running`, and `advance` (`R:src/lib/run-queue-taken-up.ts:165-180`) takes it on without `plan`, while `conduct` still tells its owner of the worktree. So this story, taken up again after the update, has none until its owner makes it.
- That worktree's place is `~/.local/state/story-runner/worktrees/ageben-runner-machinery-follow-ups-2026-12-29`, on the branch `ageben/runner-machinery-follow-ups-2026-12-29`, from `origin/HEAD` of the clone `~/.local/state/story-runner/clone`.
- The runner of `87a1fef` lands both parts, the runner's first. No owner pushes.
- The two failures of `diagnose-background.test.ts` come from a machine without `ss`. `socketPeer` (`R:src/hooks/diagnose-background.mjs:67-81`) then gives null, and `stdinWriter` compares the socket itself: the `sh -c` that shares it counts as its writer, since a socket is open for reading and writing, and the parent that holds the other end is never found. A probe with `PATH` set to an empty folder gave both wrong answers here, word for word as the items tell them, and the right ones with `ss`. That the cloud machine has no `ss` was not checked.
- One test file of the runner runs with `npm test -- src/<file>` in its worktree, which builds a project for it. A bare `tsx --test` there fails on paths.
- The runner's repository keeps no test read records. Its `npm run check` runs every test.

## Decisions settled

- *How this story gets a runner that can build it*: (a), the user's (2026-12-30, in the story file). Update first, then go on with this story in place. Of its steps, the update was tried and failed, and the target could not be set.

## Decisions for the user

1. **How the failed update of the runner gets made.** The recommendation is (a), medium: the user stops the runner, updates by hand, sets the target and then answers. The options are in the phase report.
