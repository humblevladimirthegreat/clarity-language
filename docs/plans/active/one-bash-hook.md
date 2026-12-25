# one-bash-hook: handoff

**Status:** IN PROGRESS (2026-12-25), phase 1, preflight done.

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (one command wired on `Bash` before the call; a test fails when a hook is wired without the launcher): C2, open.
- D2 (each hook's test file passes, no case removed or changed in what it expects): C1 and C2, open.
- D3 (the machine's transcript commands run through the 13 hooks as they were and through the one program; the commit names each changed answer): C3, open.
- D4 (a merge marker, a syntax error and a missing import in a hook each block the call with the file named; an `Edit` of that file passes): C2, open.
- D5 (a rule that throws refuses with its own name, a second rule's refusal beside it): C1, open.
- D6 (the commit gives processor time and wait of one Bash call before and after; time at least halved, wait no longer): C3, open.
- D7 (`agent-guards` names this story in its `after`): C2, open.
- D8 (`npm test`): C3, by the phase's full `verify`.
- D9 (`npm run verify -- --changed`): C3, by the phase's full `verify`.

- C1 (D2, D5): landable. The rules and the one program: `scripts/hooks/rules.mjs`, `scripts/hooks/bash.mjs`, the 13 hooks wired on `Bash`, `scripts/hooks/grant-prompt.mjs`, `scripts/lib/grant-phrases.ts`, `scripts/lib/run-queue-grant.ts`, `scripts/lib/backlog-priority-grant.ts`, their tests. Nothing wires the program yet, and each hook still runs on its own.
- C2 (D1, D2, D4, D7): landable. The launcher and the wiring: `scripts/hooks/launch.mjs` and its test, `.claude/settings.json`, `scripts/hooks/bash-denials.test.ts`, `scripts/hooks/parser-missing.test.ts`, `docs/meta/code-layout.md`, `docs/meta/procedures/queues.md`, `docs/backlog/stories/agent-guards.md`.
- C3 (D3, D6, D8, D9): landable. The replay and the timing against the fork commit (scripts under `tmp/scratch/`), what they show fixed, the full `verify`, the landing.

Forecast: one to two phases, as the story's `size` of 2 says; no resize.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

In that order, with the files each has under **Work map**:

- C1: D2 for the 13 hooks, D5.
- C2: D1, D2 for the two shared tests, D4, D7.
- C3: D3, D6, D8, D9.

## Open files

None.

## Facts

- `readCommand` in `shell-read.mjs` keeps its last text's reading, so the 13 rules on one text parse it once.
- `guard-long-output.test.ts` and `guard-worktree-cd.test.ts` hold their hook, run on its own, to exit 2 with the reason on stderr; the other denying hooks' tests hold theirs to the JSON deny on stdout.
- A syntax error's stack names no file when `import()` rejects with it in a `.mjs` file (node 24); node names it only for an error nothing catches.

## Decisions settled

Each is autonomous (**Code shape** unless said).

- **A rule takes the hook's input, not a reading beside it.** Every hook's functions and tests take the command's text, and `readCommand` keeps the reading of its last text, so a second argument would be unused in ten rules and could differ from the text. A test counts the parses.
- **Each hook still runs on its own.** Its test starts it as a process, and a session open across the merge may still hold the old wiring, whose guards would otherwise go off without a word.
- **`Read` passes beside `Edit` and `Write` while a hook can't load, and so do the three on the file the error names when it lies outside `scripts/hooks/`.** `Edit` refuses a file the session has not read, and every hook imports `src/tmp-paths.ts`, so with neither the repair the story asks for could not be made.
- **An empty hook file counts as one that can't load.** It loads and does nothing, which turns the guard off without a word.
- **The launcher keeps node's compile cache in `tmp/cache/hooks/`.** Measured in a prototype: the 13 rules load in about 80 ms of processor time with it and 200 ms without.
- **The grant hook's rule for running it by hand covers the launcher and the module its prompt part moves to.** Otherwise `node scripts/hooks/launch.mjs grant-run-queue` would let a session grant itself a runner command.
