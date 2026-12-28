# Driver session (editors)

How the interactive session that starts the runner's agents under the session transport is opened, what it does at each turn, and what becomes of a launch request. The runner that asks it is [queues.md](queues.md)'s.

| Task | Load it with `npm run -s procedure -- driver-session <task>` when you |
|------|------|
| `drive-sessions` | open or run the driver session of the session transport, or work out why a launch through it failed; then `npm run -s procedure -- stops drive-sessions` |

## The driver session
<!-- when: task=drive-sessions; edits=runner/src/launch-driver.ts, runner/src/lib/launch-requests.ts, runner/src/lib/launch-cost.ts, runner/src/lib/agent-tree.ts, runner/src/hooks/launch-of.mjs; runs=launch-driver -->

Under the [run key](queues.md#run-keys) `transport` `session`, the runner starts none of its agents as a `claude -p` process. Each phase owner, run merger, auditor, retro and optimization applier runs as a subagent of one interactive Claude Code session instead, the **driver session**, which only starts the agents the runner asks for and says when each has ended; every decision stays in the runner. The runner asks with a **launch request**, a file in the main checkout's `tmp/state/queues/launches/` that holds what a `-p` launch's flags and environment carry (`runner/src/lib/launch-requests.ts` lists its fields), with the agent's whole prompt in a file beside it (`<request>.prompt.md`): `npm run conduct` writes one for a phase owner and `runAgent` (`runner/src/lib/run-queue-procs.ts`) one for each other agent, and each waits for its response.

### Opening the driver session

The user opens the driver session in the main checkout, in auto mode, with the unit worktrees' folder added (`claude --permission-mode auto --add-dir tmp/worktrees`), and asks it to drive the runner by this page, whenever the runner has work under `transport` `session`, the default. Each wait beats the driver's **heartbeat** (`tmp/state/queues/launches/driver.json`); a heartbeat missing or older than `HEARTBEAT_STALE_MS` (`runner/src/lib/launch-requests.ts`) means no driver is there. The runner looks for one only before it launches an agent: a phase owner, a fix, the run merger, the retro, the optimization applier or the auditor. A start, a resume and a reload neither wait for a heartbeat nor need one, and a rebase or a merge that needs no agent runs with no driver. The runner's agent files ask for the 1-hour prompt cache (`experimental.cacheTtl: 1h`); when a version of Claude Code ignores it, the user sets `CLAUDE_CODE_SUBAGENT_PROMPT_CACHE_TTL=1h` in the driver session's environment, never the `subagentPromptCacheTtl` setting, which would reach every session's leaves. On usage credits every request gets the 5-minute cache. The driver session loads `AGENTS.md` as every session does, and has to: one started with `CLAUDE_CODE_DISABLE_CLAUDE_MDS=1` passes none to its subagents either, so the phase owners and run mergers, which work by it, would run without it.

### No driver at a launch

The runner writes no request while no driver is there. The story [waits in its slot](queues.md#idling) with nothing recorded: the log says once what the launch waits for, `--status` and the slot's card show `waiting for the driver session`, and the launch goes out at the first poll that finds a fresh heartbeat.

### The driver's loop {#the-drivers-loop}

The driver session reads no report, handoff or diff, and edits nothing:

1. It runs `npm run -s launch-driver -- wait` in the background, and keeps one running at all times, since each poll beats the heartbeat, every `POLL_MS` (`runner/src/lib/launch-requests.ts`). A wait returns on a request or a cancel, or with none after `WAIT_MINUTES` (`runner/src/launch-driver.ts`), so each driver turn falls inside the 1-hour prompt cache and well under the two hours after which a session's Bash call is killed. At each poll it reads whether the runner is alive (`isRunning` in `runner/src/lib/runner-lock.ts`), its stories in slots from the lock, and `transport` from the settings, and its line says what the driver does next, so the driver counts nothing itself: it runs the wait again unless the line says to end the session, and then ends the session, telling the user in one line, once none of the agents it started is running.

   | What the wait saw | Its line | The driver |
   |---|---|---|
   | A request or a cancel | the request (step 2) or the cancel (step 4) | launches or stops the agent, then waits again |
   | No request, the runner alive under `session`, a story in a slot at some poll | `launch-driver: no request in 50 min; run wait again` | waits again |
   | No request, the runner alive under `session` and idle all along, before the third such wait in a row | `…; the runner is idle (wait <n> of 3); run wait again` | waits again |
   | The third such idle wait in a row | `…; the runner has been idle for 3 waits; end the session once no agent you started is running` | ends the session, or waits on its agents first |
   | A runner it saw alive is gone, and stays gone for `RUNNER_GONE_MS` | `launch-driver: the runner is not running; end the session once no agent you started is running`, at once | the same |
   | No live runner during the whole wait, or one under `process` | `launch-driver: no request in 50 min; the runner is not running; end the session once no agent you started is running` | the same |

   `RUNNER_GONE_MS` (`runner/src/launch-driver.ts`) outlasts a reload's restart, so a reload ends no driver. A runner gone for less than that when `WAIT_MINUTES` is up makes the wait go on until it is back or has been gone that long, so a wait runs at most as long as the two together. The count of idle waits sits beside the heartbeat, in `driver-idle.json` (`idleWaits` in `runner/src/launch-driver.ts`). It goes back to `0` on a request or a cancel, on a wait that saw a story in a slot, on one that began with the heartbeat quiet (a new driver session), after the third idle wait, and at every other end. A wait is idle only when no poll saw a story in a slot; its transport is the last live poll's. Once the session has ended, the runner's next launch waits for a driver ([no driver at a launch](#no-driver-at-a-launch)), so the user opens one again when the runner has work.
2. On a request a wait prints, it starts the agent the request names with the Agent tool, in the background, with the request's agent as the agent type, its model, effort and description, and the one-line prompt the wait prints, word for word. That line names the request and points the agent to the prompt file, which the agent reads as its first step and the driver never opens. A request that names an agent to resume goes to that agent with `SendMessage` when this session started it, and otherwise to a fresh agent with the same line. It then starts the next wait and ends its turn.
3. On an agent's completion notice, it runs `npm run -s launch-driver -- done <request> --agent <id>`, with `--error <text>` when the notice says the agent failed.
4. On a cancel a wait prints, which comes before any new request when the runner ends a step at once ([a cut now, a pause now or an abort](stops.md#cutting-a-story)), it stops the agent it started for that request with the TaskStop tool, which stops the foreground leaf that agent waits on too, then runs the `done` line the cancel prints, `npm run -s launch-driver -- done <request> --agent <id> --error cancelled`, and starts the next wait. For an agent that had already finished, it runs one `done` only. The runner answers a request no driver has claimed yet itself.

   ```
   launch-driver: cancel <request>
     description: <description>
     stop: the agent this session started for <request>, with TaskStop
     then: npm run -s launch-driver -- done <request> --agent <its agent id> --error cancelled
   ```

Each of its turns ends in one line: `<request> launched; wait running` after a launch, `<request> done` after a `done`, `<request> cancelled` after a cancel. It says more only for a hand-back that is `PARKED`, giving its open decisions with their options (or its `- Blocked:` line), or that names a failed `quick` or `full` check, giving that line.

### The request's life {#the-requests-life}

A request the driver does not claim within `TAKE_LIMIT_MS` is taken back, and a claimed one fails when the driver's heartbeat goes quiet for `HEARTBEAT_STALE_MS` (both in `runner/src/lib/launch-requests.ts`). A launch given up any of these ways is the driver's fault, never the story's: `conduct` exits 3 on one, `runAgent` returns its reason, and `npm run optimize` exits 3 when its applier's launch was given up. The runner records no stop for it, and the story-stop breaker never counts it: the story waits in its slot for a driver, as with none at a launch, then runs the step again. A phase owner or its fix goes on as the phase's rest ([a phase ended partway](stops.md#an-ended-phase)); any other agent launches again from its start, the optimization applier through `npm run optimize` again, with one step's spend covering every try. `done` writes the agent's launch-log line ([sessions and costs](queues.md#sessions-and-costs)), then the response, which the runner reads before it removes the request's files.

### What differs from a `-p` launch {#session-and-process}

- The prompt the driver passes is one line: the request's id, in the sentence the hooks find it by in the transcript's head (`runner/src/hooks/launch-of.mjs`), and the prompt file to read. The file opens with the same sentence and `Driver worktree: <path>`, the agent's checkout; the rest is the prompt a `-p` launch gets. What a driver worktree asks is each runner agent file's **Driver worktree** rule: every Bash command starts with `cd <worktree> && ` (which `guard-worktree-cd.mjs` lets through for a phase owner), the agent waits in the foreground for what it starts, and its final message is a short hand-back, its report's first line and path (or the retro's tips file, the merger's outcome, the applier's result file, the auditor's result line), since the runner reads the files and only the driver sees the message.
- The request holds the owner's context threshold and `modelOverrides` (an object), which a `-p` launch sets as `PHASE_OWNER_CONTEXT` and `MODEL_OVERRIDES`: [the context hook](queues.md#the-context-hook), `count-calls.mjs` for the owner's leaves and `model-override.mjs` read them from it. The retro, auditor and applier run without `AGENTS.md` by their agent files' `omitClaudeMd`.
- An owner that is a subagent ends when its turn ends, so it waits for its leaves and checks in the foreground (`.claude/agents/phase-owner.md`, **Harness**).
- A hard stop ends the runner but not a subagent under way, which runs to its end, where its `done` still writes its line; the user stops it in the driver session. When the driver session ends, every subagent under way ends with it, and each of their launches fails once the heartbeat goes quiet, to run again as the request's life says.
- A resume of an agent the driver session did not start (one from before the driver was opened again) starts a fresh agent, and its line counts the new agent alone.
