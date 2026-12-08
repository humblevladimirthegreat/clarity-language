# Follow-ups

Small fixes someone noticed and left alone: a dead link, a stale name, a page that disagrees with the code, a file past its size limit, a tooling bug with an obvious fix. The `follow-ups.md` standing epic reads this file: when it has a priority and nothing ready, its refill groups similar items into stories and removes the items it wrote ([standing epics](../meta/procedures/backlog.md#follow-ups)).

An item belongs here when it needs no design decision and about one phase of work at most. A design question goes to an epic's **Open decisions** or an idea ([ideas.md](../meta/procedures/ideas.md)); a waste of tokens or time goes to a phase report's *Inefficient* line, or to the retro.

Add an item as one bullet at the end of `## Items`: the date, where it was found in parentheses (a plan and phase, a retro, or *user*), then what is wrong and where, with file and line when known. Git merges this file by keeping both sides' lines (`.gitattributes`).

## Items

- 2026-12-07 (`run-story-in-cloud.md` P4): the steps only the user can take, since no phase may fire a routine and the cloud clones `origin`, which has `scripts/run-story.ts` only after this story merges. Set up the routine `ageben run-story` (environment, API trigger, token, `AGEBEN_ROUTINE_ID` and `AGEBEN_ROUTINE_TOKEN` in `.env`, the saved prompt from `scripts/lib/run-story-routine.md`), as `docs/meta/procedures/queues.md` § A story in the cloud says. Then run one small story from the runner UI's **Run in cloud** through its automatic landing, and write into that section how long the session lived, in place of its *not measured yet*.
- 2026-12-08 (retro of `runner-story-stage.md`): the shared stash stack still holds `runner-story-stage-p1-peggy-511-rewrite` (sha `4c1a850e5aa8`), which the P1 conductor pushed because the classifier denied `git checkout --` on `src/generated/word-parser.js`. It holds only the Peggy 5.1.1 rewrite that `word-parser-peggy-regen.md` will commit anyway, so drop it (find its `stash@{n}` by tag first).
