---
{
  "epic": null,
  "after": [],
  "related": [
    "hook-shell-reader"
  ],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "reload": true,
  "cloud": false,
  "areas": [
    "workflow",
    "tooling"
  ]
}
---
Written at the user's request of 2026-12-24. The runner brings the main checkout's packages in step when it reloads, as it does at a launch, and an agent can set a command for the next reload from the command line.

**Design authority:** none; no form gains, loses or changes a reading.

## Problem

**A reload leaves the packages stale.** The runner checks the main checkout's `node_modules` against `package-lock.json` at a launch and at `--resume` only ([dependency sync](../../meta/procedures/queues.md#dependency-sync)). A story that adds a package lands its code and its lockfile, the runner reloads, and the package is still missing. The runner's log has a *cannot find* error for each of `zod`, `yaml` and `d3-hierarchy`. When the runner's own code imports the new package, the new child can't even start, and the run ends. `hook-shell-reader` makes it worse: its hooks need a package on every Bash call.

The stated reason for the rule is that `npm ci` during a run takes the packages from every linked worktree in mid-phase. At a reload that no longer holds for the runner's own stories, since each slot has ended at a phase boundary.

**Only the user can set the command at reload.** The runner UI sets one shell command that the launcher runs once between the old child and the new (`scripts/lib/reload-command.ts`). `deny-run-queue.mjs` keeps every session from it. The page is served on the user's own machine only, so while the user is away nobody can set it. The user, 2026-12-24: *The reload command should be settable from command line by agents so add that somewhere.*

The command there today also has two limits that matter once several agents may set one. There is room for one command, so a second replaces the first. And it runs at the first reload of any cause: the runner reloaded about 15 times between the mornings of 2026-12-23 and 2026-12-24, so a command meant for one story's merge is most likely used up by another's.

## Goals

- After any reload, the main checkout has the packages its lockfile names, with nobody asked.
- An agent sets a command for a reload with one command line, and can tie it to a story's merge.
- The user sees every waiting command, who set it and why, and can take any of them back.
- What only the user may do, such as a release or stopping the runner, can't be reached through a command at reload.

## Design

### The packages at a reload

The child does it as its last act before it exits for a reload, once every slot has ended and while it still holds the lock. It calls the launch's own check (`launchSync`), so nothing happens when the packages are in step. Two reasons for the old child and not the launcher or the new child:

- The launcher keeps its launch code until the user launches again by hand, so a change there would do nothing for the run under way.
- The new child can't start when its own code needs the missing package.

`npm ci` took 7 to 11 s in five of the last six runs in the log and 111 s in the other. A failed one has already removed the packages, so the child tries once more. If that fails too, the run ends with the reason and the log's path, as a refused launch does.

A session's worktree outside the runner that links to the main checkout's packages loses them for those seconds, as it does at a launch today. The log line names the session builds under way.

### Setting a command from the command line

`npm run run-queue -- --at-reload "<command>" --reason "<why>" [--after <story>]`, from any checkout of the clone:

- **Several may wait.** Each has a number, its command, its writer (the user, or the session's id), its reason, and the story it waits for, if any. They run in the order set, each once.
- **`--after <story>`** holds the command until the first reload after that story has merged. Without it, it runs at the next reload.
- **`--at-reload-remove <n>`** takes one back. An agent may take back only what its own session set, the user any.
- **`--status` and the runner UI** list what waits, with writer and reason. The page's one command stays as it is, in its own file, so the launcher already running still reads it.
- **When they run:** in the old child, after the packages are in step. So they too work with no launch by hand. Each has 30 minutes. One that fails or runs out of time is logged with its writer, and the reload goes on.

Setting a command asks for no reload.

### What an agent's command may hold

The command runs outside the session that set it, so no hook sees it run. Two rules keep what the hooks keep today:

- **The same refusals.** `--at-reload` puts an agent's command through every hook that denies a Bash command, by their own functions, and refuses it with the hook's reason. So `npm run release`, a call that starts or stops the runner and a grant are refused as they are in a session.
- **It stays an agent's command.** It runs with `CLAUDECODE` set, so the backlog's store takes what it writes as an agent's and never as the user's.

`deny-run-queue.mjs` lets a call through whose only flags are those above, as the whole command. It goes on denying a direct write to either file, so that the command line is the one way in.

**Files:** `scripts/run-queue.ts`, `scripts/lib/run-queue-args.ts`, `scripts/lib/reload-command.ts`, `scripts/lib/node-modules-sync.ts`, `scripts/lib/runner-status.ts`, `scripts/runner-ui/`, `scripts/hooks/deny-run-queue.mjs`, `docs/meta/procedures/queues.md`, `docs/meta/procedures/runner-ui.md`, each with its test

## Definition of Done

- A test reloads a runner whose lockfile gained a package, and the new child starts with the package installed; one with packages in step runs no `npm ci`
- A test shows a failed `npm ci` at a reload tried once more, and the run ended with the reason when it fails again
- An agent session can set, list and take back a command at reload from the main checkout and from a worktree, with a test for each
- A test shows a command set with `--after` left waiting at a reload before that story merges, and run once at the first one after
- A test shows two waiting commands run in order, and a failed one not stopping the reload
- A test shows an agent's `npm run release`, `npm run run-queue -- --stop` and a grant refused as commands at reload, each with its hook's reason
- A test shows an agent refused when it takes back a command that the user or another session set
- `--status` and the runner UI show each waiting command with its writer and reason
- `queues.md#dependency-sync`, `queues.md#reload` and `runner-ui.md` state the new rules, and no page says that a reload does not check the packages or that only the user's machine sets a command
- `npm test`
- `npm run verify -- --changed`
