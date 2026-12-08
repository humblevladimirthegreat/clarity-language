---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Four small fixes in the parser and the solver: a misnamed solver helper, a doc link that no longer resolves, an uncached word-shape lookup on failed words, and a `bl-` error that blames a missing host when the host is there.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-06 (`optimization-refill-2026-12-06` S1): "two unrelated functions are named `isQuestionForce`: the export in `src/parse/resolve.ts` line 193 (a boolean test on a `LexWord`), and a local in `src/interpret/solve.ts` line 296 that returns a reading's frames other than force frames and question MAYs, so its name says the opposite of what it keeps; rename the local for what it returns."
- 2026-12-07 (`solve-clingo-questions-split.md` P1): "the doc comment of `maxBytes` in `SolveOptions` (`src/interpret/solve.ts` line 41) says `{@link MAX_PROGRAM_BYTES}`, which no longer resolves since the constant moved to `src/interpret/solve-clingo.ts`; name it as `` `MAX_PROGRAM_BYTES` (`solve-clingo.ts`) `` or import it there for the link."
- 2026-12-07 (`word-shape-leftovers.md` P1): "`parseWord` (`src/parse/word.ts`) looks up `wordShapeHit` on every failed call, since `wordMemo` caches the Peggy error, not the `WordParseError`; a cache keyed by surface would need clearing in `withWordShapeRows`, so the hit was left uncached."
- 2026-12-07 (`ageben-spec.md` P2): "`node scripts/parse.mjs 'zanaxageran gorel bl<loans>.'` says the `bl-` word \"needs one there\" though `gorel` stands right before it; the error should name the span after `bl-` instead."

**State at the refill (2026-12-08):** the solver's `isQuestionForce` now lives in `src/interpret/solve-questions.ts` (line 17, exported), called at `solve-questions.ts` line 86 and `src/interpret/solve.ts` line 300; the parser's `isQuestionForce` is `src/parse/resolve.ts` line 194 (also registered in `src/interpret/predicate-fns.ts` line 80, which stays). `solve.ts` line 41 still says `{@link MAX_PROGRAM_BYTES}`. `parseWord` (`src/parse/word.ts` lines 45 to 67) still calls `wordShapeHit(surface)` on each failed call; `withWordShapeRows` is `src/parse/word-shape-rows.ts` line 47. `node scripts/parse.mjs --check-lexicon 'zanaxageran gorel bl<loans>.' 'zanaxageran hewem bl<loans>.'` gives `bl<loans>: a bl- word completes the /ɡ/ /h/ or /th/ word right before it, so it needs one there …` for both, while `zanaxageran gorel blazozon.` parses; the error is thrown at `src/parse/enforce-word.ts` line 180 (`blNoHost`) whenever a `bl-` word is left unattached, host or not.

**The change.**

1. Rename the solver's `isQuestionForce` (`src/interpret/solve-questions.ts` line 17) for what it returns, the reading's frames that are neither force frames nor question MAYs (e.g. `framesBesideAsk`), and update its two callers. Leave the parser's `isQuestionForce` alone.
2. In `src/interpret/solve.ts` line 41, write `` `MAX_PROGRAM_BYTES` (`solve-clingo.ts`) `` in the comment, not a link, so `solve.ts` gains no import for a comment.
3. In `src/parse/word-shape-rows.ts`, memoize `wordShapeHit` by `text` and the `miss` option, and clear that memo whenever `withWordShapeRows` sets or restores its override, so a test's swapped rows are never answered from the memo. `parseWord` keeps calling `wordShapeHit`; update its comment at `word.ts` line 61. Add a case to `src/parse/word-shape-rows.test.ts`: a hit inside `withWordShapeRows` does not leak to a call after it.
4. In `src/parse/enforce-word.ts` (around line 180), when the unattached `bl-` word has a `/ɡ/`, `/h/` or `/th/` word right before it, the host is not what is missing: raise the error that names the `bl-` word's body (the span after `bl-`, here `<loans>`) as what fails, using an existing rejection whose message fits. If no existing rejection names a body that cannot stand after `bl-`, stop and report it rather than adding a rejection id, since a new one needs its own grammar row and doc. Keep `blNoHost` for a `bl-` word with no host before it (its reject list in `src/grammar/clause/core.ts` around line 241 is unchanged). Add the `gorel bl<loans>` case to `src/parse/invalid-forms.test.ts`.

**Files:** `src/interpret/solve-questions.ts`, `src/interpret/solve.ts`, `src/parse/word-shape-rows.ts`, `src/parse/word-shape-rows.test.ts`, `src/parse/word.ts`, `src/parse/enforce-word.ts`, `src/parse/invalid-forms.test.ts`.

**Definition of Done:** `npm test -- src/interpret/solve.test.ts src/parse/word.test.ts src/parse/word-shape-rows.test.ts src/parse/invalid-forms.test.ts src/parse/enforce-rows.test.ts` passes; `node scripts/parse.mjs --check-lexicon 'zanaxageran gorel bl<loans>.' 'zazozon varal blazozon.'` gives an error naming `<loans>` for the first and the unchanged `needs one there` error for the second; `grep -rn 'isQuestionForce' src/interpret` finds only the `predicate-fns.ts` import of the parser's function; `npm run verify -- --changed` passes.
