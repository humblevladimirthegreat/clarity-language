---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "high",
  "size": null,
  "defer_until": null,
  "areas": [
    "tooling"
  ]
}
---
The rest of stopping a story under way, after `backlog cut` (`queues.md#cutting-a-story`), which runs the story's next phase as its final one, waits for a phase under way to end, and moves the rest into a new story. The user asked for this on 2026-12-18.

**Design authority:** `queues.md#cutting-a-story` and `conducting.md#cap-cut`, as this story extends them.

## Definition of Done

- **Pause.** A story under way can be paused and resumed. A pause holds it at its next step boundary with no stop recorded, its slot freed, and it is not taken up again until it is resumed. `backlog pause <id>` / `backlog unpause <id>`, a **Pause** / **Resume** control per slot in the runner UI, and its stage word in `storyStage`.
- **Cut now.** `backlog cut <id> --now` ends the story's phase under way at once, killing that slot's process group only while the other slots run on, and cuts at the landable cut already on the branch. When the handoff's **Landable cut:** names a cluster whose commits are on the branch, the runner resets the branch to that cluster's last commit and merges it after the handoff check and the gate, with no owner session. Otherwise one short owner session writes the split story. Uncommitted work in the worktree is thrown away, and the command says so before it acts.
- **Abort.** `backlog abort <id> "<reason>"` lands nothing. It first tags the run branch's tip `aborted/<id>/<date>`, then removes the run worktree, its branch, the handoff and the run state, and leaves the story either `todo` with its priority (`--requeue`, the default), removed (`--remove`), turned down (`--turn-down`), or cut back to an idea (`--to-idea`). `remove` and `turn-down` accept a story that has started only through it. An abort of a story that another story names in `after` lists those stories and is refused without `--force`.
- **`--rest idea` and `--rest drop`** on `cut`: the rest is cut back to an idea (`ideas.md#dropping-and-cutting-back`) or dropped, in place of a new story.
- **The mark in the store.** The cut mark (now `tmp/state/queues/cut/<id>.json`, `scripts/lib/story-cut.ts`) and the pause become fields of the story's record, with the store version raised and an upgrade step, so a backup holds them and `--status` and the runner UI show them.
- **Runner UI.** Each slot has **Cut**, **Abort** and **Pause** controls. Each asks for confirmation and shows the handoff's **Landable cut:** line, so the user sees what would land.
- **Wording.** The runner's log line and commit message for a split taken from a user's cut say *cut by the user*, not *at the phase cap* (`acceptSplit`, `addSplitDependents`, `logSplitNotes` in `scripts/lib/run-queue-split.ts`).
- **Cloud and session builds.** `cut`, `abort` and pause work on a story in the cloud and on one claimed by a session build, or each refusal names what to do instead.
- An aborted story's retro is optional (`--retro`), so the tokens it spent can still be looked at.

## Open decisions

1. **How `cut --now` and an abort end a phase under the driver session.** The story ends the phase by killing the slot's process group, which exists only under the `-p` transport. Under `transport` `session`, the default, the phase owner is a subagent of the driver session, and the runner has no way to end it.
   - (a) A cancel on the launch request: the runner marks the phase's request cancelled, `launch-driver wait` returns it, and the driver stops that agent (the TaskStop tool) and runs `launch-driver done <request> --error cancelled`; the runner waits for that `done` (stopping itself after 10 minutes without one), then cuts. Under `-p`, the slot's process groups are killed. The driver's loop in `queues.md#the-driver-session` gains this step.
   - (b) A hook stop: a PreToolUse hook denies every tool call of the story's agents (owner and leaves, found by their launch request) once the story is cut now, telling them to end their turn; the runner waits for the phase to end, then cuts. No change to the driver; under `-p` the process groups are killed as well.
   - (c) `--now` and an abort under way work only under `-p`; under the session transport they are refused, naming plain `cut` (at the phase's end) or stopping the agent in the driver session by hand.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It ends the phase at once under both transports with one owner of every agent, the driver; (b) leans on agents giving up under denials, and (c) leaves the default transport without the control the story asks for.

   **User decision (2026-12-19):** (a). It ends the phase at once under both transports with one owner of every agent, the driver; (b) leans on agents giving up under denials, and (c) leaves the default transport without the control the story asks for.

2. **What lands on `cut --now`, and who writes the rest.** The story says the runner resets the branch to the landable cluster's last commit and merges *with no owner session*, and *otherwise one short owner session writes the split story*. Read literally, the runner then writes the new story itself; but a split story is written by an owner (`conducting.md#cap-cut`, step 1), and *otherwise* names no case.
   - (a) The runner writes the rest itself: after the reset, a new story (or an idea, or nothing, by `--rest`) whose Definition of Done is the story's bullets that the handoff's **Done items that hold** does not list, with the handoff's **Clusters left** and **Facts** copied in as its design text; this story's Definition of Done is trimmed to the items that hold, the handoff goes, then the gate and the merge. The short owner session runs only when the **Landable cut:** line names a cluster no commit is named for; with `Landable cut: none`, `--now` is refused, naming plain `cut` and `abort`.
   - (b) After the reset, one short owner session always writes the rest (steps 1 and 2 of the cap cut, no new cluster), and the runner then gates and merges; the runner writes no story text.
   - (c) As (a), but with `Landable cut: none` the cut now stops the phase and runs the short owner session from the branch as it is, which lands nothing and writes the whole rest as a new story.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It matches the story's *with no owner session* and keeps the cut immediate; the new story keeps the handoff's map, so the next owner loses nothing, and the owner session stays for the case the runner cannot settle.

   **User decision (2026-12-19):** (a). It matches the story's *with no owner session* and keeps the cut immediate; the new story keeps the handoff's map, so the next owner loses nothing, and the owner session stays for the case the runner cannot settle.
