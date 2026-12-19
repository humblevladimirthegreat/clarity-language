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
