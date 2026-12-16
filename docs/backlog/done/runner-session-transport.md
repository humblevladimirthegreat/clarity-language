---
{
  "epic": null,
  "after": [],
  "related": [
    "run-background-waits"
  ],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "areas": [
    "workflow",
    "tooling"
  ]
}
---
A second launch transport for the queue runner: the agents it starts run as subagents of an interactive Claude Code session (the **driver session**) instead of as `claude -p` processes. The runner keeps every decision it makes today.

**Design authority:** none (tooling). This story is the spec; `docs/meta/procedures/queues.md`, `runs.md` and `conducting.md` are changed to match it.

**Why `xhigh`:** the runner's launch path, its launch log and its stops are runner machinery on the always-review list, and the request handshake between the runner and the driver is a concurrency design.

## Problem

Every agent the runner starts is a top-level `claude -p` process:

- the phase owner, through `npm run conduct` (`claudeArgs` in `scripts/conduct.ts`, started from `scripts/lib/run-queue-procs.ts`);
- the run merger, the retro, the auditor and the optimization applier, through `runAgent` (`agentArgs` in `scripts/lib/run-queue-procs.ts`).

`-p` was chosen because a subagent wrote the 5-minute prompt cache, so a phase owner run as a subagent rewrote its whole context after every wait longer than five minutes. Claude Code 2.1.242 and later (2.1.347 is installed) can give subagents the 1-hour cache: the `subagentPromptCacheTtl` setting, the `CLAUDE_CODE_SUBAGENT_PROMPT_CACHE_TTL` environment variable, or `experimental.cacheTtl` in an agent file's frontmatter. Within plan usage, a subagent then keeps its cache as long as a top-level session does, with no keep-alive. On usage credits, every request gets the 5-minute cache anyway, main session included.

The cache was not the only thing `-p` gave the runner. The session transport must replace each of these:

1. **Cost.** `--output-format json` returns `total_cost_usd` and the session id. The launch log (`tmp/state/full-runs.jsonl`), each story's `spent`, the ceiling forecast, the run report, `run-stats`, `token-report` and the retro pack read them. A subagent reports no cost: its tokens are only in its transcript (`~/.claude/projects/<project>/<session>/subagents/agent-<id>.jsonl`, beside a `.meta.json`), and its leaves' tokens are in their own transcripts. A `PostToolUse` hook on the Agent tool sees only the subagent's last request.
2. **Environment.** `PHASE_OWNER_CONTEXT` (the context hook's threshold), `FABLE_OVERRIDE` (the Agent-tool hook's model swap) and `CLAUDE_CODE_DISABLE_CLAUDE_MDS` (AGENTS.md off for the retro, auditor and applier, `NO_AGENTS_MD` in `run-queue-procs.ts`) are set per process. A subagent shares the driver session's environment. The context hook ignores every call with an `agent_id` (`scripts/hooks/context-threshold.mjs`), so as written it never fires on an owner that is a subagent.
3. **Working folder.** Each `-p` process starts in its run worktree, with the unit worktrees' folder added (`--add-dir`). A subagent starts in the driver session's folder, and a `cd` does not carry over between its Bash calls. With `parallel` above 1, several owners work in different worktrees at once. `scripts/hooks/guard-worktree-cd.mjs` allows a bare `cd` into a worktree only for `WORKER_TYPES`.
4. **Waiting.** A `-p` owner starts leaves and long checks in the background, ends its turn, and is woken by the completion notice (`CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0`). A subagent's turn ending ends the subagent, so as a subagent the owner must wait in the foreground. A foreground Bash call stops at 10 minutes.
5. **Flags.** `--model`, `--effort`, `--permission-mode auto`, `--strict-mcp-config`, `--session-id` and `--resume` (the run merger's resume, the owner's `--rest`). The Agent tool takes a model and an effort; permission mode and MCP servers come from the driver session; a subagent is resumed with `SendMessage` to its agent id, and only from the session that started it.
6. **Isolation.** A crashed `-p` child is one failed launch. When the driver session dies, every subagent under way dies with it.

The runner itself must stay a process started from a terminal: a session's Bash call is killed after two hours (`scripts/hooks/deny-run-queue.mjs`), and the runner runs for days. Its slots, holds, footprints, gate, handoff check, merges, overload sampling, window and reloads stay in code. The Workflow tool cannot replace it, since a workflow script runs no shell command, and messages between local sessions have no documented format for a script to write.

## Goals

- The runner can start each of its agents as a subagent of a driver session, chosen by a run setting, with today's `claude -p` launch kept as the other value.
- A launch made through the driver records the same launch-log fields as a `-p` launch, so `run-stats` compares the two transports per phase.
- Nothing the runner decides moves into the driver session: the driver only starts the agents the runner asks for and reports back when they finish.

## Design

- **The setting.** A run key `transport`, `process` (today's launch) or `session`. Its default is decision 1. `--status` and the runner UI show it.
- **The request.** With `session`, where the runner would spawn `claude` (the phase launch and `runAgent`), it writes a launch request file under the main checkout's `tmp/state/queues/launches/` and waits for its response file. The request holds everything the `-p` flags and environment carry today: the role, the agent file, the story and phase, the prompt, the working folder, the folders to add, the model, the effort, the context threshold, `fableOverride`, the result or report path it expects, and, for a resume, the agent id to resume. A request that the driver does not take within a limit ends as a failed launch, which the loop already handles.
- **The driver command.** A script of its own, not `run-queue`, so `deny-run-queue.mjs` stays as it is: `wait` blocks until a request is open (or a timeout well under the two-hour Bash limit, after which the session issues it again), claims it, and prints it; `done <request> --agent <id>` writes the response. Each `wait` updates a heartbeat the runner reads, so a request is not given to a driver that is gone.
- **The driver procedure.** A section of `queues.md` with a task row of its own. The user starts the driver session in auto mode, then: the session runs `wait` in the background; on a request, it starts the named agent with the Agent tool in the background, at the request's model and effort, with the request's prompt; it ends its turn. On a completion notice, it runs `done`. On a request that names an agent to resume, it uses `SendMessage` to that agent when it started it, and otherwise a fresh agent with the request's rest prompt. It reads no report, handoff or diff.
- **Cost.** `done` reads the subagent's transcript and every transcript of the subagents it started, adds up their tokens by model, prices them as `token-report` does, and writes the launch-log line's end, cost, tokens and commits, as `recordEnd` does for a `-p` result. The line records `transport: "session"`, and the agent id where a `-p` line has the session id.
- **Environment by request.** Each of the three variables gets an equivalent that reaches the hooks through a file the request names, not the environment: the context hook acts on a call whose `agent_type` is `phase-owner`, with that owner's threshold, and still never on a leaf's; `FABLE_OVERRIDE` reaches the Agent-tool hook for that owner's leaves; the roles that run without AGENTS.md run as decision 2 says.
- **Working folder.** The request's prompt names the run worktree, and the owner's Bash calls run in it (`cd <worktree> && …`, `git -C`), with `guard-worktree-cd.mjs` letting a `phase-owner` subagent's `cd` through. The hooks that resolve paths against the session's folder (`procedure-at-edit.mjs`, the context hook's markers, `nudge-*`) resolve a run worktree's paths as they do in a `-p` owner that runs there. The unit worktrees' folder is one of the driver session's added folders.
- **Waiting in a subagent.** `phase-owner.md` and `conducting.md` say how an owner that is a subagent waits: it starts the leaves that run at once in the foreground, in one message, and runs each long check in the foreground, with the `--wait` pattern for a check that may pass the 10-minute cap. The `-p` owner keeps today's rules.
- **The cache.** Every agent the driver starts writes the 1-hour cache, set as decision 3 says.

## Definition of Done

- The run key `transport` takes `process` and `session`, with decision 1's default, and `--status`, the runner UI and the settings help name it.
- With `transport` `process`, every launch is as before: the tests of `conduct.ts`, `run-queue-procs.ts` and the runner pass unchanged in what they assert.
- With `transport` `session`, the phase launch and `runAgent` write a launch request holding every field the Design's request names, and wait for its response; a test covers a request answered, one never taken, and one whose driver heartbeat is stale.
- The driver command's `wait` and `done` exist with `--help`, each covered by a test, and `done` writes a launch-log line with the same fields a `-p` launch's line has, plus `transport`.
- `done`'s cost adds up the subagent's transcript and its own subagents' transcripts; a test on a fixture transcript pair checks the sum against `token-report`'s pricing.
- `run-stats` splits cost per phase by transport.
- The context hook warns a `phase-owner` subagent at its request's threshold and never a leaf; `FABLE_OVERRIDE`'s equivalent reaches the Agent-tool hook for a session owner's leaves; each is covered by a hook test.
- `guard-worktree-cd.mjs` lets a `phase-owner` subagent's `cd` into its run worktree through, with a test.
- The roles of `NO_AGENTS_MD` run as decision 2 says.
- The 1-hour subagent cache is set as decision 3 says.
- `queues.md` has the driver procedure as a task of its task table, and its settings, loop, phase owner, and sessions and costs sections name the session transport; `runs.md`'s Roles table and `conducting.md` say what changes for an owner that is a subagent; `.claude/agents/phase-owner.md` carries the waiting rule.
- **Dropped by the user's decision (2026-12-16), with no follow-up.** One story of the queue runs end to end with `transport` `session`, through its merge, and its phase lines in `tmp/state/full-runs.jsonl` carry `transport: "session"` and a cost; the handoff records the comparison with the same story kind's `-p` phases from `run-stats`.
- `npm run verify -- --since origin/main` reports no new error.

## Open decisions

1. **Default transport.** Which transport the runner uses when the setting is not set.
   - (a) `process`; the user sets `session` to use the driver.
   - (b) `session`; the runner waits for a driver session before it launches anything.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). The runner then keeps working unattended with no driver session open, and `run-stats` compares the two before the default changes.

   **User decision (2026-12-16):** (a). The runner then keeps working unattended with no driver session open, and `run-stats` compares the two before the default changes.

2. **The roles that run without AGENTS.md.** The retro, the auditor and the optimization applier run with AGENTS.md off today; a subagent cannot turn it off by environment.
   - (a) Run them as subagents through the driver like the rest, AGENTS.md loaded if Claude Code loads it into subagents.
   - (b) Keep these three on `claude -p` whatever `transport` says.

   **Class:** blocking, Process.
   **Recommendation (low):** (a). One transport for every role is simpler to run and to compare, and AGENTS.md is a small share of these agents' context.
   **Settled by:** whether a subagent loads AGENTS.md at all, and what it adds to a retro's cost; phase 1 can measure both on one retro.

   **User decision (2026-12-16):** (a). One transport for every role is simpler to run and to compare, and AGENTS.md is a small share of these agents' context.

3. **Where the 1-hour subagent cache is set.** A 1-hour cache write costs more than a 5-minute one, so it pays only for agents that wait more than five minutes between calls.
   - (a) `experimental.cacheTtl: 1h` in the frontmatter of the agent files the runner starts (`phase-owner`, `run-merger`, `retro`, `auditor`, `optimization-applier`); leaves keep the 5-minute cache.
   - (b) `subagentPromptCacheTtl: "1h"` in `.claude/settings.json`, for every subagent of every session.
   - (c) `CLAUDE_CODE_SUBAGENT_PROMPT_CACHE_TTL=1h` in the environment the driver session is started with.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It reaches exactly the agents that wait, and a leaf that waits long already runs its checks in the foreground; the frontmatter key is marked experimental, so the driver procedure names (c) as the fallback.

   **User decision (2026-12-16):** (a). It reaches exactly the agents that wait, and a leaf that waits long already runs its checks in the foreground; the frontmatter key is marked experimental, so the driver procedure names (c) as the fallback.
