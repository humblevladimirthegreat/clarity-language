# The Inspect page's example search off the main thread

**Status:** IDEA, 2026-12-20. From the follow-ups refill `follow-ups-refill-2026-12-20`, one item of `search-examples`, phase 1.

**Related:** [`PassageSearch.vue`](../../../grammar/.vitepress/components/PassageSearch.vue), [`src/search/passage.ts`](../../../../src/search/passage.ts), [`src/search/search.ts`](../../../../src/search/search.ts), [structural-search.md#corpus](../../../meta/structural-search.md#corpus).

## Problem

The first search over the grammar's examples on the Inspect page holds the main thread for several seconds. In Node it takes about 4 s to read the logs of the 5,586 passages, then 4 to 6 s for each query, nearly all of it in `readQuestion` parsing each passage's window again with the query. Every later query costs the 4 to 6 s again. `run` in `PassageSearch.vue` (line 59) yields once with `setTimeout` and then calls `search` on the main thread. `examplePassages` (`passage.ts:30`) makes one passage per span, so a text that appears in several places (4,195 distinct texts) is read and asked once for each place.

## Sketch

Two steps, each worth doing alone:

1. **Ask each distinct text once.** `examplePassages` groups the spans by text and makes one passage per text, with its id naming every span index. A match then cites every place the text appears. In Node this saves about a quarter of the time, and a unit test in `src/search/passage.test.ts` can prove it.
2. **Run the search in a Web Worker.** The worker loads the tables and the example passages, and runs `search`. The page posts the query and gets back a result it can show. The site's Vite config already sets `worker.format: 'es'` (`docs/grammar/.vitepress/config.ts`, line 94).

## Open questions

1. **What crosses the worker boundary?** A `SearchResult` holds readings, terms and the log, and `matchWords` compares readings by identity. Options: (a) the worker returns a plain result (each match's heading, labels, answer text, sentence and span ids) and the page needs nothing else for the examples corpus, since an example match marks no words; (b) structured-clone the whole result. **Recommendation (medium):** (a), and only for the examples corpus; a pasted passage stays on the main thread, since `matchWords` needs its readings.
2. **How is it checked?** Step 1 is cloud-safe: a Node test of the grouping and of the cited places. Step 2 needs a browser to show that the page stays responsive, so a story that holds it is not cloud-safe. **Recommendation (high):** split the two steps into two stories, or mark one story as not cloud-safe.
