---
{
  "epic": "agent-ideas.md",
  "after": [
    "reload-installs-packages"
  ],
  "related": [
    "agent-guards"
  ],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "reload": true,
  "cloud": false,
  "areas": [
    "tooling",
    "workflow"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Gives the hooks one shell reader in place of about a dozen, so that a shell case (a heredoc's body, a quoted separator, a substitution, `bash -c`) is fixed once for every hook.

*Its idea is quoted as it was found: phase 1 [checks it](../../meta/procedures/conducting.md#check-items) before its work map.*

**Ideas:**

- `one-shell-reader.md`, *One shell reader for the hooks*:

  > **Problem.**
  >
  > Each hook that judges a Bash command splits it into commands and words by its own code, so each finds the same shell cases (a heredoc's body, a quoted separator, a substitution, `bash -c`) one bug at a time.
  >
  > `segments` and `maskCommand` in `deny-run-queue.mjs` are the nearest to a shared reader. Four other hooks use `segments` (`deny-pattern-kill`, `deny-release`, `inject-run-story-session`, `context-threshold`) and two use `maskCommand` (`deny-stdin-read`, `procedure-at-edit`). Beside them stand:
  >
  > - `deny-stdin-read.mjs`: `blankSingleQuoted` and `liftSubstitutions`, a second quote reader and the only substitution reader, and `knownVariables`, a walk over the statements that follows `&&` chains, subshells, loops and comments to tell which assignments surely ran;
  > - `procedure-at-edit.mjs`: `runNames` and `commandDir`, each a regex over the raw text, and `writeTargets`, which splits the masked text again;
  > - `guard-long-output.mjs`: `stripHeredocs` and `tokens`; `nudge-read-before-edit.mjs`: two splits; `deny-prettier.mjs` and `guard-worktree-cd.mjs`: one split each, on raw text;
  > - `count-calls.mjs` (`BASH_WRITES`), `context-threshold.mjs` (`isCommit`, beside `isClosing`, which finds the git subcommand and the `npm run` script itself) and `guard-wait-loop.mjs`: regexes over the raw text;
  > - `ledger-probe.ts`: `bashSimpleCommands` and `oneLine`, the token report's reader.
  >
  > The items this explains, each run on 2026-12-23:
  >
  > - `patternKill` passes `kill 123 $(pgrep x)`: `segments` gives `kill 123` and `pgrep x` as two commands and drops that the second is a word of the first. The quoted form, `kill "$(pgrep x)"`, passes too: the reader masks a substitution inside double quotes and never reads it as a command.
  > - `runNames` gives `-s` for `npm run -s $g`, `-w` for `npm run -w x verify`, and `foo` for `git commit -m "npm run foo"`: it reads quoted text and heredoc bodies as commands, and does not know npm's flags, which `managerScriptIndex` in `deny-run-queue.mjs` does.
  > - `maskCommand` turns the escaped `\"` inside double quotes into `_"`, so the masked text holds a quote that ends nothing. No caller is known to go wrong on it today (`segments` splits it rightly), but any that reads quotes in masked text would.
  >
  > The three done stories above each fixed cases of the same kind: `bash -c` and `npx -c`, a substitution as an operand, a heredoc's body read as paths.
  >
  > **Sketch.**
  >
  > One module, `scripts/hooks/shell-read.mjs`, plain JavaScript with no imports, whose `readCommand(text)` returns the commands in order. Each command holds:
  >
  > - its words, each with its text as the shell reads it, whether any of it was quoted, and the substitutions in it, each read the same way, inside double quotes too;
  > - its leading `NAME=value` words, its redirects, and its heredocs with their bodies;
  > - the operator before it, whether it stands in a loop body or a subshell, and the commands it hands a shell or `npx`.
  >
  > Helpers beside it answer what several hooks ask: the command name past its wrappers, the `npm run` script and its arguments, the git subcommand. Then each hook asks for commands, never splits text, and the readers listed above go. `patternKill` denies a kill with a substitution among its targets when that substitution lists processes by name; `runNames` takes the script from the npm helper and gives none for a variable; the mask goes, and its escape bug with it.
  >
  > What stays apart: the rule each hook applies. Whether a variable set earlier in the command may be empty (`deny-stdin-read`) and which commands end a chain of lookups (`context-threshold`) are such rules, no fault of the reading, and are fixed on their own.
  >
  > The proof is each hook's present test file, unchanged, plus one table of commands for the reader itself, taken from those tests and from the items above.

**Cases so far**, each a fix to one hook's own reading: `bash -c` and `npx -c`, a substitution as an operand, and a heredoc's body read as paths, in `tooling-follow-ups-2026-12-20`, `tooling-follow-ups-2026-12-22` and `doc-tools-and-hook-fixes` (done).

**Cases still open:** the three items the idea names. `patternKill` lets `kill 123 $(pgrep x)` through, `runNames` reads quoted text and npm's flags as script names, and `maskCommand` breaks an escaped quote.

**Open stories it would trim:** `agent-guards`, which splits every hook into a policy and a runtime's shim, and rewrites the same files. Its policies are then written on one reader.

**Why `review`, and why `xhigh`:** these hooks are the only guard against an agent that releases the site or starts the runner, and a reader that misses a command loosens one with every test still passing.

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **The general change, or one case at a time.**
   - (a) One reader that every hook asks. About 2 phases.
   - (b) Carry on: the three open items are about a third of a phase in a tooling story, and each new case is fixed in the hook that shows it.

   **Class:** autonomous, General fix or case by case. **Confidence:** high.
   **Pick:** (a). Three stories have fixed cases of this kind and three more are open. Under (b) a case fixed in one hook stays open in the others, and `agent-guards` would carry every reader over into its policies.
2. **Where the token report's reader goes.** `bashSimpleCommands` in `scripts/lib/ledger-probe.ts` reads transcripts, not live calls, but asks the same thing.
   - (a) It becomes a view of `readCommand`.
   - (b) It stays as it is.

   **Class:** autonomous, Code shape. **Confidence:** medium.
   **Pick:** (a). There is then one definition of a command. Its numbers may move for past stories, so the phase owner prints one recorded story's report before and after, and names what moved.
3. **Before `agent-guards`, or as a part of it.**
   - (a) First.
   - (b) As a part of it.

   **Class:** autonomous, Code shape. **Confidence:** high.
   **Pick:** (a). A reader that changes nothing else can be proved by the present tests alone. This story's owner adds it to the `after` of `agent-guards`, unless that story has landed first.
4. **What the replay may change.** The Done item on the replay lets a verdict become a pass only for a word in quoted text or a heredoc's body, and a denial only where an open item asks. The old readers misread more than that: a redirect taken for a branch or a pid (`git merge run/a 2>&1`), an array's word taken for a command, a command after `do` or `else` or behind `timeout` never seen.
   - (a) Take each change that the hook's own written rule gives once the command is read right, and name it with its cause. The hooks that only advise or count name their changes by cause and count, since they run to thousands.
   - (b) Keep the old answer wherever the misreading was of another kind, by rules that copy it.

   **Class:** blocking, Weaker checks. **Confidence:** high.
   **Pick:** (a), settled by the phase owner of phase 2. Each hook's header says what it denies and what it passes, and every change follows it; (b) would write the old readers' faults into the rules the story frees of them.
5. **Who installs the package in the main checkout before an applier starts through the driver session.** The driver session and its subagents run the main checkout's hooks, which block their Bash calls from this story's merge until `unbash` is installed there. The reload installs it, but comes only after the optimize step.
   - (a) The optimize launcher runs `npm ci` in the main checkout first, only when its hooks cannot load the parser, and even with a slot busy.
   - (b) The driver session and the applier each run the `npm ci` the hooks name.

   **Class:** blocking, Process (an exception to `queues.md#dependency-sync`, which never installs there while a slot is busy). **Confidence:** high.
   **Pick:** (a), settled by the phase owner of phase 3. Under (b) the two would run `npm ci` in one folder at once. A busy slot loses nothing more by (a): under that transport its agent is blocked by the same hooks.

## Open decisions

1. **A parser package, or our own reader.** Each hook runs on a Bash call, so it must start fast, and the shell is zsh.
   - (a) Our own module, with no imports, grown from the readers in `deny-run-queue.mjs` and `deny-stdin-read.mjs`.
   - (b) A bash parser from npm: a new dependency, loaded on every Bash call.

   **Class:** blocking, Maintainability.
   **Recommendation (medium):** (a). It adds no dependency and no start-up time to a session's every Bash call. A bash parser reads zsh differently in places, so a guard built on one could still miss a command. What (b) would save is the upkeep of our own reader, which the hooks have today in a dozen pieces.

   **User decision (2026-12-24):** (b), with the package `unbash` (ISC, no dependencies) as a normal dependency, not a copy in the repo. The user, 2026-12-24: *We should do normal dependencies where feasible.* The story runs last and reloads the runner, so that the packages can be reinstalled before other work goes on.

## The change

The module `scripts/hooks/shell-read.mjs`, with `readCommand(text)` and the helpers of the idea's Sketch, over the parser of `unbash`. Where the Sketch says *no imports*, the decision above replaces it. Each hook asks the module for commands and splits no text of its own, and the three open items are fixed by it. The rule each hook applies stays its own.

**What was tried,** 2026-12-24, on `unbash` 6.0.6, offline and outside the repo: it loads in about 10 ms, finds the `pgrep x` in both forms of the `kill` item, and reads `npm run foo` in a commit message as text. Of the 211,154 different Bash commands in the runner's session transcripts it could not parse 32. Those show only that it parses them, not that it reads each one rightly. It knows no zsh, and some of the 32 are zsh's own (`for f (a b)`); the runner's sessions run zsh.

**A command it can't read.** `parse` reports errors in its result and does not throw. The hooks that guard releases and the runner (`deny-release`, `deny-run-queue`, `grant-run-queue`) refuse such a command and say why. Every other hook lets it through.

**The package is missing.** The runner installs it in the main checkout at the reload after this story's merge (`reload-installs-packages`). Until then, and whenever an install fails, the main checkout has the hooks and not the parser. An import at the top of a hook then ends it with exit 1, which blocks nothing, since `failClosed` never runs (run on 2026-12-24). So:

- the package is imported inside `failClosed`, and only when the call is a Bash call, so that edits and the user's own messages, grants among them, work without it;
- a hook that can't load it blocks the command and names the fix, `npm ci`;
- `npm ci` alone, the whole command and nothing else, passes without the parser, but only where `node_modules` is not a link. Otherwise no session could make the fix. Through a link, `npm ci` empties the main checkout's packages for every worktree (run on 2026-12-24 in a scratch folder), so there the hook blocks it and says to run it in the main checkout.

**Between the merge and the reload,** the optimize step starts an agent whose worktree has the new hooks and finds no parser, so the phase owner checks that it gets through: with its own `npm ci`, or with one the runner runs before it.

**Who reinstalls the main checkout.** The reload does, by `reload-installs-packages`, which lands first. This story's owner sets no command at reload.

**Files:** `package.json`, `package-lock.json`, `scripts/hooks/deny-run-queue.mjs`, `scripts/hooks/grant-run-queue.mjs`, `scripts/hooks/deny-stdin-read.mjs`, `scripts/hooks/procedure-at-edit.mjs`, `scripts/hooks/deny-pattern-kill.mjs`, `scripts/hooks/deny-release.mjs`, `scripts/hooks/inject-run-story-session.mjs`, `scripts/hooks/context-threshold.mjs`, `scripts/hooks/guard-long-output.mjs`, `scripts/hooks/nudge-read-before-edit.mjs`, `scripts/hooks/deny-prettier.mjs`, `scripts/hooks/guard-worktree-cd.mjs`, `scripts/hooks/count-calls.mjs`, `scripts/hooks/guard-wait-loop.mjs`, `scripts/lib/ledger-probe.ts`

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason
- One module reads a command for every hook under **Files:**, and none of them splits a command's text itself
- The reader has one table of commands as its test, taken from the hooks' tests and from the idea's items
- Each hook's test file passes with no case removed or changed, and has a new case for each open item that is its own
- Every hook, before and after the change, runs over the Bash commands of this machine's session transcripts. The cluster's commit names each command whose verdict changed. One that is now denied is what an open item asks for, and one that is now allowed was denied only for a word in quoted text or in a heredoc's body
- The token report of one recorded story is compared before and after, and the cluster's commit names each number that moved
- `unbash` is a dependency in `package.json` at an exact version
- With the package missing, a test shows each hook that needs it blocking a Bash command with `npm ci` named as the fix, letting `npm ci` alone through except where `node_modules` is a link, and letting an edit and a user's message through
- A command the parser reports an error for is refused by the hooks that guard releases and the runner, and passed by the others, each with a test
- `agent-guards` names this story in its `after`, or has landed
- `npm test`
- `npm run verify -- --changed`
