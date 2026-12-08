---
{
  "status": "todo",
  "epic": null,
  "priority": 0.1,
  "after": [
    "runner-hardening"
  ],
  "related": [],
  "from": "runner-hardening",
  "size": null,
  "defer_until": null
}
---
What is left of lone story `runner-hardening.md` after its first plan (P1: the Part 1 bugs on today's types, A to D, F, G, I, K, L, N, Q, and the launch, landing and UI halves of H, J, M, O, P; P2: zod installed, `GitResult` with classified failures in `scripts/lib/run-queue-procs.ts` and a temporary `Git` alias, the lifecycle schema in `scripts/lib/run-queue-life.ts` and the `RunStore` in `scripts/lib/run-queue-store.ts` not yet wired in, schemas for the cloud record and the locks, finished epics deleted in the done commit, the shared under-way count, and `lint:unused-results` written but not in the build; `backlog.md` and `conducting.md` docs done). Left: (1) bug E and Part 2 items 1, 2 and 5 in the core loop: a shared `assertNever` in `scripts/lib/assert-never.ts` (replacing the local never check in the retro switch), tagged unions for `planPhases`' kind and the loop's results, zod schemas for the planner and merger result files, every git and npm result in `run-queue.ts`, `run-queue-phases.ts`, `run-queue-planning.ts`, `run-queue-state.ts` and the world checked or marked `void` with a why comment, and `pick` on the shared under-way count (P); (2) the watcher `scripts/lib/run-story-watch.ts` on checked results: `seen.stop` counted only when not older than `fired` (M's write), the tip from `ls-remote` stdout (O), a first-push deadline 30 minutes after `fired` (J), the branch state file read through its schema; (3) Part 2 item 3: the run store and the lifecycle wired into the loop, `StoryState` as `z.infer` of the state-file schema, the old `StoryRun` deleted, no in-place write to a run outside the store and the transitions, `advance`, `pick`, `waitingStories`, `phasesDone` and the merge resume switching on `life.status`; the state file read through its schema in `backlog.ts`, `backlog-standing.ts` and the status views, made exhaustive; (4) Part 2 item 4: branded checkouts and a mode object replacing `single`, and the `Git` alias deleted; (5) `lint:unused-results` wired into `scripts/build.mjs` and `LINT_JOBS` in `scripts/lib/changed-scope.ts`, documented in `code-layout.md`; (6) the story's Docs in `queues.md` and `runs.md`; (7) the story's whole Definition of Done (typecheck, the lint in the build with a planted-discard probe, no `JSON.parse(...) as` in the runner files, no run write outside the store, a full verify with every tracked state file parsing and a test per bug A to O and Q).

**Design authority:** none. Runner tooling only. Behavior stays as [queues.md](../../meta/procedures/queues.md) and [runs.md](../../meta/procedures/runs.md) describe it. Where this story makes a step resumable or a check stricter, it updates those pages in the same change.
