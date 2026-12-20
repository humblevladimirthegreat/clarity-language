---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "meta-doc",
  "audit": "auto"
}
---
Reword the sentences the `meta-content` rules flag on four engine and tool pages under `docs/meta/`: the check thresholds and measurements stated in prose, and two sentences that another page already keeps.

**Findings:**

- `meta-content: docs/meta/hygiene-checks.md:27: history: 5 s (duration)`
- `meta-content: docs/meta/hygiene-checks.md:28: history: 100 tokens (token count)`
- `meta-content: docs/meta/interpreter-hosts.md:34: restated: needs the fix is a classification row on a grammar row classification table (13 words, also at docs/meta/interpreter.md:171)`
- `meta-content: docs/meta/interpreter.md:171: restated: needs the fix is a classification row on a grammar row classification table (13 words, also at docs/meta/interpreter-hosts.md:34)`
- ``  ``
- `meta-content: docs/meta/structural-search.md:48: history: 2026-12-20 (date)`
- `meta-content: docs/meta/structural-search.md:48: history: 4 s (duration)`
- `meta-content: docs/meta/structural-search.md:48: history: 6 s (duration)`
- ``  ``


**The change.**

1. `docs/meta/hygiene-checks.md:27` (the `test-cost` row): say *a test file or a test over its budget* in place of *a test file over 5 s or a test over half a second*; `testing.md#test-cost` keeps the budgets, and the row already links there.
2. `docs/meta/hygiene-checks.md:28` (the `copies` row): drop *of 100 tokens or more* and say the stretch is at least the length `COPY_TOKENS` sets in `scripts/lib/hygiene-linters.ts`.
3. `docs/meta/interpreter-hosts.md:34` (rule 8, *Walk no parse tree*) restates `docs/meta/interpreter.md:171` (*Parse or reading*), which keeps it: `interpreter.md` owns the reader and the classification table by `AGENTS.md`'s routing. Cut rule 8 to its bold head and a link, *Walk no parse tree* for meaning, then `[parse or reading](interpreter.md#parse-or-reading)`, adding no rule. `interpreter.md` does not change.
4. `docs/meta/mind-map.md:12` and `docs/meta/structure-highlighting.md:12` open with the same run, *Walk the parse tree. It reads only the readings from `readParse`*. `structure-highlighting.md` keeps its line, which carries its own example and test; reword `mind-map.md:12` so it shares no run of words with it, keeping what it says the map reads (the readings, their words, each word's gloss, a topic root's emoji seed). `structure-highlighting.md` does not change.
5. `docs/meta/structural-search.md:48`: cut the date and the durations (*2026-12-20*, *2 to 4 s*, *4 to 6 s*) and keep the reasons: the first search reads every passage's log, and shipping readings saves only the log build, since each search still parses every passage's window again with the query (`readQuestion`).

**Files:** `docs/meta/hygiene-checks.md`, `docs/meta/interpreter-hosts.md`, `docs/meta/mind-map.md`, `docs/meta/structural-search.md`

## Definition of Done

- `npm run -s hygiene -- --check meta-content` lists none of the story's files.
- `npm run lint:meta-docs` passes.
- `npm run verify -- --changed` passes, run once, last.
