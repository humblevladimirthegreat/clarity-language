# Handoff: hook-shell-reader

**Status:** IN PROGRESS, 2026-12-25, phase 1 done (C1).
**Landable cut:** C1: D3 and D7 hold through it (the reader stands, and no hook asks it yet).

## Work map

The idea still holds: on this tree `patternKill` passes `kill 123 $(pgrep x)` and its quoted form, `runNames` reads quoted text and npm's flags as script names, and `maskCommand` writes `_"` for `\"`. `deny-merge-main.mjs` came after the story and reads `segments` too, so it moves with the guards.

- D1 (every idea built): C2 to C6, open.
- D2 (one module reads for every hook): C2 to C5, open.
- D3 (one table of commands as the reader's test): C1, holds.
- D4 (each hook's tests pass unchanged, a new case per open item): C2, C4, open.
- D5 (every hook before and after over the transcripts' commands, each changed verdict named): C2 to C5, open.
- D6 (the token report of one recorded story before and after): C6, open.
- D7 (`unbash` at an exact version): C1, holds.
- D8 (the package missing): the reader and `failClosed` have it with tests (C1); C2 to C5 for each hook, open.
- D9 (a command the parser reports an error for): C2 for the guards, C3 to C5 for the others, open.
- D10 (`agent-guards` names this story in its `after`): C7, open.
- D11 (`npm test`): C7, open.
- D12 (`npm run verify -- --changed`): each cluster, open; passed for C1.

Clusters:

- C1 (D3, D7): landable. Done.
- C2 (D4, D5, D8, D9): landable. The guards of the runner, releases, merges and kills, and the replay script the other clusters use.
- C3 (D5, D9): landable. `deny-stdin-read.mjs`.
- C4 (D4, D5, D9): landable. `procedure-at-edit.mjs`, `context-threshold.mjs`, `count-calls.mjs`.
- C5 (D2, D5, D9): landable. The small hooks and `guard-long-output.mjs`.
- C6 (D6): landable. `ledger-probe.ts` as a view of the reader.
- C7 (D2, D10, D11): landable. The old readers go, the optimize step's own packages, `agent-guards`, the pages, the landing.

C3, C4, C5 and C6 share no file, so each can be a leaf once C2's replay script is there; C4 is two (`procedure-at-edit.mjs`; `context-threshold.mjs` with `count-calls.mjs`). The guards stay with the owner. Phase 1 read every hook to settle the reader's shape, which filled its context: the next owner needs only the files of the clusters it keeps.

## Done items that hold

- D3: `scripts/hooks/shell-read.test.ts`, phase 1.
- D7: `package.json`, phase 1.

## Closed files

- `package.json`
- `package-lock.json`
- `scripts/hooks/shell-read.test.ts`
- `scripts/hooks/fail-closed.mjs`
- `scripts/hooks/fail-closed.test.ts`
- `scripts/hooks/without-parser.ts`

## Clusters left

1. C2 (D1, D2, D4, D5, D8, D9, D12): `scripts/hooks/deny-run-queue.mjs`, `scripts/hooks/grant-run-queue.mjs`, `scripts/hooks/deny-release.mjs`, `scripts/hooks/deny-merge-main.mjs`, `scripts/hooks/deny-pattern-kill.mjs`, `scripts/hooks/inject-run-story-session.mjs`, each with its test; the replay script under `tmp/scratch/`; a new `scripts/hooks/parser-missing.test.ts`; the item of 2026-12-24 in `docs/backlog/follow-ups.md` that names `managerScriptIndex` and `toolDenial`, which this cluster fixes and deletes.
2. C3 (D2, D5, D8, D9, D12): `scripts/hooks/deny-stdin-read.mjs` and its test.
3. C4 (D1, D2, D4, D5, D8, D9, D12): `scripts/hooks/procedure-at-edit.mjs` (lines 43-66, 76, 99, 123, 239, 358-494, 514-550), `scripts/hooks/context-threshold.mjs` (`isCommit`, `isOpening`, `isClosing`, `lookupChain`), `scripts/hooks/count-calls.mjs` (`BASH_WRITES`, `isWrite`, `isSingleCheck`), each with its test.
4. C5 (D2, D5, D8, D9, D12): `scripts/hooks/guard-long-output.mjs` (`stripHeredocs`, `tokens`, `longChecks`, `rawTestRun`, `printedLines`, `check`), `scripts/hooks/nudge-read-before-edit.mjs`, `scripts/hooks/deny-prettier.mjs`, `scripts/hooks/guard-worktree-cd.mjs`, `scripts/hooks/guard-wait-loop.mjs`, each with its test.
5. C6 (D1, D6, D12): `scripts/lib/ledger-probe.ts` (`SHELL_TOKEN` to `bashReadPaths`), its test, and its callers `scripts/lib/token-report-clusters.ts`, `scripts/lib/token-report-meta-reads.ts`, `scripts/lib/token-report-misses.ts`, `scripts/lib/token-report-closure.ts`, which call `bashSimpleCommands(oneLine(command))`.
6. C7 (D2, D10, D11, D12): `segments`, `topSegments`, `maskCommand`, `handedCommands`, `unquote` and `WRAPPERS` leave `scripts/hooks/deny-run-queue.mjs` once nothing imports them; `scripts/optimize.ts` and its test; `docs/backlog/stories/agent-guards.md`; `docs/meta/procedures/queues.md`, `docs/meta/procedures/optimizations.md`.

## Open files

- `scripts/hooks/shell-read.mjs`: complete for what the hooks were seen to need; a cluster that finds a case it reads wrong fixes it there, with a line in the table of its test. `UNREAD_REASON`, `parserLoads`, `npmRun` and `gitCall` have no caller yet.
- `docs/meta/code-layout.md`: `#shell-reader` says every hook asks the reader, which holds once C5 is in.

## Facts

**The reader.** The header of `scripts/hooks/shell-read.mjs` is the whole contract; read it (40 lines) and not the hooks' old readers.

- `readCommand(text)` gives `{ commands, error }`; `allCommands(reading)` adds the commands in substitutions (not `prose` ones) and in handed texts, and is what stands in for `segments(command)`. `textsOf(command)` gives a command's words as plain strings, quotes gone, so `unquote` is not needed after it.
- `commandCall` (name past wrappers, args), `npmRun` (`{ script, args }`, null for a variable; `npm test` is `test`), `gitCall` (`{ sub, args, dir }`), `commandStart(texts)`, `WRAPPERS`.
- Unlike `segments`: a leading `NAME=value` is in `assigns` and not in `words`; a redirect is in `redirects`; a comment gives no command; a block's head is a command with `keyword` set and no words, so a hook that counts commands counts it.
- A hook's body reads its input with `hookInput()` from `scripts/hooks/fail-closed.mjs` in place of `JSON.parse(readFileSync(0, "utf8"))`: `failClosed` needs it to judge a lone `npm ci`.
- Loading is synchronous (`createRequire`), on the first `readCommand`. `WITHOUT_PARSER` (`scripts/hooks/without-parser.ts`) is the environment in which a hook a test spawns finds no package.

**What the tests hold.**

- `deny-run-queue.test.ts` (the case *reads no heredoc body and no quoted text as a command*) lets a backtick in double quotes and in an unquoted heredoc through: `prose` keeps that.
- `claimNotAlone` must go on denying `… --session 2>&1 | tail -5`; the old reader split at the `&` of `2>&1`, so a lone `2>&1` was denied too, and `LONE_CLAIM_REASON` says so: judge it from `redirects`. The old one passed `> out.txt`.
- No hook test imports `segments` or `maskCommand`.

**Rules to keep in each hook.**

- D9: `deny-release`, `deny-run-queue` and `grant-run-queue` return `UNREAD_REASON(error)` when `error` is not null; every other hook finds nothing then.
- D5: a verdict may change to a denial only as an open item asks, and to a pass only for a word in quoted text or a heredoc's body. A comment (`# x; npm run release`) gives no command now, so look at each such change in the replay.
- `managerScriptIndex` leans to denying and stays in `deny-run-queue.mjs`; its fault is that `-s`, `--silent` and the like take no value (`npm run -s record-git -- runner-ui`).
- `context-threshold.mjs` reads earlier Bash calls from the transcript on another tool's call: with `parserLoads()` false it must say nothing there, so that an edit goes on.
- `patternKill` needs a kill's word with a substitution (`word.subs`) whose commands list processes by name.

**The replay (D5).** The Bash commands are the `tool_use` blocks named `Bash` in `~/.claude/projects/**/*.jsonl`, about 211,000 different ones. Take the old hooks from `git show 0851d91a4:scripts/hooks/<name>` into a folder beside the new ones under `tmp/scratch/`, call both sides' exported functions in one process, and print each command whose answer differs. Never spawn a hook per command.

**Between the merge and the reload.** `npm run optimize` starts as a new process from the main checkout, so its new code runs at this story's own merge. A `-p` applier takes its hooks and packages from its own worktree, whose `node_modules` links to the main checkout's: have `scripts/optimize.ts` call `syncCheckout` (`scripts/lib/node-modules-sync.ts`) on the worktree it made, before the applier. Under the session transport the hooks are the main checkout's, for the driver session too: its first Bash call is blocked with `npm ci` named, and a lone `npm ci` there passes, since that `node_modules` is no link. Say so in `queues.md#dependency-sync`.

**This worktree** has its own `node_modules` with `unbash` in it, no link; a unit worktree links to it.

## Decisions settled

1. **How the parser loads** (autonomous, code shape). `readCommand` loads it itself, synchronously, on its first call. So it loads inside `failClosed`, only for a Bash call, and each hook's exported functions stay synchronous, as their tests and `bash-denials.mjs` call them.
2. **A backtick in double quotes or in a heredoc's body** (autonomous, code shape). The guards go on passing it, since `deny-run-queue.test.ts` holds such a commit message and such a note as let through, and no case may change. A `$(…)` there is read as a command, as the open item on `kill "$(pgrep x)"` asks.
3. **Where a lone `npm ci` passes** (autonomous, code shape). In `failClosed`, from the hook's input, so no hook has a rule of its own for it.

## Decisions for the user

None.
