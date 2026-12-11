---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Record the doc reads of every test file `npm run test-doc-reads` lists as not recorded, so that a scoped verify stops running each of them for any doc change.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`meta-docs-lint-references.md` P1): `npm run test-doc-reads` lists many test files with no current record (for example `src/realize/*.test.ts` and `src/spec/*.test.ts`), so each of them runs for any doc change in a scoped verify; record them with `npm run test-doc-reads -- --write`.

**State at the refill (2026-12-11):** it holds. `npm run -s test-doc-reads` lists 69 test files as `not recorded` (for example `src/realize/numbers-digitless.test.ts` and `src/parse/word.test.ts`). The record is `scripts/lib/test-doc-reads.json`.

**The change.**

1. Run `npm run test-doc-reads -- --write` to record every test file (about 4 minutes), and commit `scripts/lib/test-doc-reads.json` alone. Recording every file, not only the listed ones, also refreshes the stale records.
2. If some file still shows as `not recorded` after the write, it reads no doc or fails when run alone. Name each such file in the handoff with the reason the tool prints, and leave it.

**Files:** `scripts/lib/test-doc-reads.json`.

## Definition of Done

- `npm run -s test-doc-reads | grep -c 'not recorded'` prints `0`, or only the files the handoff names.
- `npm run verify -- --changed` passes.
