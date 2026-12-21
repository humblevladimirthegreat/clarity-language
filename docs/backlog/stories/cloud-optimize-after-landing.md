---
{
  "epic": "max-cloud.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
Part 3 (`max-cloud.md#part-3-tips-applied-locally-after-landing`): a cloud session skips the optimize, the watcher runs the plain launcher once a landing has pushed `main`, and the in-place optimize takes the launcher's lock, so no two appliers work at once. It runs at `xhigh` because it changes the runner's end steps and a lock, which are on the always-review list.

## Definition of Done

- A cloud session runs its retro, or the retro gate's skip, and no optimize, and the watcher lands a story at `finishing` once its retro is recorded; tests prove both.
- After a landing has pushed `main`, the watcher runs `npm run optimize -- <id>`, with its output in `tmp/logs/queue/optimize-<id>.log`, and records the step under `spent` in the story's record; tests prove it.
- A story whose retro the gate skipped gets no optimize, and a launcher that fails is logged and changes nothing else; tests prove each.
- `npm run optimize -- --in-place` takes `tmp/state/optimize.lock` in the main checkout as the launcher does; a test proves that a second applier waits for the first.
- `cloud-runs.md` (*In the session*, *The watcher and the landing*), `queues.md#retro-and-optimize` and `optimizations.md#launcher` describe the new steps.
