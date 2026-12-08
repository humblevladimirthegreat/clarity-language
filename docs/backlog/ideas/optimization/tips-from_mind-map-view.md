# Tips from the mind-map-view run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `mind-map-view.md` (planning 22:04 to 22:12 UTC, P1 22:27 to 23:00, P2 23:01 to 23:20, P3 23:35 to 23:51, P4 23:51 to 00:15, 2026-12-07), in one slot beside `bounded-evaluator`, `ending-grades-principle`, `scope-traits-glossary` and `simplify-numbers-grid`.
**Related:** [planner.md](../../../../.claude/agents/planner.md), [run-queue-planning.ts](../../../../scripts/lib/run-queue-planning.ts), [run-queue-prompts.ts](../../../../scripts/lib/run-queue-prompts.ts), [run-queue.ts](../../../../scripts/run-queue.ts), [heavy-lock.mjs](../../../../scripts/lib/heavy-lock.mjs), [queues.md](../../../meta/procedures/queues.md)

## Problem

The run cost about 7.5M weighted tokens over 5 sessions and 18 subagents, 59% of it in the subagents. From the planner's start to the end of P4 it took 130.8 minutes: planning 7.5, the four phases 93.0 (33.2, 19.5, 16.4, 23.9), and 29.5 waiting between steps. All four phases came back `DONE`. Planning passed the plan check in round 1 with no revision and no trim, and its only finding is the overlap report in finding 2.

**Tokens**

1. **Three P1 workers each hunted for their own sample sentences (about 425k weighted tokens, about 300k avoidable).** The plan's shared brief text told each worker *Find example passages with `node scripts/find.mjs`* and named no sentence. The three units needed sentences of overlapping shapes: a hinge, an unknown word, an open list, a topic stretch, a cross-sentence pronoun, a join.
   - B1 (`a1e2bb4c`): calls 9 to 30, 33 to 35 and 37 to 39, about 240k. It made 40 calls before its first write.
   - B2 (`a06a04b2`): calls 13 to 18, 24 and 29, about 96k.
   - T1 (`a2f28727`): calls 5 to 10, 19 and 21 to 25, about 89k.
   - Each of the three ran `find.mjs --help` twice, 57k of the total.
   - It should have cost about 120k: one batched `parse.mjs` and `reading` check per worker, and a lookup for a shape the plan had missed. The planner's research units *interpreter reading types* and *topic stretches inputs* had the shapes in hand and reported no sentence for them.

**Time**

2. **The planner reported an overlap that did not exist, and the runner held the plan for it (15.0 critical-path minutes, should be 0).** The planner's result was `overlaps: true` with `package.json`, `package-lock.json` and `docs/grammar/`, and its report called all three *paths on the hub list*.
   - `docs/grammar/` is not on `HUB_PATHS`. The plan's **May edit** lines name its grammar files one by one (files under `docs/grammar/.vitepress/` and `inspect.md`), and none is in the footprint of `ending-grades-principle`, the only plan in the planner's prompt.
   - That footprint holds no `package.json`. A hub path overlaps only when both plans touch it.
   - The runner holds a planner's `overlaps` with no comparison, so the plan waited off its slot from 22:12:22 to 22:27:20 UTC. The hold ended only because the user stopped the runner and resumed it. Without that, it would have lasted until `ending-grades-principle` merged at 23:34, 82 minutes.
   - After the resume the two stories ran side by side through both of the other's phases, and the rebase before P3 took its merge in with no conflict in 7 seconds.

3. **A reload waited for another story's retro, optimize and merge (14.5 critical-path minutes, about 3 needed).** `reload` was set in the settings file while P2 ran. P2 ended at 23:20:33 UTC and P3 started at 23:35:04.
   - The only phase still running was phase 2 of `ending-grades-principle`, which ended at 23:23.
   - The runner then started that story's retro (5.5 minutes), its optimize (3) and its merge with a run merger and a full verify (2.7), and reloaded only after the merge. `queues.md` describes this: steps that are not phases go on before a reload.
   - A slot that came free at 23:18 also stayed empty until the reload at 23:35.

4. **The shared heavy slot (14.4 critical-path minutes), the open opportunity `heavy-slot-wait` again.** Seven of the run's ten heavy builds waited for another story's build:
   - P1, 8.1 minutes: the baseline 197 s, the test run 9 s, the phase's full verify 280 s.
   - P2, 4.5 minutes: the baseline 89 s, the two full verifies 80 s and 99 s.
   - P4, 1.8 minutes: the site build 108 s. P3 waited for none.
   - Each wait was on the conductor's own path. In P1 and P2 the unit worktrees were made only once the baseline ended (P1 call 30, 238 s; P2 call 20, 136 s), so the workers started after it.

Below the bar, and already in `follow-ups.md`: P2's second full verify (3.6 minutes) and V1's missing Chromium libraries (about 45k).

## Sketch

1. **Sample sentences.** In [planner.md](../../../../.claude/agents/planner.md): when two or more units of a plan write tests over Ageben sentences of named shapes, one research unit finds a sentence for each shape with `find.mjs`, checks them all in one batched `parse.mjs` call, and the plan's digest carries the table. The brief line becomes *use the digest's sentences; find another only for a shape it lacks, with these `find.mjs` flags*. Confidence: **medium**; one run showed it, and a new module with three test-writing units is not the usual shape.
   **Tier:** deferred: a later retro finds two or more workers of one phase that each spent 8 or more calls finding sample sentences

2. **The overlap report.** In [planner.md](../../../../.claude/agents/planner.md) (*Beside a busy slot*) and the matching prompt line in [run-queue-prompts.ts](../../../../scripts/lib/run-queue-prompts.ts) (line 65): report `overlaps` only with a path that a plan named in the prompt also has in its footprint; a hub path counts only when that footprint touches the same hub path; never report a folder the **May edit** lines do not list. Today's wording reads as *any hub path you cannot avoid is an overlap*. Confidence: **high** on the cause, **medium** on the wording alone being enough (see the open question).
   **Tier:** needs-user: it changes when a plan is held, so how much runs at once, and it edits the runner's prompt file

3. **Reload.** In [run-queue.ts](../../../../scripts/run-queue.ts): once `reload` is asked and no phase is running, reload before starting a retro, an optimize or a merge, and take those steps up on the new code as `--resume` does. Confidence: **medium**.
   **Tier:** opportunity: reload-waits-for-story-tails, 11.5 critical-path minutes

4. **Heavy slot.** The fix the ledger already names: a second slot in [heavy-lock.mjs](../../../../scripts/lib/heavy-lock.mjs), gated on free memory. Confidence: **medium**.
   **Tier:** opportunity: heavy-slot-wait, 14.4 critical-path minutes

## Open questions

1. **Where to stop a false overlap report.**
   - (a) The planner's wording only, as in sketch 2.
   - (b) The runner too: in `scripts/lib/run-queue-planning.ts` (lines 151 to 153), compare the reported paths with each footprint under way and hold nothing when they touch none. Today it falls back to the earliest story.
   - (b) also drops a hold that a planner means for a tool's rewrite which no **May edit** line shows, the case the report exists for.
   - **Recommendation:** (a) now, and (b) only if a later retro finds another false report. Confidence: **medium**.

2. **Why the hold ended on `--resume`.** After the restart the plan started beside the story it was held for, with no *no longer held* line in the log. Either the resume compares footprints afresh, or it loses a planner's hold. I did not trace it. A lost hold would let a real overlap run. **Recommendation:** check `--resume` against a held `overlaps` plan when sketch 2 is made. Confidence: **low**; I have only the log.

3. **Whether a reload should cut in before a retro.** A retro that runs on old code is harmless, and a merge is short; the cost is to the stories that wait. **Recommendation:** reload first whenever another story has a phase left. Confidence: **medium**.

## Ledger watch

- OPT-003: not exercised, no rows unit in the run
- OPT-011: not exercised, no conductor call ran to a timeout; the 4 conductors exited within 1 s of their final reports, their background baselines long finished
- OPT-016: not exercised, no `engine-diff` call and no continuation in 14 workers
- OPT-017: not exercised, no unit corrected a move target or an anchor
- OPT-018: not exercised, the planner applied no change to the worktree in 46 calls, and no plan count came from a trial
- OPT-019: helped, 0 results with *modified since read* or *has not been read yet* in 14 workers, 6 of which edited through scratch scripts or `sed -i`; W1 read `map.ts` right after its `sed -i` (calls 23 to 24)
- OPT-020: not exercised, no scoped verify failed the `grammar rows` job; two P4 units had `inspect.md` on their **May edit** lines and no worker ran `--prose`
