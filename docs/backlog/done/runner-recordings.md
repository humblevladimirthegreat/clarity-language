---
{
  "epic": "separate-runner.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": false
}
---
Builds `separate-runner.md#recordings`: what the runner does today, written down as events and acts, before `runner-state-table` rewrites how it decides. A recording made after that would only show that the new code agrees with itself.

It can't run in the cloud, since the real runs are in this machine's store.

## Definition of Done

- One schema describes a recording as `separate-runner.md#recordings` does, and a page under `docs/meta/` explains the format to someone who has never seen the runner's code. No recording names a TypeScript type, function or file.
- The runner's test world can write a recording of a scene, and a replay feeds a recording's events to the runner and compares the acts, naming the first that differs.
- The recordings from test scenes cover each step of `queues.md#the-loop`, each kind of stop and park in `stops.md`, a cut, a pause and an abort with and without `now`, a reload, and a restart in each step of a phase and of the merge. The page lists what none covers, with the reason.
- Real runs from this clone's store are recorded too, chosen to include a parked story, a story that was stopped and resumed, a refill and one with a conflict at its merge. They hold no prompt, transcript, code or personal detail, and a test checks each for that.
- Every recording replays against today's runner. One that shows a known fault is marked with what should have happened.
- The replay runs in `npm test` within the per-test budget, and starts no process.
- `npm run verify -- --changed` passes.
