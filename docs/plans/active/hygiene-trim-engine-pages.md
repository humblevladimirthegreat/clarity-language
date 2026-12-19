# hygiene-trim-engine-pages: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 preflight.

**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (`hygiene --check meta-size` lists none of the story's pages): C1, C2; open.
- D2 (`lint:meta-docs` passes): C1, C2; open.
- D3 (`verify --changed` passes, run once, last): after C2; open.
- C1 (D1, D2): landable. Split `interpreter.md` (hosts, knowledge views to `interpreter-hosts.md`), `testing.md` (caches to `test-caches.md`), `realizer.md` (round trip to `round-trip.md`), `solver.md` (jobs to `solver-jobs.md`); trim `interpreter.md` `## Reader rules` and `### Equal readings`; retarget every link to a moved id; name each new page in its `AGENTS.md` row; records for the four new pages.
- C2 (D1, D2): landable. Trim `code-layout.md` (`## Script arguments`, `## Splitting a file`) and `hygiene-checks.md` (checks table); records.

Forecast: one phase (C1 about 25k tokens of reads, C2 about 6k), matching `size` 1.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1: `docs/meta/interpreter.md`, `docs/meta/interpreter-hosts.md`, `docs/meta/testing.md`, `docs/meta/test-caches.md`, `docs/meta/realizer.md`, `docs/meta/round-trip.md`, `docs/meta/solver.md`, `docs/meta/solver-jobs.md`, `AGENTS.md`, `docs/meta/wizard-game.md`, `scripts/lib/meta-docs-sizes.json`, `scripts/lib/meta-docs-task-sizes.json`, and the link sites: `src/spec/check-solve.ts`, `src/round-trip/trip-cache.ts`, `src/round-trip/trip-cache.test.ts`, `src/round-trip/round-trip.ts`, `src/round-trip/round-trip.test.ts`, `src/round-trip/round-trip-ratchet.test.ts`, `src/round-trip/ratchet-files.ts`, `src/round-trip/fields.ts`, `src/round-trip/fields.test.ts`, `src/round-trip/corpus.ts`, `src/realize/words.ts`, `src/realize/realize.ts`, `src/realize/gaps.ts`, `src/realize/frames.ts`, `src/realize/entries.ts`, `src/parse/gloss-doc-misses.ts`, `src/interpret/view.test.ts`, `src/interpret/view-told.ts`, `src/interpret/view-audit.test.ts`, `src/interpret/translate-types.ts`, `src/interpret/solve.test.ts`, `src/interpret/solve-questions.ts`, `src/interpret/solve-fill.test.ts`, `src/interpret/self-answer.ts`, `src/interpret/reply.ts`, `src/interpret/host.ts`, `scripts/verify.ts`, `scripts/test.mjs`, `scripts/spell-docs.ts`, `scripts/round-trip.ts`, `scripts/realize.ts`, `scripts/reader-fields.ts`, `scripts/lib/trip-cache-file.ts`, `scripts/lib/test-cache.ts`, `scripts/lib/build-jobs.ts`, `scripts/lib/build-job-cache.ts`, `scripts/build.mjs`, `scripts/build-job-reads.ts`, `docs/grammar/.vitepress/lib/dev-watch.ts`, `docs/backlog/ideas/plan-planner.md`, `docs/backlog/ideas/plan-executor.md`, `docs/backlog/ideas/agent-created/test-doc-reads-at-merge.md`, `docs/backlog/done/variant-ratchet-gate.md`, `docs/backlog/done/round-trip-disk-caches.md`, `docs/backlog/done/gap-classes-context-variants.md`.
2. C2: `docs/meta/code-layout.md`, `docs/meta/hygiene-checks.md`, `scripts/lib/meta-docs-sizes.json`, `scripts/lib/meta-docs-task-sizes.json`.

## Open files

none.

## Facts

- `npm run move-heading` moves only H3s between grammar sittings (`grammarFile`), so the meta moves are made by a scratch script that cuts by headings and rewrites every `page.md#id` link to a moved id; meta pages have no `movedFrom`.

## Decisions settled

- Moving the meta sections by script, not `move-heading` (implementation, the tool does not take meta pages): same result, every link rewritten.
- `AGENTS.md` routing rows name each new page in place, a few tokens each (implementation): the moved topics stay routed.
