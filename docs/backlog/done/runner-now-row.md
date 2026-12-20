---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling",
    "workflow"
  ]
}
---
**Design authority:** none; a tooling-only story the user asked for in session.

## Problem

The runner UI's `now` row (`nowRow` in `scripts/runner-ui/live-stats-view.ts`, documented at `docs/meta/procedures/queues.md#the-runner-ui`) shows one word from the table of `scripts/lib/live-activity.ts` for the phase owner's open tool call, and `thinking` when none is open. The word names a kind of work, never its object: `reading` does not say what is read, and `thinking` says nothing. So the row tells the user little about what a phase is doing.

Measured on Dec 19 over the 14 most recent phase-owner transcripts (all under the session transport, in the driver session's `subagents/` folder):

- **No call is open** for 7% to 55% of a phase's wall time, in 40 to 110 gaps, none longer than a minute (about 6 seconds on average, about 25 seconds before a large Edit or Write). `thinking` means *between two calls*, not *stuck*.
- **Owners write almost no text.** A phase had 0 to 6 text blocks, one per 15 to 100 tool calls, 3 to 6 words at the median ("Now the test.", "Fine. Now the scoped check."; the best: "Now C2: add the shape terms to grammar-tables.md after the `wordShape` paragraph."). Between 0% and 41% of a phase's calls came within two minutes of its last text.
- **Thinking blocks hold no text**: 0 of about 700 had readable content.
- **Bash calls carry no `description`**: 0 of 77 in the last phase had one. Every command opens with `cd <worktree> &&`, and many are a `python3 - <<'EOF'` or `cat > tmp/scratch/…` heredoc, so the command alone says little.

The live-log fold (`scripts/lib/live-log.ts`, `toolText`) already puts a call's `description` first when there is one, so it is starved for the same reason.

## Goals

- The `now` row says what the open call works on, in the story's terms, and between calls what just finished and how it ended.
- A `step` row shows the owner's last line of intent and how old it is.
- Owners and workers give the readouts something to show, at a cost of a few output tokens a call.

## Definition of Done

- `.claude/agents/phase-owner.md`'s **Rules that hold throughout** gains a rule: every Bash call has a `description` that names what it does in the story's terms (`scoped verify of C2`, `convert the 51 wordShape templates`), not the command's text; and the owner writes one line of text when it starts a cluster, and when a failure changes what it does next, naming the cluster and the step.
- `.claude/agents/worker.md` gains the same Bash `description` rule.
- `summarize()` in `scripts/lib/live-stats.ts` keeps, besides the open call, the last closed call (its activity word, its label, when it closed, and whether it failed: `checkVerdict` for a check, `is_error` for any call) and the last non-empty assistant text block with its time. A subagent's summary keeps the same.
- A call's **label** is its Bash `description` when it has one; otherwise, for Read, Edit, Write and NotebookEdit, the file's base name; for Grep and Glob, the pattern; for Agent, its type and description as today's title; for Bash with no description, `firstCommand` of the command (its `cd` and prefixes already stripped), clipped to one line. The label function sits in `scripts/lib/live-activity.ts` beside `activityOf`, browser-safe, with a test per tool.
- The `now` row shows the activity word, then the label, then the age (`tests: shape tests of C1 40s`). With no call open it shows the last closed call as `after <word>: <label>`, then `✓`, `✗` or nothing for a call whose result names no verdict, then the age since it closed. A subagent's open call shows the same way after `subagent (<type>):`. A lock wait still takes the row's place, as today.
- A `step` row, after `now`, shows the last text block of the owner, clipped to one line, with its age, and its full text as the row's title; `—`, muted, when the phase has none yet.
- The API's activity schema (`scripts/lib/runner-api.ts`) and the UI's types carry the new fields, and `scripts/runner-ui-live.test.ts`, `scripts/lib/live-stats.test.ts` and `scripts/lib/live-activity.test.ts` cover the open call, the gap after a passed and a failed check, a Bash call with and without a `description`, a subagent's open call, and the `step` row with and without text.
- `docs/meta/procedures/queues.md#the-runner-ui` describes the `now` row as built and the new `step` row.
- `npm run verify -- --since origin/main` passes.

## Not in this story

- Showing where the phase is in its work map (a `progress` row from the handoff and the cluster ids of commit subjects).
- A check that flags an owner whose Bash calls skip the `description`.
