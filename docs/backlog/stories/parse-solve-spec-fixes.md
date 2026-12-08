---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": 6,
  "after": [],
  "related": [],
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Small fixes in the parser and the solver, and the leftovers of the Ageben spec work.

It runs in 2 parts, in this order (1. parse-solve-small-fixes; 2. ageben-spec-followups). Each part keeps its items, its change and its own Definition of Done; the story is done when every part's is met.

## Part 1: parse-solve-small-fixes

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

## Part 2: ageben-spec-followups

Finish the small leftovers of the Ageben spec work: the retie procedure's note on spec fixtures, the lending fixture's spelling slips, `reading clashes` on a spec file, a readable topic heading in the rendered spec, and the read-back's pairing order.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`ageben-spec.md` P1): "`docs/meta/procedures/retie.md` *Tests* (line 57) names only the solver fixtures; since RT, `retie-docs` also reties `src/spec/fixtures/*.spec.ab` (no golden). Add after \"rebuilds the `solve-*.lp` golden of each one it changes.\": \"Spec fixtures (`src/spec/fixtures/*.spec.ab`) are retied the same way; they have no golden.\""
- 2026-12-07 (`ageben-spec.md` P2): "`src/spec/fixtures/lending.spec.ab` carries S1 spelling slips the audit found (`lending.findings.md`, *Classes* and *Spot check*): respell R10 (`zunoxemunar`, not `zunoxemunor`), L9, D7, R6 and F12 with the fixes given there, and G1 with `analohaha`."
- 2026-12-07 (`ageben-spec.md` P2): "`node scripts/reading.mjs clashes` on a `*.spec.ab` file prints `skipped: Expected … end of input` for each `@ id` line; skip `@` lines as `probe` does."
- 2026-12-07 (`ageben-spec.md` P3): "`renderSpec` (`src/spec/render.ts`) heads each topic group with the raw root (`odoze`), which a reviewer who reads no Ageben cannot read; give `SpecTopic` (`src/spec/types.ts`) the topic word's gloss in `specRecords` (`src/spec/ir.ts`) and show it beside the root."
- 2026-12-07 (`ageben-spec.md` P4): "`readback` (`src/spec/readback.ts`) pairs each spec sentence with the first unused summary sentence whose claim matches, so a spec sentence can take a later sentence's copy (D1~s10, R2~s21, R3~s23, P4~s28 in `lending.findings.md`, *Pilot run*) and D9, R6, R9 and P5 show as missing though the summary states them; pair identical text first, then the first match."

**State at the refill (2026-12-08):** all five stand. `retie.md` line 57 still names only `src/interpret/fixtures/*.txt`, while `scripts/retie-docs.ts` and `src/retie/fixtures.ts` handle `spec.ab` files. `lending.spec.ab` still has R10 (line 152) with the full name `zunoxemunan` in each clause, and G1 (line 6), L9 (line 53), D7 (line 76), R6 (line 140), F12 (line 120) as the findings describe (`src/spec/fixtures/lending.findings.md` lines 39, 50, 51, 56, 103). `node scripts/reading.mjs clashes src/spec/fixtures/check-solve-clash.spec.ab` prints a `skipped: Expected …` line for each `@ id` line and each `= English` line. `SpecTopic` (`src/spec/types.ts` line 39) is `{ root, ending }`, set by `topicOf` (`src/spec/ir.ts` line 22), and `renderSpec` writes `Topic <code>root</code>, ending …` (`src/spec/render.ts` line 79). `readback` (`src/spec/readback.ts` line 78) takes the first unused matching summary sentence in one pass.

**The change.**
1. `docs/meta/procedures/retie.md` line 57: add the item's sentence after *rebuilds the `solve-*.lp` golden of each one it changes.*, word for word.
2. `src/spec/fixtures/lending.spec.ab`: respell R10 with resumes (`zunoxemunan danaxageran vayebel xan zunoxemunar demunal varuyol xan zunoxemunar dwuder voboham.`, findings line 39), L9, D7 and R6 with the forms the findings tables give (lines 50, 51, 56: D7 and R6 take *on the due date* `herom blarum` / *by the due date* `habam blarum` for `harum`), F12 with the published root `aboro` for *computes*, and G1 with `analohaha` for *library*; check every new line with one batched `node scripts/parse.mjs --check-lexicon` call and its `= English` line with `--llm-prompt`. Update the tests or goldens that read this fixture (`grep -rl 'lending.spec' src scripts --include='*.test.ts'`).
3. `conversationLog` (`src/interpret/cli.ts` line 292): skip `@ id` lines and `= English` lines before `parseConversation`, as the probe reader does (`src/interpret/probe.ts` line 96), keeping each turn's file line number; add a test.
4. Add `gloss` to `SpecTopic`, fill it in `topicOf` from the topic word's gloss (the morph gloss of the linker or topic link's word), and have `renderSpec` show it beside the root (*Topic `odoze` (gloss)*); update `src/spec/render.test.ts`.
5. In `readback`, pair in two passes: first each spec sentence with an unused summary sentence of identical text whose claim matches, then the rest with the first unused match, as now; add a test where a later identical sentence would be taken by an earlier spec sentence.

**Files:** `docs/meta/procedures/retie.md`, `src/spec/fixtures/lending.spec.ab` (and its findings or golden files if a test reads them), `src/interpret/cli.ts`, `src/spec/types.ts`, `src/spec/ir.ts`, `src/spec/render.ts`, `src/spec/readback.ts`, their tests.

**Definition of Done:** `node scripts/reading.mjs clashes src/spec/fixtures/check-solve-clash.spec.ab` prints no `skipped:` line; `node scripts/parse.mjs --check-lexicon` parses every line of `lending.spec.ab`; `npm test -- src/spec` and `npm test -- src/interpret/cli.test.ts` pass (or the test file that covers `conversationLog`); `npm run verify -- --changed` passes.
