# runner-ui-live-stats: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 (preflight).
**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (activity, subagent's beside it, a lock wait in its place; the table module tested per row and after `cd … &&`): C1 (the table module), C3 (the readout), C4 (the slot's view). Open.
- D2 (last check, passed or failed, its age, a subagent's marked; tested): C3, C4. Open.
- D3 (`quiet for` after 15 minutes, not while a checkout holds or waits on a lock; tested): C3, C4. Open.
- D4 (context against the threshold, orange once warned; tested): C3, C4. Open.
- D5 (memory of the checkouts from the latest load sample, units by their owner records, `—` with no recent sample; tested from fixtures): C3, C4. Open.
- D6 (marker while a checkout waits on the heavy lock or a test slot, holders in its title, a dead ticket none; tested from fixtures): C3, C4. Open.
- D7 (the runner records a merge-lock wait in its lock and clears it on the take; the slot shows it; tested): C2 (the record), C3, C4. Open.
- D8 (the phase's heavy-lock and test-slot waits so far, nothing when both are zero; tested from a fixture log): C2 (the phase's start in the lock), C3, C4. Open.
- D9 (transcripts read from their tail, reused while the size stands; no git or process for these readouts): C3. Open.
- D10 (`queues.md#the-runner-ui` names the live readouts, in the same commit as the code): C4. Open.
- D11 (`npm run typecheck` and `npm run verify -- --changed` pass): every cluster; checked last in C4. Open.

- C1 (D1): landable.
- C2 (D7, D8): landable.
- C3 (D1, D2, D3, D4, D5, D6, D7, D8, D9): landable (the status route gains data the page does not show yet).
- C4 (D1, D2, D3, D4, D5, D6, D7, D8, D10, D11): landable.

Forecast: C1 ~15k, C2 ~45k, C3 ~60k, C4 ~50k with the owner's own context: one phase of the 300k threshold, no fixed phase (no grammar rows, one engine). The story's `size` 2 stands (the trigger is not met). No leaf: C2 is the only cluster sharing no file, and under the driver session a leaf blocks the owner, so it saves no time.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1: `scripts/lib/live-activity.ts` (new, browser-safe: no Node import), `scripts/lib/live-activity.test.ts` (new). Settles D1's table.
2. C2: `scripts/lib/runner-lock.ts`, `scripts/lib/runner-lock.test.ts`, `scripts/lib/run-queue-phases.ts` (the phase launch near `tr.begin`, ~line 97; the merge near `withMergeLock`, ~line 396), `scripts/lib/run-queue-deps.ts`, `scripts/lib/run-queue-world.ts` (the fake deps, ~line 557), `scripts/run-queue.ts` (the `queueDeps` call, ~line 1356; the `Deps` hooks, ~line 172), `scripts/run-story.ts` (the stub deps, ~line 280), `scripts/run-queue.test.ts`. Settles D7's record and D8's phase start.
3. C3: `scripts/lib/live-log.ts`, `scripts/lib/live-log.test.ts`, `scripts/lib/live-stats.ts` (new), `scripts/lib/live-stats.test.ts` (new), `scripts/lib/runner-api.ts` (`statusBodySchema`, ~line 127), `scripts/runner-ui.ts` (`status`/`read`, ~lines 463-526). Settles the server side of D1, D2, D3, D4, D5, D6, D7, D8 and D9.
4. C4: `scripts/runner-ui/cards.ts` (`slotCards`, ~line 155), `scripts/runner-ui/live-stats-view.ts` (new), `scripts/runner-ui/style.css`, `scripts/runner-ui-live.test.ts` (new), `docs/meta/procedures/queues.md` (`#the-runner-ui`, lines 53-88). Settles the slot's view, D10, D11.

## Open files

none.

## Facts

- Under the `session` transport the open line of `tmp/state/full-runs.jsonl` has `session` = the launch request id and `transport: "session"`; the agent's transcript is `<projects>/<dir>/<driver session>/subagents/agent-<agentId>.jsonl`, found by its head naming ``Your launch request is `<id>`.`` (`REQUEST_SENTENCE`, `scripts/hooks/launch-of.mjs`). A `-p` owner's is `<projects>/<dir>/<session>.jsonl`, its subagents under `<session>/subagents/`. Each subagent file has a `.meta.json` (`agentType`, `description`, `parentAgentId`).
- The context hook's threshold: a subagent owner's from its launch request's `contextThreshold`; a `-p` owner's from `PHASE_OWNER_CONTEXT`, which `conduct` sets from the settings' `contextThreshold`. Its marker: `markerPath(markerDir(root), key)` (`scripts/hooks/context-threshold.mjs`), root the run worktree and key the session id for a `-p` owner, root the driver's checkout (the main checkout) and key the agent id for a subagent owner. `contextTokens(readTail(file))` (`scripts/hooks/count-calls.mjs`) reads the context.
- Heavy-lock tickets: `wait-<asked>-<pid>.json` (`{ pid, asked, checkout, command }`) in the slots folder, `<main>/.git/heavy-slots/` and `<main>/.git/test-slots/` by default (`HEAVY_SLOTS_DIR`, `TEST_SLOTS_DIR`); holders `<n>.holder.json` beside `<n>.lock`. The run log `tmp/state/heavy-runs.jsonl` of the main checkout: `{ kind?: "test", checkout, command, asked, waitedMs, ranMs, exit, … }`, a line written when the run ends.
- Unit owner records: `unit-owner.json` in the unit worktree's git directory (`{ owner, lock }`, `owner` the run worktree); unit worktrees sit in `<main>/tmp/worktrees/<key>`, labelled `unit/<key>` in the load log's `checkoutKb`, a run worktree `run/<id>`.

## Decisions settled

1. **The phase's start in the runner lock.** The lock records no phase start (`stepAt` is for in-phase and end steps, and the owner's own session has no step), so C2 adds a `phase-at <id> <ISO time>` line, written when a phase that is not a rest starts, kept through its rest, gate and fix, dropped when the story leaves the slots. Class: autonomous (code shape: a new lock line, no format other code relies on changes). Reason: the story names the lock as the phase start's source.
2. **Finding a session-transport owner's transcript.** The **Live log** fold finds only `<session>.jsonl`, so a session-transport owner shows no transcript; C3 finds the agent by its launch request (the fact above), cached once found, and the fold gains it too. Class: autonomous (following the design: the story asks for either transport).
3. **The context threshold of a `-p` owner.** Read from the settings' `contextThreshold` (the hook's default with none), a subagent owner's from its request. Class: autonomous (code shape).
