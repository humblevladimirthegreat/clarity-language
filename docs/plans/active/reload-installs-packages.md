# Handoff: reload-installs-packages

**Status:** IN PROGRESS (2026-12-24), phase 1.

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (a reload installs a lockfile's new package before the new child; none when in step): C1, open.
- D2 (a failed `npm ci` at a reload tried once more, then the run ends with the reason): C1, open.
- D3 (an agent sets, lists and takes back a command, from the main checkout and a worktree): C2, open.
- D4 (`--after <story>` waits for the merge, then runs once): C2, open.
- D5 (two waiting commands in order, a failed one not stopping the reload): C2, open.
- D6 (a release, a runner stop and a grant refused, each with its hook's reason): C2, open.
- D7 (an agent may not take back the user's or another session's): C2, open.
- D8 (`--status` and the runner UI show each with writer and reason): C2 for `--status`, C3 for the page, open.
- D9 (`queues.md#dependency-sync`, `queues.md#reload`, `runner-ui.md`): C1, C2 and C3 each with their part, open.
- D10 (`npm test`): the phase's end, open.
- D11 (`npm run verify -- --changed`): each cluster, open.

- C1 (D1, D2, D9): landable. The packages at a reload, in the old child, with its docs.
- C2 (D3, D4, D5, D6, D7, D8, D9): landable. The waiting commands, their command line, the hook, `--status`, with their docs.
- C3 (D8, D9): landable. The runner UI's list, with its docs.

Forecast: one phase (C1 about 25k of context, C2 about 80k, C3 about 40k), a second only if C3 does not fit.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D9): `scripts/lib/node-modules-sync.ts`, `scripts/lib/run-queue-npm-ci.test.ts`, `scripts/lib/reload-commands.ts` (new), `scripts/run-queue.ts` (the end of `main()`), `docs/meta/procedures/queues.md`.
2. C2 (D3, D4, D5, D6, D7, D8, D9): `scripts/lib/reload-commands.ts` and its test, `scripts/hooks/bash-denials.mjs` (new) and its test, `scripts/hooks/deny-run-queue.mjs` and its test, `scripts/hooks/guard-long-output.mjs`, `scripts/hooks/guard-worktree-cd.mjs`, `scripts/lib/run-queue-args.ts` and its test, `scripts/run-queue.ts`, `scripts/lib/runner-status.ts` and its test, `docs/meta/procedures/queues.md`.
3. C3 (D8, D9, D10, D11): `scripts/lib/runner-api.ts`, `scripts/runner-ui.ts`, `scripts/runner-ui/controls.ts`, `scripts/runner-ui/page.ts`, `scripts/runner-ui/index.html`, `scripts/runner-ui/style.css`, `scripts/lib/git-scenes/runner-ui.ts`, `scripts/runner-ui.test.ts`, `docs/meta/procedures/runner-ui.md`.

## Open files

None.

## Facts

- The launcher loop in `main()` of `scripts/run-queue.ts` keeps its launch code, so every new step runs in the old child, between `QueueRun.run()` returning `RELOAD_EXIT` and `held.handOver`.
- A Claude Code session's Bash calls carry `CLAUDE_CODE_SESSION_ID` beside `CLAUDECODE`.

## Decisions settled

- Each waiting command is one file in the folder `tmp/state/queues/reload-commands/`, made by an exclusive link, so two sessions can set one at once with no lock; one that ran or was taken back moves to its `done/`, so no number comes back. The hook guards the folder as it guards the page's file. Autonomous, code shape.
- The writer is `CLAUDE_CODE_SESSION_ID`, not a value a hook injects with an "allow", which would pass an arbitrary command by the permission check. The hook lets only a call through that sets no variable. Autonomous, code shape.
- `--after` on a story already done runs at the next reload; one with no story file is refused. Autonomous, code shape.
- A Ctrl-C during the reload's steps ends the run after the step under way, as a graceful stop, since these steps may now take long. Autonomous, code shape.
- The page gets a take-back button on each waiting command, by the story's third goal. Autonomous, code shape.
