---
{
  "epic": "hygiene.md",
  "after": [
    "hygiene-split-conducting-backlog-tables"
  ],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow"
  ],
  "kind": "other",
  "audit": "review"
}
---
Reword the sentences the `meta-content` rules flag on the six pages about the runner: durations the code owns, printed lines quoted in full, and runs of words two pages share.

It is `other`, not `meta-doc`, because these are procedure pages, and because some findings may be ones the check gets wrong (step 3).

**Findings:**

- ``meta-content: docs/meta/procedures/cloud-runs.md:99: restated: the runner's room is `parallel` less the stories in its slots and the (13 words, also at docs/meta/procedures/slots.md:16)``
- `meta-content: docs/meta/procedures/cloud-runs.md:99: tool-output: run-story: <id>'s claim leaves no room under parallel <n>, so the runner starts no story until there is room again; the stories under way run on: <ids> (log prefix of run-story)`
- `meta-content: docs/meta/procedures/cloud-runs.md:108: history: 2026-12-21 (date)`
- `meta-content: docs/meta/procedures/driver-session.md:16: history: 10 minutes (duration)`
- `meta-content: docs/meta/procedures/driver-session.md:20: tool-output: run-queue: <id> waits in its slot for the driver session: <why>; <what> launches once its heartbeat is fresh (log prefix of run-queue)`
- `meta-content: docs/meta/procedures/driver-session.md:26: history: 2 seconds (duration)`
- `meta-content: docs/meta/procedures/driver-session.md:26: history: 50 minutes (duration)`
- `meta-content: docs/meta/procedures/driver-session.md:31: tool-output: launch-driver: no request in 50 min; run wait again (log prefix of launch-driver)`
- `meta-content: docs/meta/procedures/driver-session.md:34: history: 2 minutes (duration)`
- `meta-content: docs/meta/procedures/driver-session.md:34: tool-output: launch-driver: the runner is not running; end the session once no agent you started is running (log prefix of launch-driver)`
- `meta-content: docs/meta/procedures/driver-session.md:35: tool-output: launch-driver: no request in 50 min; the runner is not running; end the session once no agent you started is running (log prefix of launch-driver)`
- `meta-content: docs/meta/procedures/driver-session.md:37: history: 2 minutes (duration)`
- `meta-content: docs/meta/procedures/driver-session.md:37: history: 2 minutes (duration)`
- `meta-content: docs/meta/procedures/driver-session.md:37: history: 2 minutes (duration)`
- `meta-content: docs/meta/procedures/driver-session.md:37: history: 52 minutes (duration)`
- `meta-content: docs/meta/procedures/driver-session.md:53: history: 10 minutes (duration)`
- `meta-content: docs/meta/procedures/driver-session.md:53: history: 10 minutes (duration)`
- ``meta-content: docs/meta/procedures/queues.md:8: restated: `use-runner-ui` start the runner ui or drive the runner from its page (12 words, also at docs/meta/procedures/runner-ui.md:7)``
- ``meta-content: docs/meta/procedures/queues.md:13: restated: `handle-stop` resume after a recorded stop or work out what a stop asks of the user then (17 words, also at docs/meta/procedures/stops.md:7)``
- `meta-content: docs/meta/procedures/queues.md:44: history: 10 minutes (duration)`
- `meta-content: docs/meta/procedures/queues.md:44: history: 2 s (duration)`
- ``meta-content: docs/meta/procedures/queues.md:59: restated: on `main` with `autoReload` on or a store version `main` holds above the runner's (14 words, also at docs/meta/procedures/slots.md:50)``
- `meta-content: docs/meta/procedures/queues.md:67: tool-output: run-queue: idle: <reason> (log prefix of run-queue)`
- `meta-content: docs/meta/procedures/queues.md:69: tool-output: run-queue: <id> waits in its slot <reason>: <line> (log prefix of run-queue)`
- ``meta-content: docs/meta/procedures/queues.md:88: restated: reads `P2, pausing now` while its slot still runs and `paused in P2 (now)` once it holds (12 words, also at docs/meta/procedures/stops.md:57)``
- `meta-content: docs/meta/procedures/queues.md:136: history: 300k (token count)`
- `meta-content: docs/meta/procedures/queues.md:154: tool-output: run-queue: parallel N; the runner ends at once the steps of the stories it owes: … (log prefix of run-queue)`
- ``meta-content: docs/meta/procedures/queues.md:197: restated: reports `HANDOFF` is the phase whose number would pass `phaseCap` not launched (12 words, also at docs/meta/procedures/runs.md:112)``
- `meta-content: docs/meta/procedures/queues.md:269: tool-output: run-queue: <id> waits in its slot for the ceiling: the 7-day window is at <n>%, ceiling <m>%: phase <p> starts once the window is below the ceiling (log prefix of run-queue)`
- `meta-content: docs/meta/procedures/queues.md:288: tool-output: run-queue: <id>: <test> passed on a rerun; not the branch's (log prefix of run-queue)`
- ``meta-content: docs/meta/procedures/runner-ui.md:7: restated: `use-runner-ui` start the runner ui or drive the runner from its page (12 words, also at docs/meta/procedures/queues.md:8)``
- `meta-content: docs/meta/procedures/runner-ui.md:61: history: 15 minutes (duration)`
- `meta-content: docs/meta/procedures/runner-ui.md:75: history: 2026-12-19 (date)`
- ``meta-content: docs/meta/procedures/slots.md:16: restated: the runner's room is `parallel` less the stories in its slots and the (13 words, also at docs/meta/procedures/cloud-runs.md:99)``
- `meta-content: docs/meta/procedures/slots.md:18: tool-output: run-queue: parallel N, lowered with now: <ids> ends its step at once and gives up its slot, a phase going on as its rest (log prefix of run-queue)`
- ``meta-content: docs/meta/procedures/slots.md:50: restated: on `main` with `autoReload` on or a store version `main` holds above the runner's (14 words, also at docs/meta/procedures/queues.md:59)``
- `meta-content: docs/meta/procedures/slots.md:57: history: 24 hours (duration)`
- `meta-content: docs/meta/procedures/slots.md:57: history: 24 hours (duration)`
- `meta-content: docs/meta/procedures/slots.md:57: history: 24h (duration)`
- `meta-content: docs/meta/procedures/slots.md:57: history: 30 seconds (duration)`
- ``meta-content: docs/meta/procedures/stops.md:7: restated: `handle-stop` resume after a recorded stop or work out what a stop asks of the user then (17 words, also at docs/meta/procedures/queues.md:13)``
- `meta-content: docs/meta/procedures/stops.md:20: tool-output: run-queue: <id> waits in its slot for the driver session: phase <p> was given up on the driver session's side (<conduct line>); it goes on as its rest once a driver session is there (log prefix of run-queue)`
- `meta-content: docs/meta/procedures/stops.md:29: history: 15 seconds (duration)`
- `meta-content: docs/meta/procedures/stops.md:43: history: 10 minutes (duration)`
- `meta-content: docs/meta/procedures/stops.md:53: history: 15 seconds (duration)`
- `meta-content: docs/meta/procedures/stops.md:53: tool-output: run-queue: <id> is paused now, by <by> at <at>: its phase under way ends at once (log prefix of run-queue)`
- ``meta-content: docs/meta/procedures/stops.md:57: restated: reads `P2, pausing now` while its slot still runs and `paused in P2 (now)` once it holds (12 words, also at docs/meta/procedures/queues.md:88)``
- `meta-content: docs/meta/procedures/stops.md:57: tool-output: run-queue: <id> is paused now, by <by> at <at>: it holds at phase P (rest), its slot freed, with no stop recorded; … (log prefix of run-queue)`
- `meta-content: docs/meta/procedures/stops.md:117: restated: a section that departs from the shape parks nothing the runner stops the story with the check's reasons (18 words, also at docs/meta/procedures/runs.md:95)`

**The change.** No rule is added and none dropped. Lines are this refill's; the story this one waits on rewrites links in these pages.

1. **Durations.** Name the constant that holds the value, in backticks, or say it in words when the number does not change what the reader does.
   - `driver-session.md:16`, `:53`: `HEARTBEAT_STALE_MS` (`scripts/lib/launch-requests.ts`), and at 53 the claim's own limit by the constant the code reads there. `:26`: `POLL_MS` (same file) and `WAIT_MINUTES` (`scripts/launch-driver.ts`). `:34`, `:37`: `RUNNER_GONE_MS` (`scripts/launch-driver.ts`); line 37's sum of the two need not be printed.
   - `queues.md:44`: `GRANT_TTL_MS` and `LAUNCHER_POLL_MS` (`scripts/lib/run-queue-grant.ts`). `:136`: say the unit without the example.
   - `stops.md:29`, `:53`: `STOP_POLL_MS` (`scripts/lib/run-queue-stop-now.ts`), which line 29 names already. `:43`: `CANCEL_WAIT_MS` (`scripts/lib/launch-requests.ts`).
   - `runner-ui.md:61`: `QUIET_MS` (`scripts/lib/live-stats.ts`). `:75`: a measurement with its date; keep the conclusion it supports and cut the date and the figures.
   - `slots.md:57`: the window and the sampling step by the constants the code holds, or *the last day*. The quoted example line goes with step 2.
   - `cloud-runs.md:108`: state what the proxy takes as a rule, without the date and the probe.
2. **Printed lines.** Where a page quotes a log line in full, say what the line tells the reader, as `--help` or the log itself gives the words: `queues.md:67`, `:69`, `:154`, `:269`, `:288`, `slots.md:18`, `stops.md:20`, `:53`, `:57`, `cloud-runs.md:99`, `driver-session.md:20`.
3. **The driver's table**, `driver-session.md:31`, `:34`, `:35`: the driver session picks its next step by the exact line `launch-driver` prints, so the words are the content. Keep them, and add an entry for each to `CONTENT_ALLOW` (`scripts/lib/meta-docs-content.ts`) with that reason.
4. **Shared words.** One page keeps the sentence and the other says it shorter, with a link:
   - `queues.md:59` keeps *A pending reload…*; `slots.md:50` links to it.
   - `stops.md:57` keeps the two stage words of a pause now; `queues.md:88` links to it.
   - `slots.md:16` keeps what the runner's room is; `cloud-runs.md:99` links to it.
   - `queues.md:197` and `stops.md:117` each share a run with `runs.md` (`:112`, `:95`): reword these two sides and leave `runs.md` alone.
   - `queues.md:8`, `:13` share their task rows with `runner-ui.md:7` and `stops.md:7`, since a task tagged on two pages has a row on each. Shorten the row on `queues.md` to what its own sections serve.

**Files:** `docs/meta/procedures/queues.md`, `docs/meta/procedures/driver-session.md`, `docs/meta/procedures/stops.md`, `docs/meta/procedures/slots.md`, `docs/meta/procedures/runner-ui.md`, `docs/meta/procedures/cloud-runs.md`, `scripts/lib/meta-docs-content.ts`

## Definition of Done

- `npm run -s hygiene -- --check meta-content` lists none of the story's pages.
- `npm run lint:meta-docs` passes.
- `npm test -- scripts/lib/meta-docs-content.test.ts` passes.
- `npm run verify -- --changed` passes, run once, last.
