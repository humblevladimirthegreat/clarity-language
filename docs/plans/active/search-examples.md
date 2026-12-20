# search-examples: handoff

**Status:** IN PROGRESS, 2026-12-20, phase 1 preflight.
**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (the build-time loader collects every sentence example span with `src/find/examples.ts`, each one passage with its page and section anchor): C1, open.
- D2 (the Inspect search box chooses between the pasted passage and the grammar's examples; an examples match links to its section): C1 (the component), C2 (the page text), open.
- D3 (a span the interpreter does not read is listed under *Not read* with its page): C1, open.
- D4 (text or readings, chosen by measured payload and first-search time, recorded here): C1, measured at preflight (see **Facts**).
- D5 (`docs/meta/structural-search.md` states the corpus): C2, open.
- D6 (`npm run build` passes): C2, open.

- C1 (D1, D2, D3, D4): not landable (the new corpus control without its page text).
- C2 (D2, D5, D6): landable.

Forecast: one phase (C1 about 25k, C2 about 10k by `outline --cluster`, no fixed phase: one engine, no grammar row); the story's `size` 1 holds.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1 (D1, D2, D3, D4), the corpus and the box: new `src/search/corpus.ts` (Node: collects the spans of every page under `docs/grammar` with `collectPageSpans`, `CORPUS_PARSER`), new `src/search/corpus.test.ts`, `src/search/passage.ts` (browser-safe `examplePassages`), `src/search/passage.test.ts`, `src/search/browser.ts`, new `docs/grammar/.vitepress/lib/search-examples.data.ts`, `docs/grammar/.vitepress/components/PassageSearch.vue`, `scripts/lib/test-doc-reads.json` (by `test-doc-reads --write`).
2. C2 (D2, D5, D6), the docs: `docs/grammar/inspect.md` (its `## Search` section and controls table), `docs/meta/structural-search.md` (a `## Corpus` section, the site bullet of *Where it runs*), then `npm run build` and the style tail on the Search section.

## Open files

none.

## Facts

- Measured at preflight (Node, `tmp/scratch/examples-probe.ts`, 2026-12-20): 5586 sentence spans over every page under `docs/grammar` (4195 distinct texts), all of which parse today; collecting them takes about 6.8 s at build.
  - **Text:** a JSON payload of about 433 kB (39 kB gzipped); the first search builds every passage's log (about 2.1 s) and then searches (about 4.3 s for `yel zar bazozon varal.`); a later search reuses the logs.
  - **Readings:** the logs serialized come to 13.5 MB by `v8.serialize` (964 kB gzipped) or 58.7 MB as JSON (1.38 MB gzipped), parsing that JSON takes 0.7 s, and JSON loses the logs' Sets and Maps. The first search still takes about 4.3 s, since `readQuestion` parses each passage's window again with the query (about 5.2 s over all the passages), so shipping readings saves only the 2.1 s log build.
- Page links: the site rewrites `beginner/`, `intermediate/` and `advanced/` pages to the root (`config.ts` `rewrites`), and a component links with `withBase('/' + page.replace(/\.md$/, '.html') + '#' + anchor)`, as `EnglishHelper.vue` does.
- Section anchor: the id of the nearest heading before the span, from `grammarHeadings` in `src/lint/grammar-anchors.ts`.
- Approach check: none called for (one corpus, not cases of a recipe).

## Decisions settled

- **Ship text** (class: local, by D4's own measure): a payload about 31 times smaller in raw size and 25 times smaller gzipped, against a first search only about 2.1 s slower; see **Facts**.
- **Struck-out spans are left out** (class: local): a `~~…~~` span is a deliberately wrong example, and searching it would file a wrong sentence under *Asserted*; `docs/meta/structural-search.md` says so.
