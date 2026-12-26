# agent-ideas-refill-2026-12-25

**Status:** IN PROGRESS, 2026-12-26, phase 1.

**Landable cut:** none (no cluster is committed yet)

The story's Definition of Done is the one of `agent-ideas.md#refill`, with `{story}` read as this story's id. Nine idea files: six in `docs/backlog/ideas/agent-created/`, three in `docs/backlog/ideas/root-cause/`.

## Work map

- D1 (`S.md` names every idea file, committed with the stories): S, open
- D2 (at most 12 stories, each of one kind, no shared file under **Files:**): S, open
- D3 (each story's fields, quotes, decisions and Definition of Done): S, open
- D4 (taken and stale ideas removed, left ones kept): C, open
- D5 (`npm test -- scripts/backlog.test.ts` and `npm run verify -- --changed` pass): S and C, open

- S (D1, D2, D3, D5): landable. Batch the probes of the ruling ideas, settle their decisions, write the stories and `docs/plans/run-state/agent-ideas-refill-2026-12-25/S.md`.
- C (D4, D5): landable. Remove the idea files the stories took, and fix links to them.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- S (D1, D2, D3, D5): `docs/backlog/stories/`, `docs/plans/run-state/agent-ideas-refill-2026-12-25/S.md`
- C (D4, D5): `docs/backlog/ideas/agent-created/`, `docs/backlog/ideas/root-cause/`

## Open files

None.

## Facts

- `helper-summaries-effect.md` is outside the refill: the open story `recall-baseline` names it.
- `drill-texts-left-out.md` was left by the last two refills as not worth a story; the evidence is `R2.md` of `agent-ideas-refill-2026-12-23-2`.
- The story is docs-only (`conducting.md#docs-only`): no baseline, and `verify -- --since main` in place of the full `verify`.
- `hygiene-split-translate-read` (open, ready) splits `src/interpret/read.ts` and `src/interpret/translate.ts`, which three of the ideas name.

## Decisions settled

None yet.

## Decisions for the user

None for this story. The decisions the ideas hold go into the stories the refill writes.
