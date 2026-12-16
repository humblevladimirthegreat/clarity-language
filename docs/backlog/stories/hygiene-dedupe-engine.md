---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "language",
    "tooling"
  ],
  "kind": "dedupe",
  "audit": "auto"
}
---
Move six blocks of code repeated under `src/` into one function or table each, and call it from every copy.

**Findings:**

- `copies: src/find/edits.ts:168: 11 lines repeated at src/find/rewrite.ts:365-375`
- `copies: src/find/rewrite.ts:408: 13 lines repeated at src/find/rewrite.ts:445-457`
- `copies: src/interpret/translate-conditions.ts:402: 8 lines repeated at src/interpret/translate-sake.ts:58-65`
- `copies: src/interpret/translate-helpers.ts:204: 7 lines repeated at src/interpret/translate-helpers.ts:214-220`
- `copies: src/interpret/translate-say.ts:51: 7 lines repeated at src/interpret/translate-say.ts:88-94`
- `copies: src/parse/morph-gloss-tables.ts:164: 34 lines repeated at src/realize/details.ts:68-101`

**The change.**

1. Run `npm run engine-diff -- --save --reuse` before the first edit.
2. `src/find/edits.ts:168-178` (`applyWordChanges`) and `src/find/rewrite.ts:365-375` patch planned word replacements from the end: make the loop one function in the module that owns it and call it from both.
3. `src/find/rewrite.ts:408-420` and `:445-457` filter span patches that no longer parse: one function in `rewrite.ts`, called from both.
4. `src/interpret/translate-conditions.ts:402-409`, `src/interpret/translate-sake.ts:58-65` and `src/interpret/translate-say.ts:51-57` / `:88-94` each end a reading the same way (the unused-parts check, then the accounting set): one helper beside the translator's other helpers (`translate-helpers.ts`), returning the `leave` result when parts are unused; each caller keeps its own last lines (`readings.push` and `lines.push`, or `wraps.set`).
5. `src/interpret/translate-helpers.ts:204-210` (`becauseDenied`) and `:214-220` (`hingeDenied`) find the one denied member of a `thul` stance list the same way: one helper that returns that frame, and each function keeps its own gloss test.
6. `src/parse/morph-gloss-tables.ts:164-197` and `src/realize/details.ts:68-101` (`EXTRA_NOUN`) hold the same thirty extra-noun hook labels: keep the table in `morph-gloss-tables.ts`, export it, and have `details.ts` import it (the realizer already reads the parser's tables); the parser's table keeps its two extra rows.
7. Run `npm test -- FILE` for each changed module's tests.

**Files:** `src/find/edits.ts`, `src/find/rewrite.ts`, `src/interpret/translate-conditions.ts`, `src/interpret/translate-sake.ts`, `src/interpret/translate-say.ts`, `src/interpret/translate-helpers.ts`, `src/parse/morph-gloss-tables.ts`, `src/realize/details.ts`

## Definition of Done

- `npm run -s hygiene -- --check copies` lists none of the story's files.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` shows no change after the last.
- `npm run round-trip -- --check` passes.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.

## Open decisions

1. **The realizer's import of the parser's extra-noun table.** Item 6 has `src/realize/details.ts` import the extra-noun labels from `src/parse/morph-gloss-tables.ts`. The realizer's import allowlist (`REALIZE_IMPORTS` in `src/realize/meaning.test.ts`, `docs/meta/realizer.md#meaning-view`) does not name that file, and adding to an allowlist is the user's call.
   - (a) Add `"src/parse/morph-gloss-tables.ts": { names: ["EXTRA_NOUN"] }` to `REALIZE_IMPORTS`, and say on `realizer.md` that the realizer reads the parser's hook labels.
   - (b) Re-export `EXTRA_NOUN` from `src/parse/gloss-inverse.ts`, which the allowlist already lets the realizer import whole; no allowlist change.
   - (c) Keep the realizer's own copy with a test that holds the two equal (the keep-a-copy rule of `realizer.md`), and leave this pair out of the hygiene item.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). One table of hook labels, and the entry names only that table, so the allowlist still keeps readings out; (b) widens nothing on paper but routes around the rule.

   **User decision (2026-12-16):** (a). One table of hook labels, and the entry names only that table, so the allowlist still keeps readings out; (b) widens nothing on paper but routes around the rule.
