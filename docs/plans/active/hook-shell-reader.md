# Handoff: hook-shell-reader

**Status:** IN PROGRESS, 2026-12-25, phase 1.
**Landable cut:** none (no cluster is committed yet).

## Work map

The idea still holds: on this tree `patternKill` passes `kill 123 $(pgrep x)` and its quoted form, `runNames` reads quoted text and npm's flags as script names, and `maskCommand` writes `_"` for `\"`. `deny-merge-main.mjs` came after the story and reads `segments` too, so it moves with the guards.

- D1 (every idea built): C1 to C6, open.
- D2 (one module reads for every hook): C1 to C5, open.
- D3 (one table of commands as the reader's test): C1, open.
- D4 (each hook's tests pass unchanged, a new case per open item): C2, C4, open.
- D5 (every hook before and after over the transcripts' commands, each changed verdict named): C2 to C5, open.
- D6 (the token report of one recorded story before and after): C6, open.
- D7 (`unbash` at an exact version): C1, open.
- D8 (the package missing): C1 for the reader, C2 to C5 for each hook, open.
- D9 (a command the parser reports an error for): C2 for the guards, C3 to C5 for the others, open.
- D10 (`agent-guards` names this story in its `after`): C7, open.
- D11 (`npm test`): C7, open.
- D12 (`npm run verify -- --changed`): each cluster, open.

Clusters:

- C1 (D3, D7, D8): landable. The package, `shell-read.mjs` and its table, `failClosed` on a missing package.
- C2 (D4, D5, D8, D9): landable. The guards of the runner, releases, merges and kills.
- C3 (D5, D9): landable. `deny-stdin-read.mjs`.
- C4 (D4, D5, D9): landable. `procedure-at-edit.mjs`, `context-threshold.mjs`, `count-calls.mjs`.
- C5 (D2, D5, D9): landable. The small hooks and `guard-long-output.mjs`; the old readers go.
- C6 (D6): landable. `ledger-probe.ts` as a view of the reader.
- C7 (D10, D11): landable. The optimize step's own packages, `agent-guards`, the pages, the landing.

Forecast: 2 phases (C1 to C4, then C5 to C7), as the story's `size` says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D7, D8, D12): `package.json`, `package-lock.json`, `scripts/hooks/shell-read.mjs`, `scripts/hooks/shell-read.test.ts`, `scripts/hooks/fail-closed.mjs`, `scripts/hooks/fail-closed.test.ts`.
2. C2 (D1, D2, D4, D5, D8, D9, D12): `scripts/hooks/deny-run-queue.mjs`, `scripts/hooks/grant-run-queue.mjs`, `scripts/hooks/deny-release.mjs`, `scripts/hooks/deny-merge-main.mjs`, `scripts/hooks/deny-pattern-kill.mjs`, `scripts/hooks/inject-run-story-session.mjs`, each with its test.
3. C3 (D2, D5, D8, D9, D12): `scripts/hooks/deny-stdin-read.mjs` and its test.
4. C4 (D1, D2, D4, D5, D8, D9, D12): `scripts/hooks/procedure-at-edit.mjs`, `scripts/hooks/context-threshold.mjs`, `scripts/hooks/count-calls.mjs`, each with its test.
5. C5 (D2, D5, D8, D9, D12): `scripts/hooks/guard-long-output.mjs`, `scripts/hooks/nudge-read-before-edit.mjs`, `scripts/hooks/deny-prettier.mjs`, `scripts/hooks/guard-worktree-cd.mjs`, `scripts/hooks/guard-wait-loop.mjs`, each with its test.
6. C6 (D1, D6, D12): `scripts/lib/ledger-probe.ts`, its test, and its callers `scripts/lib/token-report-clusters.ts`, `scripts/lib/token-report-meta-reads.ts`, `scripts/lib/token-report-misses.ts`, `scripts/lib/token-report-closure.ts`.
7. C7 (D10, D11, D12): `scripts/optimize.ts` and its test, `docs/backlog/stories/agent-guards.md`, `docs/meta/procedures/queues.md`, `docs/meta/code-layout.md`, `docs/backlog/follow-ups.md`.

## Open files

None.

## Facts

- `unbash` 6.0.6 is ESM with no top-level await, so `createRequire(import.meta.url)("unbash")` loads it synchronously on Node 24.
- `Word.value` and a substitution's `script` are lazy getters that `Object.keys` does not list; `forEachChild` resolves them. A substitution in an unquoted heredoc's body is a part of the body.
- No hook test imports `segments` or `maskCommand`, so both can go once C2 to C5 have moved.
- `npm run optimize` starts as a new process from the main checkout after a merge, so its new code runs at this story's own merge; the runner's own code changes only at the reload.

## Decisions settled

1. **How the parser loads** (autonomous, code shape). `readCommand` loads it itself, synchronously, on its first call. So it loads inside `failClosed`, only for a Bash call, and each hook's exported functions stay synchronous, as their tests and `bash-denials.mjs` call them.
2. **A backtick in double quotes or in a heredoc's body** (autonomous, code shape). The guards go on passing it, since `deny-run-queue.test.ts` holds such a commit message and such a note as let through, and no case may change. A `$(…)` there is read as a command, as the open item on `kill "$(pgrep x)"` asks.

## Decisions for the user

None.
