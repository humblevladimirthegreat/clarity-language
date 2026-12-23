# One shell reader for the hooks

**Status:** IDEA, 2026-12-23.

**Related:** [`scripts/hooks/deny-run-queue.mjs`](../../../../scripts/hooks/deny-run-queue.mjs), [`scripts/hooks/deny-stdin-read.mjs`](../../../../scripts/hooks/deny-stdin-read.mjs), [`scripts/hooks/procedure-at-edit.mjs`](../../../../scripts/hooks/procedure-at-edit.mjs), [`scripts/lib/ledger-probe.ts`](../../../../scripts/lib/ledger-probe.ts); `agent-guards.md` (story), `tooling-follow-ups-2026-12-20.md`, `tooling-follow-ups-2026-12-22.md` and `doc-tools-and-hook-fixes.md` (done).

## Problem

Each hook that judges a Bash command splits it into commands and words by its own code, so each finds the same shell cases (a heredoc's body, a quoted separator, a substitution, `bash -c`) one bug at a time.

`segments` and `maskCommand` in `deny-run-queue.mjs` are the nearest to a shared reader. Four other hooks use `segments` (`deny-pattern-kill`, `deny-release`, `inject-run-story-session`, `context-threshold`) and two use `maskCommand` (`deny-stdin-read`, `procedure-at-edit`). Beside them stand:

- `deny-stdin-read.mjs`: `blankSingleQuoted` and `liftSubstitutions`, a second quote reader and the only substitution reader, and `knownVariables`, a walk over the statements that follows `&&` chains, subshells, loops and comments to tell which assignments surely ran;
- `procedure-at-edit.mjs`: `runNames` and `commandDir`, each a regex over the raw text, and `writeTargets`, which splits the masked text again;
- `guard-long-output.mjs`: `stripHeredocs` and `tokens`; `nudge-read-before-edit.mjs`: two splits; `deny-prettier.mjs` and `guard-worktree-cd.mjs`: one split each, on raw text;
- `count-calls.mjs` (`BASH_WRITES`), `context-threshold.mjs` (`isCommit`, beside `isClosing`, which finds the git subcommand and the `npm run` script itself) and `guard-wait-loop.mjs`: regexes over the raw text;
- `ledger-probe.ts`: `bashSimpleCommands` and `oneLine`, the token report's reader.

The items this explains, each run on 2026-12-23:

- `patternKill` passes `kill 123 $(pgrep x)`: `segments` gives `kill 123` and `pgrep x` as two commands and drops that the second is a word of the first. The quoted form, `kill "$(pgrep x)"`, passes too: the reader masks a substitution inside double quotes and never reads it as a command.
- `runNames` gives `-s` for `npm run -s $g`, `-w` for `npm run -w x verify`, and `foo` for `git commit -m "npm run foo"`: it reads quoted text and heredoc bodies as commands, and does not know npm's flags, which `managerScriptIndex` in `deny-run-queue.mjs` does.
- `maskCommand` turns the escaped `\"` inside double quotes into `_"`, so the masked text holds a quote that ends nothing. No caller is known to go wrong on it today (`segments` splits it rightly), but any that reads quotes in masked text would.

The three done stories above each fixed cases of the same kind: `bash -c` and `npx -c`, a substitution as an operand, a heredoc's body read as paths.

## Sketch

One module, `scripts/hooks/shell-read.mjs`, plain JavaScript with no imports, whose `readCommand(text)` returns the commands in order. Each command holds:

- its words, each with its text as the shell reads it, whether any of it was quoted, and the substitutions in it, each read the same way, inside double quotes too;
- its leading `NAME=value` words, its redirects, and its heredocs with their bodies;
- the operator before it, whether it stands in a loop body or a subshell, and the commands it hands a shell or `npx`.

Helpers beside it answer what several hooks ask: the command name past its wrappers, the `npm run` script and its arguments, the git subcommand. Then each hook asks for commands, never splits text, and the readers listed above go. `patternKill` denies a kill with a substitution among its targets when that substitution lists processes by name; `runNames` takes the script from the npm helper and gives none for a variable; the mask goes, and its escape bug with it.

What stays apart: the rule each hook applies. Whether a variable set earlier in the command may be empty (`deny-stdin-read`) and which commands end a chain of lookups (`context-threshold`) are such rules, no fault of the reading, and are fixed on their own.

The proof is each hook's present test file, unchanged, plus one table of commands for the reader itself, taken from those tests and from the items above.

## Open questions

1. **Where does the token report's reader go?** It reads transcripts, not live calls, but asks the same thing.
   - (a) `bashSimpleCommands` becomes a view of `readCommand`.
   - (b) It stays as it is.
   - **Recommendation:** (a), confidence medium: one definition, but its numbers may move for past stories.
2. **Before or after `agent-guards`?** That story splits every hook into a policy and a runtime shim, and rewrites the same files.
   - (a) First: the policies are then written on one reader, and that story is trimmed to the shims.
   - (b) As a part of it.
   - **Recommendation:** (a), confidence high: a reader that changes nothing else can be proved by the present tests alone.
3. **A parser package, or our own?**
   - (a) Our own module, grown from `maskedWithSources` and `liftSubstitutions`.
   - (b) A bash parser from npm, a new dependency loaded on every Bash call.
   - **Recommendation:** (a), confidence medium: the hooks must start fast, and the shell is zsh, which a bash parser reads differently in places.
