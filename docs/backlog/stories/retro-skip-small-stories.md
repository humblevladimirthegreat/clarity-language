---
{
  "status": "finishing",
  "epic": null,
  "priority": 0,
  "after": [],
  "related": [],
  "size": null,
  "defer_until": null,
  "reload": true
}
---
Skip the retro and the optimize on a story that cost little and ran without incident; keep them for every other story.

**Design authority:** none (runner tooling only; no grammar or site output changes). The settled design is this story's body, agreed with the user on 2026-12-08.

## The problem

The runner starts the `retro` agent, then the optimize, at every merge ([the loop](../../meta/procedures/queues.md#the-loop), step 7). A retro costs at least about $0.80, whatever the story's size, because it always reads its procedures and the ledger's open watch entries. On a small story that is most of the bill:

- The five retros with recorded costs (`tmp/state/full-runs.jsonl`, 2026-12-08) cost $11.51, plus $2.69 of optimize, on $48.05 of story work: 30% overhead. On `md-balance-headless-editor` the retro and optimize cost $2.99 on $1.77 of work.
- Priced from transcripts, the 14 earlier stories under about $10 had retros of $0.70–2.10 each, 20–34% of the story. Twelve of them found nothing that met the bar (50k avoidable tokens or 5 critical-path minutes). The other two (`split-run-queue`, `lexicon-search-index-split`) flagged about 185k tokens together, for about $16.50 of retros.
- On stories over about $40 a retro is 2–8% of the cost, and these retros found most of the useful fixes: the replanning after a stop (830k tokens), the refill candidates the cap dropped (550k), the plan stub that stopped the runner for 257 minutes, and the false `tsc` keys (195k).

The one small-story finding that mattered (`md-balance-headless-editor`: a stop before the plan check made the next launch plan again) came from a stop and resume during the run. So the run's history is a better signal than its cost alone.

`--skip-retro` (`skipRetro`) turns retros off for a whole run, so it cannot tell the two kinds of story apart.

## The design

1. **The gate.** When a story reaches the retro step, the runner skips the retro and the optimize for it when **both** hold:
   - its `spent` total so far (planning, phases, rebases and audit: every step before the retro) is under the settings file's new key **`retroMinUsd`**, default `10`;
   - **nothing unusual happened** (point 2).

   Otherwise the retro runs as now. `retroMinUsd: 0` turns the gate off, so every story gets a retro. `skipRetro: true` still skips every retro, whatever the gate says. When some step has no cost recorded (`usd` missing), the total is unknown and the retro runs.
2. **What counts as unusual.** Any one of these makes the retro run, whatever the cost:
   - a stop was recorded for the story during this run, even one later resumed: a stop request, a failure or a merger stop. If the state file keeps no trace of a stop once `--resume` clears it, add one (for example a `stops` count in the life record);
   - any step name appears twice in `spent`, such as a second `planning` or a phase run again;
   - a phase report's `Outcome` is not `DONE`, or a phase ran a rest;
   - a phase report names a continuation, a failed or restarted unit, or a plan revision. Before writing the test, read how [the phase report](../../meta/procedures/conducting.md) states each of these, and match its fields, not free text;
   - the planner handed back a carryover.
3. **Recorded and logged.** A skip writes a `retro` entry to `spent` with `usd: 0` and a `skipped` reason (`small: $3.10, no incident` or `skipRetro`), so a resume, the cloud landing ([the watcher and the landing](../../meta/procedures/queues.md#a-story-in-the-cloud)) and `nextEndStep` (`scripts/lib/story-stage.ts`) agree without working the gate out again. The runner log prints one line: `run-queue: retro and optimize for <id> skipped (small: $3.10 < $10, no incident)`. The existing whole-run `skipRetro` path writes the same entry, with its own reason.
4. **One function decides.** A pure function, `retroGate(state, reports, settings)` or something like it, in a browser-safe module, returns `run` or `skip` with the reason. The local runner (`retro` in `scripts/lib/run-queue-phases.ts`) and the cloud session (`run-story --in-cloud`) both call it. The runner UI's settings form gains a `retroMinUsd` field beside `skipRetro`, and `--status` / the stage word show a skipped retro as the step done.
5. **Docs.** In [queues.md](../../meta/procedures/queues.md), state the gate in the loop's step 7, the settings-file key list, and [small stories](../../meta/procedures/queues.md#small-stories) (its last sentence says the retro is as for any plan). In [backlog.md](../../meta/procedures/backlog.md#definition-of-done), make the Definition of Done read *the retro has run or was skipped by the gate*. Change the retro agent's charter (`.claude/agents/retro.md`) and [runs.md](../../meta/procedures/runs.md) only if they say a retro follows every story.

What is given up: a skipped story leaves no ledger watch verdicts (most small stories leave only *not exercised* ones), and no retro follow-ups. The conductor's phase-end follow-ups still go in.

## Definition of Done

- Tests cover the gate's branches: under and over `retroMinUsd`, each unusual signal on its own, a missing step cost, `retroMinUsd: 0`, `skipRetro: true`, and a resume after a skip (no second retro, no optimize).
- `nextEndStep` reads a skipped `retro` entry as done, and the cloud landing skips the retro for such a story.
- A settings file written before this change (no `retroMinUsd`) reads as `10`, and an unknown or non-numeric value is refused with a message, as `ceiling` is.
- `npm run verify` passes.
