---
{
  "epic": "agent-ideas.md",
  "after": [
    "forms-spelling-code-types",
    "forms-opaque-codes"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ],
  "kind": "decision",
  "audit": "review"
}
---
Asks the user whether the shape rows get a value for a form as written, so that `HookForm.1` can state a hook word's form as spelled, then makes the change the answer names.

**Ideas:**

- `hook-form-written-capture.md`, *A hook word's form as written, in its shape row*:

  > The row `HookForm.1` gives a hook word's form as its `code` (`value: { code: "form" }`), whose ending a traded word parser decodes, while `hookShape` (`src/parse/classify.ts:817`) now reads the job from the word as written. So the row does not say what the hook sets spell, and each reader of the row has to step around the decoded form.

**State at the refill (2026-12-22):** holds. `HookForm.1` is `src/grammar/shape-rows.ts:64`, still `value: { code: "form" }`, and `hookShape` is now `src/parse/classify.ts:829`, reading `hookMembersOfSpelling(word.raw, …)` and stepping around the decoded ending through `hookParts`. Eleven other rows in `src/grammar/` give a `code` value (`HookPrefixVowels.1` at `:172`, `SeamVowel.1` at `:174`, `WritingMarker.1` at `:376`, `WritingDigitlessExp.1`, `.3` and `.5` at `:459-463`, `Digit.1` at `:464`, `SpeechCodeLetter.2` at `:530`, `SpeechDigitSeq.1` at `:573`, and the root and tail rows at `:621` and `:628`). None was found whose reader re-reads the word as written the way `hookShape` does; the vowel rows at `:172` and `:174` are the likeliest second users, should a trade of a vowel series land (inference, low: their readers were not traced). `forms-spelling-code-types.md` types a value as a *spelling* (the word as written) or a *code*, the nearest neighbour of a `written` value.

## Open decisions

1. **A written value for the hook form.** The row gives the hook's form as its `code`, whose ending a traded word parser decodes, while `hookShape` reads the job from the word as written, so the row does not say what the hook sets spell. A new value kind changes the format the rows' readers read.
   - (a) Add `written` as a general shape value beside `code`, state `HookForm.1` as written, and have `hookShape` read it from the row.
   - (b) Keep `code`, and say on `HookForm.1` and in `hookShape`'s comment why the reader takes the word as written.
   - (c) Leave it to `forms-spelling-code-types`, whose *spelling* type is the general form of (a): the user adds the hook form to that story's scope and turns this one down.

   **Class:** blocking, Maintainability.
   **Recommendation (medium):** (b). No second row was found that would read a `written` value, and once `forms-spelling-code-types` types the values, its spelling type gives (a) for every row at once; (b) keeps the row and its reader honest until then for two comments.

## The change

Written for the recommended pick.

1. Run `npm run engine-diff -- --save --reuse` first.
2. Under (b): a note on `HookForm.1` (`src/grammar/shape-rows.ts:64`) that its `code` is the decoded form, and a comment on `hookShape` (`src/parse/classify.ts:829`) saying why it reads the word as written (`hookMembersOfSpelling(word.raw, …)`) and that a spelling value from `forms-spelling-code-types` would let it read the row. Under (a): a `written` shape value in the shape rows' value type (`src/grammar/shape-rows.ts`, and the module that reads shape values), `HookForm.1` stated as written, `hookShape` reading it from the row, and each other row with a `code` value checked for a reader that steps around it the same way, `HookPrefixVowels.1` and `SeamVowel.1` first. Under (c), no change here.

**Files:** `src/grammar/shape-rows.ts`, `src/parse/classify.ts`.

## Definition of Done

- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run verify -- --changed`
