# Handoff: hooks-and-procedure-follow-ups-2027-01-01

**Status:** IN PROGRESS, 2027-01-02, phase 1 (preflight).

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (Part 1, every item fixed): C1, C2. Open.
- D2 (Part 1, each changed hook has a test of a call it judged wrongly and of one beside it): C1, C2. Open.
- D3 (Part 2, every item fixed): C3, C4. Open.
- D4 (Part 2, no page says otherwise): C3, C4. Open.
- D5 (Part 2, a failed full `verify` ends with the line, shown by a test): C4. Open.
- D6 (Part 3, every item fixed): C5. Open.
- D7 (Part 3, each recipe and its Definition of Done name the same checks): C5. Open.
- D8 (the runner's `npm run check`): C3, the last that edits the runner. Open.
- D9 (`npm test`): the phase's full `verify`. Open.
- D10 (`npm run verify -- --changed`): met by the full `verify`. Open.

Clusters, all items checked and holding, but for the one the story dropped:

- C1 (D1, D2): landable. The context hook speaks at four more moments, one note a call.
- C2 (D1, D2): landable. The edit-time hook after a compaction and for a scratch script's keys; `count-calls` after a failed call.
- C3 (D3, D4, D8): landable. The runner's agent files and pages.
- C4 (D3, D4, D5): landable. `verify`'s closing line, and this project's rules on a failed full `verify`.
- C5 (D6, D7): landable. The standing epics' recipes.

Forecast: one phase, two at most, so the story keeps its size.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2): `runner:src/hooks/context-threshold.mjs`, `runner:src/hooks/context-threshold.test.ts`, `runner:docs/queues.md`, `runner:docs/session-builds.md`.
2. C2 (D1, D2): `runner:src/hooks/procedure-at-edit.mjs`, `runner:src/hooks/procedure-at-edit.test.ts`, `runner:src/hooks/count-calls.mjs`, `runner:src/hooks/count-calls.test.ts`, `runner:hooks.json`, `runner:docs/queues.md`.
3. C3 (D3, D4, D8): `runner:agents/phase-owner.md`, `runner:agents/auditor.md`, `runner:docs/standing-epics.md`, `runner:docs/conducting.md`.
4. C4 (D3, D4, D5): `scripts/verify.ts`, `scripts/verify.test.ts`, `.runner/rules/conducting.md`, `.runner/agents/phase-owner.md`.
5. C5 (D6, D7): `docs/backlog/epics/full-check.md`, `docs/backlog/epics/optimization.md`, `docs/backlog/epics/agent-ideas.md`, `docs/backlog/epics/follow-ups.md`, `docs/backlog/epics/hygiene.md`.

## Open files

None.

## Facts

- A compaction writes a line with `"type":"system","subtype":"compact_boundary"` and a `timestamp` into the transcript of its own context, a subagent's included (`subagents/agent-<id>.jsonl`). Lines after it may hold an older `timestamp`.
- Trial on 2027-01-02 (Claude Code 2.1.355): `PostToolUseFailure` runs after a Bash call that exits 2, its input has `error` and no `tool_response`, and the model gets its `additionalContext`.
- `itemKey` (`runner:src/lib/backlog-standing.ts`) already leaves out a link's leading `../`.

## Decisions settled

- The step-by-step cluster (Part 1, item 1): the warning carries it, not the agent file, since the owner gets the warning at that moment. Autonomous: the story leaves the choice.
- One note a call (Part 1): the warning first, then the commit report, the last-cluster note, the session build's note and the lookup-chain nudge; one that is not given waits for the next call. Autonomous, code shape.
