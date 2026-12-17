# Handoff: rulings-checkpoint-order

**Status:** IN PROGRESS, 2026-12-17, phase 1 preflight.

## Work map

- D1: the ruling lands, with its `src/grammar/agent-rulings.tsv` line. Cluster C3. Open.
- D2: `drill-generation.md#recycle` and `learning-levels.md#cross-doc-path` say a checkpoint recycles every page before it in the reading order. Cluster C3. Open.
- D3: a tool's `--write` writes each stage page's `checkpoint.path` from its reading-order position, and a check the build runs fails on drift. Clusters C1 (tool and check), C2 (the write). Open.
- D4: the readers of `checkpoint.path` read the new values unchanged; generated output regenerated. Cluster C1 (readers need no change: `src/core-vocabulary.ts` already orders by reading order, `src/page-contracts.ts` only describes the field, `scripts/allowlist.ts` prints it; no committed output prints `path`). Open.
- D5: `npm run lint:ageben` runs after the change; each drill a reading-order recycle rules out is fixed. Cluster C4. Open.
- D6: `npm run engine-diff -- --diff` shows no difference. Cluster C4. Open.
- D7: `grammar-rows -- --check`, `unassigned-rows -- --check`, `grammar-rows -- --rulings`. Cluster C4. Open.
- D8: `npm run round-trip -- --check`. Cluster C4. Open.
- D9: `npm run build` clean. Cluster C4. Open.
- D10: `npm run verify -- --changed`. Cluster C4. Open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1, the path tool and its check (D3, D4): `src/lint/allowlist.ts`, `src/lint/allowlist.test.ts`, `scripts/allowlist.ts`, `src/lint/checkpoint-inventory.ts`, `src/lint/checkpoint-inventory.test.ts`, `scripts/lint-ageben-docs.ts` (the `lintCheckpointInventory` call near line 323), `src/lint/hints.ts` (`checkpointInventory` hint).
2. C2, the write (D3): `npm run allowlist -- --write` over every stage page's front matter under `docs/grammar/beginner/`, `docs/grammar/intermediate/`, `docs/grammar/advanced/`, a fenced commit of its own.
3. C3, the docs and the ruling (D1, D2): `docs/meta/procedures/drill-generation.md` (`#recycle`, `#slots`, the `path` bullet of `#allowlist`), `docs/meta/learning-levels.md` (`#cross-doc-path`), `src/grammar/agent-rulings.tsv`.
4. C4, the checks (D5, D6, D7, D8, D9, D10): drills `lint:ageben` flags, if any; no other file planned.

## Open files

None.

## Facts

- Reading order: `pathPages()` in `docs/grammar/.vitepress/lib/reading-order.ts` (orientation, then each band's sittings, review last); `pageRelPath(page)` gives the disk path.
- `loadAllowlist()` in `src/lint/allowlist.ts` reads every page's `checkpoint` front matter; `AllowlistRow.path` is a string, `""` when none. `editFrontMatter` is in `src/lint/page-front-matter.ts`.
- The build runs `lint:ageben` (`scripts/lib/build-jobs.ts`), whose `checkpoint-inventory` check is `lintCheckpointInventory` in `src/lint/checkpoint-inventory.ts`.
- `npm run peel-band` gives a new sitting a `generate` entry with no `path`; the drift check then names it until `--write` runs.

## Decisions settled

- **Numbering.** Autonomous (code shape): `path` is the page's 1-based position among the stage sittings that have a `checkpoint` entry, counted across all three bands in reading order (orientation pages and level reviews take no number); a `skip` page keeps its number. Numbers are unique, so Intermediate and Advanced follow Beginner without a band rule.
- **Same-slot siblings.** Autonomous (pages and tools in line): with every page given its own number no two pages share a slot, so the recycle rule's sibling exception leaves nothing out; `#slots` and its table go, and a page's `notes` still name what it must not test.
- **The ruling.** Option (a), path written from the reading order, adopted as the story states; logged as `precedent`, medium, load-bearing, target `learning-levels.md#cross-doc-path`.
