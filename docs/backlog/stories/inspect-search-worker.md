---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "tooling",
    "learner"
  ],
  "kind": "feature",
  "audit": "review"
}
---
Makes the Inspect page's search over the grammar's examples ask each distinct text once and run off the main thread, in a Web Worker, so the page stays responsive while it searches.

**Ideas:**

- `inspect-search-worker.md`, *The Inspect page's example search off the main thread*:

  > The first search over the grammar's examples on the Inspect page holds the main thread for several seconds. In Node it takes about 4 s to read the logs of the 5,586 passages, then 4 to 6 s for each query, nearly all of it in `readQuestion` parsing each passage's window again with the query. Every later query costs the 4 to 6 s again. `run` in `PassageSearch.vue` (line 59) yields once with `setTimeout` and then calls `search` on the main thread. `examplePassages` (`passage.ts:30`) makes one passage per span, so a text that appears in several places (4,195 distinct texts) is read and asked once for each place.

  Its sketch:

  > Two steps, each worth doing alone:
  >
  > 1. **Ask each distinct text once.** `examplePassages` groups the spans by text and makes one passage per text, with its id naming every span index. A match then cites every place the text appears. In Node this saves about a quarter of the time, and a unit test in `src/search/passage.test.ts` can prove it.
  > 2. **Run the search in a Web Worker.** The worker loads the tables and the example passages, and runs `search`. The page posts the query and gets back a result it can show. The site's Vite config already sets `worker.format: 'es'` (`docs/grammar/.vitepress/config.ts`, line 94).

**State at the refill (2026-12-22):** holds, judged from the code (not timed). `run` in `docs/grammar/.vitepress/components/PassageSearch.vue` yields once (`setTimeout(done, 0)`, line 67) and then calls `search(query.value, passages, …)` on the main thread (line 69), over `examplePassages(...)` (line 49); `src/search/passage.ts:30-31` still makes one passage per span (`spans.map((span, i) => passageOf(String(i), span.text, tables))`). No `new Worker` or `?worker` import exists under `docs/grammar/.vitepress` or `src/search`; `docs/grammar/.vitepress/config.ts:94` sets `worker.format`.

The page check needs a browser, so the story is not cloud-safe (`cloud: false`).

## Open decisions

1. **What crosses the worker boundary.** A `SearchResult` holds readings, terms and the log, and `matchWords` compares readings by identity.
   - (a) The worker returns a plain result (each match's heading, labels, answer text, sentence and span ids), and only for the examples corpus, since an example match marks no words; a pasted passage stays on the main thread, since `matchWords` needs its readings.
   - (b) Structured-clone the whole result.

   **Class:** autonomous, Code shape.
   **Recommendation (medium):** (a): the page needs nothing else for an example match, and a plain result has no identity for the clone to break.

   **User decision (2026-12-22):** (a): the page needs nothing else for an example match, and a plain result has no identity for the clone to break.

2. **One story or two.** Step 1 (one passage per distinct text) is cloud-safe and proved by a Node test; step 2 needs a browser to show that the page stays responsive.
   - (a) One story, not cloud-safe, as written.
   - (b) Split step 1 into a cloud-safe story of its own, and leave step 2 here.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). Step 1 alone saves about a quarter of the time and the page still freezes, so a learner sees the gain only with step 2; one story takes one review and one build.

   **User decision (2026-12-22):** (a). Step 1 alone saves about a quarter of the time and the page still freezes, so a learner sees the gain only with step 2; one story takes one review and one build.

## The change

1. Run `npm run engine-diff -- --save --reuse` first.
2. **One passage per text** (step 1). `examplePassages` (`src/search/passage.ts:30-31`) groups the spans by text and makes one passage per text, its id naming every span index, so a match cites every place the text appears. A test in `src/search/passage.test.ts` proves the grouping and the cited places, and that a text in several places is read once.
3. **The worker** (step 2, decision 1). A worker module beside the component (`docs/grammar/.vitepress/components/passage-search.worker.ts`, imported with Vite's `?worker`, which `config.ts:94` already formats as `es`) loads the tables and the example passages and runs `search`. `PassageSearch.vue` posts the query and shows the plain result; the first search loads the worker, and a later query reuses it. A pasted passage keeps the main-thread path. Nothing in the worker may import a Node API (`code-layout.md#browser-entries`).
4. Say where the search runs in `docs/meta/structural-search.md#corpus`.
5. Check in a browser that the Inspect page stays responsive while an example search runs: open it on `npm run dev`, start a search, and scroll or type while it runs.

**Files:** `src/search/passage.ts`, `src/search/passage.test.ts`, `docs/grammar/.vitepress/components/PassageSearch.vue`, `docs/grammar/.vitepress/components/passage-search.worker.ts`, `docs/meta/structural-search.md`.

## Definition of Done

- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run build`
- The Inspect page stays responsive in a browser while an example search runs, checked by hand as step 5 says.
- `npm run verify -- --changed`
