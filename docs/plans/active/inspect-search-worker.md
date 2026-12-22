# inspect-search-worker: handoff

**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight).
**Landable cut:** none (no cluster is committed yet)

## Work map

Forecast: 1 phase (both clusters read about 29k by `outline --cluster`), as the story's `size` says.

- D1 `npm run engine-diff -- --diff`: C1, open.
- D2 `npm run round-trip -- --check`: C1, open.
- D3 `npm test`: C2, open.
- D4 `npm run build`: C2, open.
- D5 the Inspect page stays responsive in a browser during an example search: C2, open.
- D6 `npm run verify -- --changed`: C2, open.

Clusters:

- C1 (D1, D2): landable. One passage per distinct text, its id naming every span index, and the plain result a page can show.
- C2 (D3, D4, D5, D6): landable. The worker, the component on it, and the pages that say where the search runs.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2): `src/search/passage.ts`, `src/search/passage.test.ts`, `src/search/corpus.test.ts`, `src/search/browser.ts`.
2. C2 (D3, D4, D5, D6): `docs/grammar/.vitepress/components/PassageSearch.vue`, a new `passage-search.worker.ts` beside it, `docs/meta/structural-search.md`, `docs/grammar/inspect.md`.

## Open files

None.

## Facts

- Vite gives a worker bundle only `worker.plugins`, not the site's plugins, so VitePress's `*.data.ts` loader does not run inside a worker in the production build.

## Decisions settled

- What crosses the worker boundary: a plain result, for the examples only (the user, in the story).
- One story or two: one (the user, in the story).
- Who loads the example texts (autonomous, Code shape): the page loads them with the data loader, since it needs them for its links, and posts them to the worker with the first query; the worker builds the tables and the passages. The data loader does not run in a worker bundle.
