# Handoff: hook-shell-reader

**Status:** IN PROGRESS, 2026-12-25, phase 2 done (C2 to C6).
**Landable cut:** C6: D3, D4, D5, D6, D7, D8 and D9 hold through it (every hook asks the reader; the old readers still stand unused in `deny-run-queue.mjs`).

## Work map

- D1 (every idea built): C7, open: the old readers go. The three open items are fixed (C2, C4).
- D2 (one module reads for every hook): C7, open: no hook but `deny-run-queue.mjs` holds the old readers, and nothing imports them.
- D3 (one table of commands as the reader's test): C1, holds.
- D4 (each hook's tests pass unchanged, a new case per open item): C2 and C4, holds.
- D5 (every hook before and after over the transcripts' commands): C2 to C5, holds as decision 4 reads it.
- D6 (the token report before and after): C6, holds.
- D7 (`unbash` at an exact version): C1, holds.
- D8 (the package missing): C2 to C5, holds.
- D9 (a command the parser reports an error for): C2 to C5, holds.
- D10 (`agent-guards` names this story in its `after`): C7, open.
- D11 (`npm test`): C7, open.
- D12 (`npm run verify -- --changed`): C7, open; passed for each cluster so far.

Clusters:

- C1 (D3, D7): landable. Done.
- C2 (D4, D5, D8, D9): landable. Done.
- C3 (D5, D9): landable. Done.
- C4 (D4, D5, D9): landable. Done.
- C5 (D5, D8, D9): landable. Done.
- C6 (D6): landable. Done.
- C7 (D1, D2, D10, D11, D12): landable. The old readers go, the reader's wrapper fault, the optimize step's own packages, `agent-guards`, the pages, the landing.

## Done items that hold

- D3: `scripts/hooks/shell-read.test.ts`, phase 1.
- D4: the hooks' tests, phase 2: no case removed or changed; new cases in `deny-pattern-kill.test.ts` (item 1) and `procedure-at-edit.test.ts` (item 2). Item 3, the mask, has no caller left.
- D5: the commits of C2 to C5, phase 2, with decision 4.
- D6: the commit of C6, phase 2.
- D7: `package.json`, phase 1.
- D8: `scripts/hooks/parser-missing.test.ts`, phase 2.
- D9: `deny-run-queue.test.ts`, `deny-release.test.ts` and `grant-run-queue.test.ts` refuse, the other hooks' tests pass, phase 2.

## Closed files

- `package.json`
- `package-lock.json`
- `scripts/hooks/fail-closed.mjs`
- `scripts/hooks/fail-closed.test.ts`
- `scripts/hooks/without-parser.ts`
- `scripts/hooks/parser-missing.test.ts`
- `scripts/hooks/bash-denials.mjs`
- `scripts/hooks/deny-release.mjs`
- `scripts/hooks/deny-merge-main.mjs`
- `scripts/hooks/deny-pattern-kill.mjs`
- `scripts/hooks/grant-run-queue.mjs`
- `scripts/hooks/inject-run-story-session.mjs`
- `scripts/hooks/deny-stdin-read.mjs`
- `scripts/hooks/procedure-at-edit.mjs`
- `scripts/hooks/context-threshold.mjs`
- `scripts/hooks/count-calls.mjs`
- `scripts/hooks/guard-long-output.mjs`
- `scripts/hooks/nudge-read-before-edit.mjs`
- `scripts/hooks/deny-prettier.mjs`
- `scripts/hooks/guard-worktree-cd.mjs`
- `scripts/hooks/guard-wait-loop.mjs`
- `scripts/lib/ledger-probe.ts`
- `scripts/lib/token-report-closure.ts`

## Clusters left

1. C7 (D1, D2, D10, D11, D12), in this order:
   - `scripts/hooks/deny-run-queue.mjs`: delete what the old reader needs and nothing else uses (`unquote`, `SHELLS`, `SHELL_SPECIAL`, `maskedWithSources`, `maskCommand`, `SEPARATOR`, `handedCommandAt`, `shellWordText`, `topSegments`, `handedCommands`, `segments`, the re-export of `WRAPPERS`).
   - `scripts/hooks/shell-read.mjs` (`commandStart`, `WRAPPER_VALUE_FLAGS`) and `scripts/hooks/shell-read.test.ts`: a wrapper named by its path (`/usr/bin/env npm run release`, `/usr/bin/env bash -c '…'`) is not seen, so `deny-release` passes it, as the old hook did. Compare the word's base name with `WRAPPERS`, and give `time` its value flags (`-f`, `--format`, `-o`, `--output`). A commit of its own, with its replay.
   - `scripts/optimize.ts` and its test: call `syncCheckout` on the worktree it made, before the applier starts.
   - `docs/backlog/stories/agent-guards.md`: this story in its `after`.
   - `docs/meta/procedures/queues.md`, `docs/meta/procedures/optimizations.md`, `docs/meta/code-layout.md`: see Open files and Facts.
   - The landing.

## Open files

- `scripts/hooks/deny-run-queue.mjs`: the deletions above.
- `scripts/hooks/shell-read.mjs`: the wrapper fault above. `parserLoads`, `npmRun`, `gitCall`, `commandsIn` and `ownText` all have callers.
- `docs/meta/code-layout.md`: `#shell-reader` should name `commandsIn` (for a hook that lets an unread command through) beside `readCommand`; check that its claim about every hook holds.

## Facts

- `commandsIn(text)`: all the commands, `[]` on an error. `ownText(command)`: a command's text without its substitutions, heredoc bodies and block body. A substitution holds its `raw`.
- The replay: `npx --no-install tsx tmp/scratch/hsr/replay.mjs HOOK… --show 5 --width 200`, against the hooks of `0851d91a4` in `tmp/scratch/hsr/old`; `message.mjs` beside it writes a commit message that names each changed command. `tmp/scratch/hsr/extract.mjs` makes `commands.json` again.
- The reader gives `;` for a newline, and a redirect without its descriptor (`2>` is `>`). No hook goes wrong on either today.
- The session's live hooks are the main checkout's old ones: they refuse a heredoc whose text holds a grant's words or a wait loop. Write such files with the Write and Edit tools.
- **Between the merge and the reload.** `npm run optimize` starts as a new process from the main checkout, so its new code runs at this story's own merge. A `-p` applier takes its hooks and packages from its own worktree, whose `node_modules` links to the main checkout's: hence `syncCheckout` (`scripts/lib/node-modules-sync.ts`). Under the session transport the hooks are the main checkout's, for the driver session too: its first Bash call is blocked with `npm ci` named, and a lone `npm ci` there passes, since that `node_modules` is no link. Say so in `queues.md#dependency-sync`.
- This worktree has its own `node_modules` with `unbash` in it, no link; a unit worktree links to it.

## Decisions settled

1. **How the parser loads** (autonomous, code shape). `readCommand` loads it itself, synchronously, on its first call, so each hook's exported functions stay synchronous.
2. **A backtick in double quotes or in a heredoc's body** (autonomous, code shape). The guards go on passing it, since `deny-run-queue.test.ts` holds such cases. A `$(…)` there is read as a command.
3. **Where a lone `npm ci` passes** (autonomous, code shape). In `failClosed`, from the hook's input.
4. **What the replay may change** (blocking, Weaker checks; accepted at high confidence, flagged: `hook-shell-reader-1` in the ledger, item 4 of the story's decisions). Each change that a hook's own written rule gives once the command is read right, named with its cause; the advising and counting hooks name theirs by cause and count.
5. **A path behind a variable is no shared read** (autonomous, code shape). `shareable` in `token-report-closure.ts` refuses a path with a `$` or a backtick, since the reader now sees `cat $f` in a loop.

## Decisions for the user

None.
