---
{
  "epic": "hygiene.md",
  "after": [
    "ageben-marked-in-tests"
  ],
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
Take the measured times and the date out of five sentences on three tool pages. No rule is added and no step changes. It waits on `ageben-marked-in-tests`, which edits `full-check.md`.

**Findings:**

- `meta-content: docs/meta/full-check.md:39: history: 4 minutes (duration)`
- `meta-content: docs/meta/full-check.md:41: history: 4 minutes (duration)`
- `meta-content: docs/meta/full-check.md:50: history: 14 days (duration)`
- `meta-content: docs/meta/plan-planner.md:116: history: 6 s (duration)`
- `meta-content: docs/meta/test-caches.md:34: history: 19.6 s (duration)`
- `meta-content: docs/meta/test-caches.md:34: history: 20.7 s (duration)`
- `meta-content: docs/meta/test-caches.md:34: history: 2026-12-26 (date)`
- `meta-content: docs/meta/test-caches.md:34: history: 209 s (duration)`
- `meta-content: docs/meta/test-caches.md:34: history: 218 s (duration)`

**The change.** Say what the figure tells the reader, without it. Lines are this refill's commit.

1. `docs/meta/full-check.md:39`: *`word-diff` reverses each listed choice of the word grammar, in about 4 minutes*: cut the time.
2. `docs/meta/full-check.md:41`: *the drill in `forms-drill`, about 4 minutes, take a heavy-build slot*: cut the time. What follows, that the solver's checks run for most of an hour and a held slot would stop every other verify, is the reason and stays.
3. `docs/meta/full-check.md:50`: *once it is more than 14 days old*: name the constant that holds the limit, `PASSES_LIMIT_DAYS`, in place of the figure.
4. `docs/meta/plan-planner.md:116`: *takes about 6 s to find; most goals take well under a second, and one that nothing brings about under a third of one*: keep that the longest shortest plan in the sandbox is one of seven, under the limit of 8, and that a goal nothing brings about is told quickly, without the times.
5. `docs/meta/test-caches.md:34`: the sentence from *Recording costs no time that shows* to *(2026-12-26)* holds all five of its findings: end it at *shows*.
6. Reread each sentence beside its old form: whatever a reader could act on before is still there.

**Files:** `docs/meta/full-check.md`, `docs/meta/plan-planner.md`, `docs/meta/test-caches.md`

## Definition of Done

- `npm run -s hygiene -- --check meta-content` lists none of the story's files.
- `npm run lint:meta-docs` passes.
- `npm run verify -- --changed` passes, run once, last.
