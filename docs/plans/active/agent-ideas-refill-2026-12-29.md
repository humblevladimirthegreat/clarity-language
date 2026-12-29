# agent-ideas-refill-2026-12-29

**Status:** IN PROGRESS, 2026-12-29, phase 1.

**Landable cut:** none (no cluster is committed yet)

The story's Definition of Done is the one of `agent-ideas.md#refill`, with `{story}` read as this story's id. Eighteen idea files: nine in `docs/backlog/ideas/agent-created/`, nine in `docs/backlog/ideas/root-cause/`.

## Work map

- D1 (`S.md` names every idea file, committed with the stories): S, open
- D2 (at most 12 stories, each of one kind, no shared file under **Files:**): S, open
- D3 (each story's fields, quotes, decisions and Definition of Done): S, open
- D4 (taken and stale ideas removed, left ones kept): C, open
- D5 (the backlog tests and `npm run verify -- --changed` pass): S and C, open

- S (D1, D2, D3, D5): landable. Batch the probes of the ruling ideas, settle their decisions, write the stories and `docs/plans/run-state/agent-ideas-refill-2026-12-29/S.md`.
- C (D4, D5): landable. Remove the idea files the stories took, and fix links to them.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- S (D1, D2, D3, D5): `docs/backlog/stories/`, `docs/plans/run-state/agent-ideas-refill-2026-12-29/S.md`
- C (D4, D5): `docs/backlog/ideas/agent-created/`, `docs/backlog/ideas/root-cause/`

## Open files

None.

## Facts

- Outside the refill, since an open story names them: `helper-summaries-effect.md` (`recall-baseline`), `solver-answers-what-pages-settle.md` and `solver-reads-taught-words.md` (`solver-unread-sentences-2026-12-28`, running).
- `drill-texts-left-out.md` was left by the last three refills as not worth a story; the evidence is `R2.md` of `agent-ideas-refill-2026-12-23-2`.
- The story is docs-only (`conducting.md#docs-only`): no baseline, and `verify -- --since main` in place of the full `verify`.
- The plan of the stories: five `ruling` stories for the four ideas on pages, parser and solver, grouped by the pages they edit so that no two share one, and seven `root-cause` stories. That is the cap of 12.

## Decisions settled

- How the ruling ideas split (autonomous, Code shape): by the pages they edit and not by engine, since the parser table and the solver table of `rulings-pending-claims.md` name the same pages.

## Decisions for the user

None for this story. The decisions the ideas hold go into the stories the refill writes.
