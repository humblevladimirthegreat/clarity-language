---
{
  "epic": "separate-runner.md",
  "after": [
    "runner-recordings"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 4,
  "defer_until": null,
  "reload": true,
  "cloud": true
}
---
Builds `separate-runner.md#states`: one table of places, events and what follows, one function that applies it, and one module that says whether a process is alive.

Its effort is `xhigh` because a wrong row loses or repeats work only after a restart or a race, where no ordinary run would show it.

## Definition of Done

- The table is a JSON file that holds every place, every event and each pair's next place and acts. One pure function applies it.
- Every change of a story's `life` goes through that function: the runner's, `backlog cut`, `pause`, `abort`, `decide` and `done`, the cloud landing's and the session build's. A lint fails on a write that doesn't.
- A test fails on a pair of a place and an event that has no row and isn't listed as impossible with its reason, and on a place that nothing reaches or that nothing leaves, `done` apart.
- Each place where a process can die has a row for a restart. A test kills the runner at each and starts a new one: no step is lost, and none that can't be repeated is done twice.
- A phase cut off by a restart goes on as the rest of that phase, and its prompt says which files of the worktree are changed and unchecked. Before this story it is launched as a first one (`docs/backlog/follow-ups.md`, the item of 2026-12-25 from `solver-wrong-answers`).
- An impossible event stops its own story with the pair in the message, and the other slot goes on.
- One module says whether a process is alive, as `separate-runner.md#states` describes, and every lock, lease and pid file of the runner asks it. Tests cover a zombie, a reused id, another host and a clock that jumps. The follow-up of 2026-12-26 on zombies in `runner-lock.ts` is gone from `docs/backlog/follow-ups.md`.
- Every recording replays with the same acts, but those marked as faults, which now do what they should. A recording changed by hand says why.
- A store written by the version before this story opens, and a story that was under way in it goes on from where it was.
- `docs/meta/procedures/queues.md` and `stops.md` describe the places by the table's names and send the reader to it, in place of prose that lists what follows what.
- `npm run verify -- --changed` passes.
