---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [
    "agent-guards"
  ],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Has the runner UI refuse to start in its writing mode from a Claude Code session, whatever command line started it, so the hook that reads command text no longer has to know every spelling.

**Ideas:**

- `runner-guard-by-command-text.md`, *Guard the runner's start in the runner, not in the command text*:

  > `deny-run-queue.mjs` keeps an agent session from starting the runner or its UI by reading the Bash command's text: which word is a package manager, which flags take a value, which word runs a script, what a quoted `-c` string holds. Every shell, wrapper and launcher spells a start its own way, so each fix teaches the hook one more spelling and the next review finds more. Fixes of this shape:
  >
  > - `0d83c78e2` (`runner-ui-read-only` C3): package-manager flags and their values;
  > - `tooling-follow-ups-2026-12-20` C3: eleven starts (npm's `rum`/`urn`, wrapper and node value flags, `bun run`, `npx`/`exec` re-read, `yarn workspace`, `bash -c`);
  > - `tooling-follow-ups-2026-12-20` C8: `npx -c`, shell value flags, a manager's flag values before `exec`, `node -p`.
  >
  > The C8 leaf still names starts that pass: `npm exec -c "…"`, `bash --norc -c "…"`, a flag value before the script word of `npx`/`npm exec` (`-w x`), and a whole-quoted `"--call=…"`. Reading each lean-to-deny would deny lines that only name the script (`npx --no-install eslint scripts/runner-ui.ts`).

**State at the refill (2026-12-22):** half of it is done. The runner has refused such a start since `f4b674c7e` (2026-12-12), before the idea was written: `launchRefusal` (`scripts/lib/runner-lock.ts:650`) asks `settingsWriter`, which reads `CLAUDECODE`, and `scripts/run-queue.ts:1203` and the UI's Start (`scripts/lib/runner-launch.ts:57`) both call it.

**The UI has no such check.** `main()` in `scripts/runner-ui.ts:1033` reads no such variable. A writing UI that a session started would be refused only its Start and Resume. Its other controls (priorities, settings, stops) are sent as the writer `ui`, which the store accepts, so a session could change through it what the store refuses it directly.

Fed to the hook as text, all four starts the idea names still pass, for the runner and for the UI. So do `eval "…"`, `xargs`, `sudo`, `tmux new -d "…"`, `./node_modules/.bin/tsx scripts/runner-ui.ts` and a heredoc given to `bash`.

**Cases so far**, each teaching `scripts/hooks/deny-run-queue.mjs` more spellings:

- `0d83c78e2` (`runner-ui-read-only` C3): +32 −7, and 37 lines of tests
- `6c9a4c291` (`tooling-follow-ups-2026-12-20` C3): +161 −33, and 49 of tests
- `73ec3b5d8` (the same story, C8): +76 −25, and 35 of tests

**Cases still open:** the starts above.

**Open stories it would trim:** `agent-guards` asks that `npm run run-queue` refuse *by an environment marker every runtime adapter sets*, and does not name the UI. With one function behind both refusals, it changes one place.

## Open decisions

1. **The general change, or a spelling each time.** The hook decides from the text of a command, and every shell and launcher spells a start its own way.
   - (a) The UI refuses to start in its writing mode when `CLAUDECODE` is set, as the runner does. A start the hook misses is then refused by the program. One phase, and a small one.
   - (b) Carry on: teach the hook the spellings above, about a cluster, and again when the next review finds more.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). It closes the one way a session can change your settings and priorities unseen. Your own starts are not affected: neither a Cursor terminal nor the running UI has the variable set. A command you type with `!` inside Claude Code was not checked; if it carries the variable, the UI refuses it there, as the runner already does.

   **User decision (2026-12-23):** (a). It closes the one way a session can change your settings and priorities unseen. Your own starts are not affected: neither a Cursor terminal nor the running UI has the variable set. A command you type with `!` inside Claude Code was not checked; if it carries the variable, the UI refuses it there, as the runner already does.

2. **The hook afterwards.**
   - (a) Keep every rule it has, and add no new spelling for the runner or the UI from now on.
   - (b) Trim it and its tests to the common spellings.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). Five other hooks import its parser, and the one that keeps sessions from releasing the site relies on the same spellings, with no refusal behind it.

   **User decision (2026-12-23):** (a). Five other hooks import its parser, and the one that keeps sessions from releasing the site relies on the same spellings, with no refusal behind it.

## The change

Written for the recommended picks.

1. In `main()` of `scripts/runner-ui.ts` (line 1033), after `argsOf(flags)` and before anything is served: when the start is not `--read-only` and `settingsWriter()` (`scripts/lib/runner-settings-store.ts:19`) says `agent`, print *a Claude Code session does not start the runner UI but with --read-only; the user starts it* and exit 2. Reading it through `settingsWriter` keeps one place that decides who is asking.
2. Add exit code 2 and the rule to the spec's summary and `exits` (lines 943-986).
3. `scripts/runner-ui-process.test.ts:22` passes the whole environment on and starts the writing mode, so it would fail when a session runs it: drop `CLAUDECODE` from `ENV`. Add a test that a writing start with it set exits 2 and serves nothing, and one that `--read-only` still starts.
4. Say in `docs/meta/procedures/queues.md`, under *The runner UI*, that the program refuses too and that the hook takes no new spelling for either start.

Under 2 (b), cut `scripts/hooks/deny-run-queue.mjs` only where no other hook imports the function.

**Files:** `scripts/runner-ui.ts`, `scripts/runner-ui-process.test.ts`, `docs/meta/procedures/queues.md`.

## Definition of Done

- `npm test -- scripts/runner-ui-process.test.ts`, run from a session, with the two new tests
- `npm test`
- `npm run verify -- --changed`
