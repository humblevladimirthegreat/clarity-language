**Status:** IN PROGRESS, 2026-12-20, phase 1 preflight.

**Landable cut:** none (C1, the trial, has not run yet).

## Work map

- D1: C1, open. The trial: in a scratch worktree at `tmp/scratch/trial`, trade `concrete` (`l`) and `named` (`n`) in `src/grammar/forms/word-ending-constructions.ts`, commit there, `npm run forms -- --map HEAD~1`, `npm run retie-docs -- --forms <map>` (dry run, then `--write`), `npm run build`, and `npm run engine-diff -- --forms FILE` with a candidate file trading the two jobs. Nothing of the worktree is merged; the branch changes only this handoff, so the story is docs-only.
- C1 (D1): landable (the branch holds no change of the trial; the results go in the phase report).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1): the trial. Files, all in the scratch worktree only: `src/grammar/forms/word-ending-constructions.ts:7-9` (the two members), the docs and sources `retie-docs --forms --write` rewrites, and a candidate file under the scratch worktree's `tmp/scratch/`.

## Open files

None.

## Facts

- `parser.WORD_ENDING_CONSTRUCTIONS` is row-driven in `src/forms/drill-baseline.json` (8153 texts, 0 differ); it holds back `ln`, `rl`, `rm`, `rn` and `rth`, not `concrete` or `named`.
- `parser.ENDINGS` and `parser.RESPECTIVELY_ENDINGS` name their members by `same:` to `parser.WORD_ENDING_CONSTRUCTIONS.<job>`, so the trade moves them with it.
- The candidate file is `{ "name": …, "trade": { "parser.WORD_ENDING_CONSTRUCTIONS": { "concrete": "n", "named": "l" } } }` (`docs/meta/design-search.md#candidate`).
- Follow-ups of 2026-12-20 from `forms-fragment-hand-tags` in `docs/backlog/follow-ups.md` list tags naming the wrong one of two members spelled alike; a fragment respelled wrongly for that reason is named as such, not counted against the tags.

## Decisions settled

None yet. The story leaves no decision open.
