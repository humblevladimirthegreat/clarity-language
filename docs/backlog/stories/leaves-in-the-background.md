---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": false,
  "target": "runner",
  "areas": [
    "workflow"
  ],
  "kind": "decision",
  "audit": "review"
}
---
Tries a phase whose owner works on its own cluster while its leaves run, and changes the runner's rule if their reports arrive.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `leaves-in-the-background.md`, *A phase owner that works while its leaves do*:

  > **Problem.**
  >
  > A phase owner that runs under the driver session starts its leaves in the foreground and waits until the slowest one is done. Its own cluster waits with it, or goes to one more leaf that reads its files anew. The rule is there for a reason: once such an owner ends its turn, no notice reaches it, so a leaf left in the background could be lost.
  >
  > The item, as it was found:
  >
  > - 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_engine-follow-ups-2026-12-28.md` sketch 5): a phase owner in a driver worktree waits blocked on its leaves, since `.runner/node_modules/story-runner/agents/phase-owner.md` (*Driver worktree*) forbids `run_in_background` for them. Try one phase whose owner starts its leaves in the background, works on its own cluster, and waits in foreground Bash calls until the reports are in, never ending its turn; if the reports arrive inside the turn, change that rule and the matching paragraph of `conducting.md#quiet-verification` (medium-low confidence). Needs-user reason: "it reverses a rule of the driver session that rests on how the harness delivers reports, and needs a trial run".

  > **Sketch.**
  >
  > Keep the reason and change the rule: the owner starts its leaves in the background, works on its own cluster, and then waits in foreground Bash calls until each leaf has reported. It never ends its turn in between. This holds only if the reports of background leaves arrive inside a turn that is still going, which nobody has tried under the driver session.

**The change.** Under the recommendations the trial comes first, and its result goes in the handoff. If every report arrived, the rule on leaves changes in the two places that state it, in the runner's own repository. Under (b) of decision 1 the story lands with that answer alone.

**Files,** in the runner's repository: `agents/phase-owner.md` (*Driver worktree*), `docs/conducting.md` (`conducting.md#long-checks`)

## Open decisions

1. **Whether to try it.** An owner under the driver session waits until its slowest leaf is done, and its own cluster waits with it. Nobody has tried whether a background leaf's report arrives inside a turn that is still going.
   - (a) Try it once, and change the rule only if every report arrived.
   - (b) Keep the rule, and try nothing.

   **Class:** blocking, Process.
   **Recommendation (high):** (a). One phase answers it, and a story with several leaves could then end sooner by the time of the owner's own cluster.
2. **Where it is tried.**
   - (a) On small leaves made up for the trial, in a phase of this story: each waits for a while and then reports a word.
   - (b) On the next story whose clusters share no file, with the rule in its prompt.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). A lost leaf costs nothing there. What (b) adds is real leaves, which run longer and so show more.
3. **What follows if only some reports arrive.**
   - (a) Today's rule stays, and its page says what the trial showed.
   - (b) Each leaf also writes its report to a file, and the owner waits for the files.

   **Class:** blocking, Process.
   **Recommendation (low):** (a). (b) is a second way to report, with faults of its own, and no one needs it unless the time saved is large.
   **Settled by:** the trial: how many reports were lost, and how long the owner would have worked meanwhile.

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason.
- Decisions 1 to 3 of this story's **Open decisions** are built as their User decisions say.
- The handoff says how many leaves ran in the background, which reports arrived inside the turn, and how long the owner worked meanwhile, unless the answer to decision 1 is (b).
- The two places that state the rule say the same.
- When the rule changed, `npm run rehearse -- STORY` passes, and so do the tests of the runner's repository.
- `npm run verify -- --changed` passes.
