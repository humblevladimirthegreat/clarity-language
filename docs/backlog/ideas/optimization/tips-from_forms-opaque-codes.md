# Tips from forms-opaque-codes

**Status:** IDEA, 2026-12-23 (retro of `forms-opaque-codes.md`).
**Related:** `scripts/test-doc-reads.ts`, `drill-baseline-counts-corpus.md`

Seven phases, one owner each (P1 `fcc3982e`, P2 `10b1f2ee`, P3 `15feca9d`, P4 `c0fb6ec7`, P5 `d0b6d80d`, P6 `53f33847`, P7 `9e9b5d63`), no leaves, four rebases: 13.7M weighted tokens, $41.80. The owners ran for about 192 min in all. Costs below are weighted tokens from the token report; "avoidable" figures are estimates.

## Problem

Token findings:

2. **The drill baseline fails on text counts that `main` moved.** About 220k avoidable, and about 8 critical-path minutes. P7, calls 72 to 78 (263k): the full drill showed 20 sets with only `texts` moved. The owner drilled those 20 sets at the fork (7.4 min with nothing else running), wrote the counts with a script, and recorded a decision. This is the third story to do so. With the compare passing on counts alone, reading the result would have cost one call.
5. **A full verify started beside the step that would have shown its failure.** About 70k avoidable, and about 2 minutes. P6 sent `test-doc-reads -- --write` (call 61) and `engine-diff` with the full verify (call 62) in one message. By the owner's report, the recording step had already flagged `src/parse/lookahead-cache.test.ts`, whose path to `tokenize.ts` the C6 move had broken. The full verify then failed on it, and calls 66 to 68 fixed it and verified again. `test-doc-reads` prints `failed while recording (entry kept)` and still exits 0.

The waits on the shared heavy lock (8.7 min over the run, 4.0 of them in P3, before its `engine-diff`) are already the ledger's `heavy-slot-wait`, marked done, and are left out here.

## Sketch

2. Already written down twice: `drill-baseline-counts-corpus.md` and sketch 1 of `tips-from_forms-words-as-parts.md` both have `--drill --compare` print a grown `texts` count without failing. Build it before the next story of the epic runs, since `forms-composed-members`, `forms-drill-moves-by-parts` and `forms-vowel-series-codes` each ask for a passing compare. Confidence: high. **Tier:** `needs-user: it loosens what makes a check fail, and changes a file under src/`. **Probe:** `bash /forms(\.ts)? (-- )?--drill.*--compare/`
5. `scripts/test-doc-reads.ts`: exit 1 when a test failed while recording, and end that line with `run npm test -- FILE before the full verify`. A phase owner then chains the two as `test-doc-reads -- --write FILE… && npm run verify`. Confidence: medium. **Tier:** `deferred: a later retro finds a full verify that failed on a test the recording step had named`. **Probe:** `phase-owner: bash /test-doc-reads -- --write/`

## Sizes

The story was first sized at 4, forecast at 6 by phase 1's map, and ran 7; the user added D12 after phase 5, which became cluster C10. The map was close, so the miss was the writer's. What drove the cost was turning about 250 sites that read letters into lookups by job, across four engines, at about one phase a cluster.

- `forms-vowel-series-codes`: 2 to 3. It does the same to about 220 sites of the seam vowels, and also changes the grammar rows and construction ids. The interior check this story built should list many of the sites, so it needs less than the ratio's 4.
- `forms-composed-members`: left at 3. Its work is a new member kind in the form tables and the readers of members' parts, not a type threaded through the engines.
- `forms-drill-moves-by-parts`: left at 2. It replaces the drill's move rules and some form tables, a different kind of work.
- `forms-drill-at-boundary`: left at 1. It changes when the merge runs the drill, with its test and docs.
- `forms-tree-trade-trial`: left at 1. It is a trial in a scratch worktree.
- `design-search-whole-inventory` and `design-search-letters-and-landing`: left at 2 each. They change one tool, with no engine call path to thread.
- The other open stories do unrelated work.
