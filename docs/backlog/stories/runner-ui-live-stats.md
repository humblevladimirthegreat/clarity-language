---
{
  "epic": null,
  "after": [
    "runner-ui-done-panel"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "reload": true,
  "areas": [
    "workflow"
  ]
}
---
Each slot of a story under way in the runner UI shows what its phase is doing now, as it happens: its activity, its last check's result, a marker when it has gone quiet, its context against the threshold, its memory, and its lock waits. Everything is read from files (transcripts, lock files, the run log, the load log), never from git or another process.

**Design authority:** this body, settled with the user on 2026-12-18. Runner tooling only: no grammar page, `data/` file or site output changes. `docs/meta/procedures/queues.md#the-runner-ui` changes in the same commit as the code it describes. It comes after `runner-ui-done-panel`, which logs test-slot runs to the run log beside heavy runs, each marked by kind; the phase's waits so far read both.

## 1. Reading a session live

- The readouts of sections 2 to 4 read the phase owner's transcript, and its open subagents', wherever the **Live log** fold finds its session, under either `transport` (`queues.md#run-keys`). A session the fold cannot find shows `—`.
- They read only each transcript's tail, as the context hook does, and reuse the result while the file's size is unchanged, since they run on every status poll and not only while a fold is open.
- The page refreshes them on its status poll.

## 2. Activity now

The slot shows one word for what the phase owner is doing, and for how long:

| Activity | When the owner's open call is |
|----------|-------------------------------|
| reading | `Read`, `Grep`, `Glob`, or a Bash call that only reads (`cat`, `sed -n`, `grep`, `outline`, `procedure`) |
| editing | `Edit`, `Write` |
| scoped verify | `npm run verify -- --changed` |
| full verify | `npm run verify` with no scope |
| tests | `npm test` |
| build | `npm run build` |
| parsing Ageben | `node scripts/parse.mjs`, `reading.mjs`, `find.mjs` |
| committing | `git commit` |
| rebasing | `git rebase` |
| subagent | an `Agent` call, its title naming the agent type and description |
| shell | any other Bash call |
| thinking | no call open: the last entry is the model's turn |

- The table lives in a browser-safe module with its own tests, so a new pattern is one row. A Bash call is matched by its command's first command, after any `cd … &&` and environment assignments.
- A lock wait (section 5) shows in place of the activity it holds up.
- While the owner waits on a subagent, the slot shows the subagent's own activity beside it, as `subagent (worker): tests`.

## 3. Last check and quiet

- **Last check.** The slot shows the latest finished check of the phase (scoped verify, full verify, tests or build, as section 2 names them), whether it passed (exit 0), and how long ago, as `scoped verify passed 4m ago`. A failed check shows in red. A subagent's checks count too, marked with its type.
- **Quiet.** The slot shows an orange `quiet for 18m` when none of the story's transcripts has been written for 15 minutes (a constant), unless one of its checkouts holds or waits on a lock (section 5). Its title names the activity still open.

## 4. Context and memory

- **Context now.** The phase owner's current context against its threshold, as `142k / 180k`: the context of its latest call (input plus cache read plus cache write) as the context hook reads it, and the threshold the hook uses for that owner. It turns orange once the hook has warned that owner (its marker under `tmp/cache/context-threshold/`).
- **Memory.** The memory of the story's checkouts in the load log's latest sample (`tmp/state/machine-load.jsonl`, `checkoutKb`): its `run/<id>` key plus each `unit/<key>` whose unit worktree's `unit-owner.json` names the story's run worktree, as `5.6 GB`, with each checkout's share in its title. The sampler counts processes by working directory and samples about every 30 seconds. So the title says the figure is up to 30 seconds old, and under the `session` transport the phase owner's own process counts toward `main`, not the story; only the commands it runs count here. With no sample in the last two minutes it shows `—`.

## 5. Lock waits

- **Waiting now.** While the story's run worktree, or one of its unit worktrees, waits on the heavy lock or a test slot, the slot shows a marker naming the lock and how long it has waited so far. A waiting run's ticket file in the slots folder tells it (`scripts/lib/heavy-lock.mjs`: its pid, when it asked, its checkout). A ticket whose pid is not alive is ignored. The holder files name what it waits behind, shown in the marker's title with each holder's checkout, command and time held.
- **The merge lock.** While the runner waits for the merge lock (`withMergeLock`, `scripts/lib/runner-lock.ts`), it records in its runner lock, beside the step it records there, that the story waits for the merge lock and since when, and clears it once it has the lock. The slot shows that as a marker too, with the holder's pid in its title.
- **The phase so far.** The slot shows the heavy-lock and test-slot waits of its current phase so far, each lock's apart: the run log's entries for its checkouts asked since the phase began (the time the runner lock records for the phase's start). It shows nothing when both are zero.

## Definition of Done

- A slot shows its owner's activity and how long, per section 2's table, a subagent's activity beside `subagent`, and a lock wait in place of the activity it holds up; the table's module has a test for each row and for a command after `cd … &&`.
- A slot shows its last check, passed or failed, with its age, a subagent's marked; a test covers a pass, a failure and a subagent's check.
- A slot shows `quiet for` after 15 minutes with no transcript written, and not while one of its checkouts holds or waits on a lock; a test covers both.
- A slot shows its owner's context against its threshold, orange once warned; a test covers both.
- A slot shows its checkouts' memory from the latest load sample, its unit worktrees found by their owner records, and `—` with no recent sample; a test covers both from fixture files.
- A slot shows a marker while its run worktree or one of its unit worktrees waits on the heavy lock or a test slot, with the lock, the time so far and the holders in its title; a ticket whose pid is dead shows none; a test covers each, from fixture ticket and holder files.
- The runner records in its lock that a story waits for the merge lock and since when, and clears it once it has the lock; the slot shows it; a test covers the record, the clear and the marker.
- A slot shows its current phase's heavy-lock and test-slot waits so far, and nothing when both are zero; a test covers it from a fixture log.
- A transcript the status route reads is read from its tail and reused while its size is unchanged; the route runs no git or other process for these readouts.
- `docs/meta/procedures/queues.md#the-runner-ui` names the live readouts and what they read, in the same commit as the code.
- `npm run typecheck` passes, and `npm run verify -- --changed` passes.
