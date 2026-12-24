---
{
  "epic": null,
  "after": [
    "hook-shell-reader"
  ],
  "related": [
    "agent-guards"
  ],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "tooling",
    "workflow"
  ]
}
---
Written at the user's request of 2026-12-24. The 13 hooks that judge a Bash command run as one program, and a hook file that can't load blocks the call instead of letting it through.

**Design authority:** none; no form gains, loses or changes a reading.

## Problem

**Each Bash call starts 13 programs.** `.claude/settings.json` wires 13 hooks on `Bash`, each a Node process that reads the same input and the same command. Measured on 2026-12-24, each alone, the best of three:

| | Processor time | Wait |
|---|---|---|
| 12 of the hooks, each | 107 to 132 ms | 55 to 73 ms to load |
| `grant-run-queue`, which loads the runner's own argument parser | 418 ms | 185 ms to load |
| All 13, as today | about 1.8 s in total | that of the slowest |
| All 13 loaded in one process | about 0.4 s | about 0.3 s |

So one program saves about three quarters of the work, which counts with two stories and their workers running commands at once. It shortens the wait only if it doesn't load `grant-run-queue`'s libraries, or any other hook's, for a command that has no use for them. After `hook-shell-reader` each of the 13 would also load the parser and parse the command again.

**A broken hook file turns its guard off.** `failClosed` blocks the call when a hook's body throws. It never runs when the file itself can't load: a merge marker, a syntax error, or a missing import at the top. Node then exits 1, and Claude Code lets the call through. Both the merge marker and the missing import were run on 2026-12-24 and exit 1.

## Goals

- A Bash call starts one hook program, which reads and parses the command once.
- A guard is never off without anyone being told, whatever is wrong with its file.
- Every rule decides as it does today.

## Design

### One program for Bash

`scripts/hooks/bash.mjs` is the one command wired on `Bash` before the call. Each present hook stays its own file with its own rule and its own test, and exports a function that takes the input and the command as `readCommand` gives it, and returns a refusal, added context, a changed input or nothing. The program joins the answers the way Claude Code joins them today:

- Any refusal refuses the call, and every refusal's reason is shown.
- Added context is joined, in the order the hooks are wired today. The joined text stays under the harness's limit that `CONTEXT_CAP` guards.
- A changed input (`inject-run-story-session`) counts only when nothing refuses.
- A rule that throws refuses the call, naming that rule, and the others still answer.
- The fire log keeps each rule's own name.

A rule loads its heavy libraries only once the command needs them. `grant-run-queue`, `deny-run-queue` and `procedure-at-edit` also run on other events, and work there as they do now.

### A file that can't load

Every hook in `.claude/settings.json`, on every event, starts through one small launcher that has no import but Node's own and loads the hook inside a `try`. When the load fails it blocks as a crash does (exit 2), naming the file and the error.

That alone would lock an agent out of the repair. The run merger settles conflicts, so it can meet a merge marker in a hook of its own worktree, and then every call it makes would be blocked. So while a hook can't load, `Edit` and `Write` on a file under `scripts/hooks/` pass, and the reason says to fix the named file with them. This opens nothing new: a session may edit those files today.

### Beside `agent-guards`

`agent-guards` splits every hook into a pure policy and a shim for each agent runtime. The functions above are those policies for Bash, and the launcher is Claude Code's shim, so it has less to do after this story.

**Files:** `.claude/settings.json`, `scripts/hooks/bash.mjs`, the launcher, every hook under `scripts/hooks/` that is wired on `Bash`, `scripts/hooks/fail-closed.mjs`, `docs/meta/code-layout.md`, each with its test

## Definition of Done

- `.claude/settings.json` wires one command on `Bash` before the call, and a test fails when a hook is wired without the launcher
- Each hook's test file passes with no case removed or changed in what it expects
- The Bash commands of this machine's session transcripts run through the 13 hooks as they were and through the one program, and the commit names each command whose answer changed. None changes unless the commit says why
- A test puts a merge marker, a syntax error and a missing import in a hook, and each blocks the call with the file named, while an `Edit` of that file passes
- A test shows a rule that throws refusing the call with its own name, and a second rule's refusal shown beside it
- The commit gives the processor time and the wait of one Bash call before and after, measured the same way. Processor time falls by at least half, and the wait is no longer than today's
- `agent-guards` names this story in its `after`, or has landed
- `npm test`
- `npm run verify -- --changed`
