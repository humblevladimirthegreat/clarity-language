PARKED
- Incidents: none
- Checks: verify --since main: PASS, 0 new, 0 resolved, 4 baseline still open (baseline only: test)
- Inefficient: none
- Same fix again: none
- Resized: story-stop-controls from none to 3 (C1 ~40k, C3 ~50k, C2 ~97k in one context; C4 ~71k, C5 ~78k, C6 ~25k in a second; plus this map phase); a lone story, no others like it

Preflight only: the work map and forecast are in the handoff, committed; no code edited. The story's "kill the slot's process group" exists only under the `-p` transport, and the default `session` transport gives the runner no way to end a subagent, and the DoD's "otherwise one short owner session" names no case: both are the user's.

## Open decisions


1. **How `cut --now` and an abort end a phase under the driver session.** The story ends the phase by killing the slot's process group, which exists only under the `-p` transport. Under `transport` `session`, the default, the phase owner is a subagent of the driver session, and the runner has no way to end it.
   - (a) A cancel on the launch request: the runner marks the phase's request cancelled, `launch-driver wait` returns it, and the driver stops that agent (the TaskStop tool) and runs `launch-driver done <request> --error cancelled`; the runner waits for that `done` (stopping itself after 10 minutes without one), then cuts. Under `-p`, the slot's process groups are killed. The driver's loop in `queues.md#the-driver-session` gains this step.
   - (b) A hook stop: a PreToolUse hook denies every tool call of the story's agents (owner and leaves, found by their launch request) once the story is cut now, telling them to end their turn; the runner waits for the phase to end, then cuts. No change to the driver; under `-p` the process groups are killed as well.
   - (c) `--now` and an abort under way work only under `-p`; under the session transport they are refused, naming plain `cut` (at the phase's end) or stopping the agent in the driver session by hand.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It ends the phase at once under both transports with one owner of every agent, the driver; (b) leans on agents giving up under denials, and (c) leaves the default transport without the control the story asks for.
2. **What lands on `cut --now`, and who writes the rest.** The story says the runner resets the branch to the landable cluster's last commit and merges *with no owner session*, and *otherwise one short owner session writes the split story*. Read literally, the runner then writes the new story itself; but a split story is written by an owner (`conducting.md#cap-cut`, step 1), and *otherwise* names no case.
   - (a) The runner writes the rest itself: after the reset, a new story (or an idea, or nothing, by `--rest`) whose Definition of Done is the story's bullets that the handoff's **Done items that hold** does not list, with the handoff's **Clusters left** and **Facts** copied in as its design text; this story's Definition of Done is trimmed to the items that hold, the handoff goes, then the gate and the merge. The short owner session runs only when the **Landable cut:** line names a cluster no commit is named for; with `Landable cut: none`, `--now` is refused, naming plain `cut` and `abort`.
   - (b) After the reset, one short owner session always writes the rest (steps 1 and 2 of the cap cut, no new cluster), and the runner then gates and merges; the runner writes no story text.
   - (c) As (a), but with `Landable cut: none` the cut now stops the phase and runs the short owner session from the branch as it is, which lands nothing and writes the whole rest as a new story.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It matches the story's *with no owner session* and keeps the cut immediate; the new story keeps the handoff's map, so the next owner loses nothing, and the owner session stays for the case the runner cannot settle.
