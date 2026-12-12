---
{
  "epic": "lean-tests.md",
  "after": [
    "lean-tests-git-mocks"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "areas": [
    "tooling",
    "workflow",
    "engine"
  ]
}
---
Test locks, waits, timeouts and polls under mocked timers: `lean-tests.md#clock-mocks`.

## Definition of Done

- Each module in `lean-tests.md#clock-mocks` is tested under `node:test`'s mocked timers and a mocked lock or process, with an injected clock where the source read the clock or slept, and keeps one test with real processes.
- No test of those modules sleeps or waits on a real timer, but each module's one real-process test.
- `scripts/lib/heavy-lock.test.ts`, `scripts/lib/verify-snapshot.test.ts` and `scripts/engine-diff.test.ts` each take under 3 s in a full run; the handoff gives the before and after `npm run test-times -- --areas` lines.
- `npm run verify -- --since main` passes.
