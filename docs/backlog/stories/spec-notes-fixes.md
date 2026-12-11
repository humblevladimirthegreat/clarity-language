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
Respell the lending library's name in the spec read-back fixtures, and make stale doc references in `src/spec/`, `src/grammar/joins/`, `src/interpret/solve-questions.ts` and `src/claritish-editor/` agree with the pages they cite.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`parse-solve-spec-fixes.md` P1): `src/spec/fixtures/lending.spec.ab` now names the library `zanalohahan` (root `analohaha`, G1), but `src/spec/fixtures/lending-summary.spec.ab` and the `readback-*.spec.ab` fixtures still spell it `zanaxohahan`, so the lending read-back pilot (`npm run -s spec -- readback src/spec/fixtures/lending.spec.ab src/spec/fixtures/lending-summary.spec.ab`) now pairs sentences that differ by the name alone; respell the summary (and, for consistency, the readback fixtures) and check them with `node scripts/parse.mjs --check-lexicon`.
- 2026-12-09 (`meta-docs-engine-interpreter.md` P1): the `program` strings at `src/grammar/joins/structure.ts` lines 238 and 422 link `interpreter.md#matching` for details of `match()` (a clause-level genitive read as a detail; a ratio fitting its inverse) that the trimmed *Matching* section no longer states; cut the link from the two strings or point it at the code that states them.
- 2026-12-09 (`meta-docs-engine-solver-realizer.md` P1): `src/interpret/solve-questions.ts` line 235 cites row 5 of `docs/meta/solver.md#holders-and-say-words` for a note the trimmed page no longer states (a `z` / `d` / `b` say word's `Who` is its role filler); the comment states the note itself, so the cite can go.
- 2026-12-09 (`meta-docs-notes.md` P1): `src/spec/check.ts` lines 3 and 42 and `src/spec/cli.ts` line 51 refer to *the order of the checks table*, which `ageben-spec.md` no longer has; name `CHECKS` instead.
- 2026-12-09 (`meta-docs-notes.md` P1): `src/spec/readback.ts` line 2 cites `ageben-spec.md#implementation-and-read-back`, *step 3*; that section has no numbered steps.
- 2026-12-09 (`meta-docs-notes.md` P1): that a Claritish editor flow choice with no `label` takes the sheet's own English is now stated nowhere; add it to the `FlowSpec` doc comment in `src/claritish-editor/data.ts`.

**State at the refill (2026-12-11):** all hold. `src/spec/fixtures/lending.spec.ab` spells the library `zanalohahan` 15 times. `lending-summary.spec.ab` still spells it `zanaxohahan` (13 times), and so does each `readback-*.spec.ab` fixture (`allowed`, `dropped`, `extra`, `faithful`, `spec`, `twin`, `twin-spec`).

**The change.** Step 1 changes fixture text. The other steps change only comments and the two `program` strings.

1. **The name.** Replace `zanaxohahan` with `zanalohahan` in `src/spec/fixtures/lending-summary.spec.ab` and in all seven `src/spec/fixtures/readback-*.spec.ab`. The read-back fixtures are respelled too, so that every fixture names the library the same way. Use one `sed` over the named files, since this is a whole-word respelling of a name already in the lexicon. Then check the fixtures' sentences with `node scripts/parse.mjs --check-lexicon`. If `src/spec/readback.test.ts` or `src/spec/cli.test.ts` expects the old spelling in its output, update that expectation with the fixture.
2. **The two `program` strings** in `src/grammar/joins/structure.ts` (lines 238 and 422) link `[matching](interpreter.md#matching)` for details of `match()` that the trimmed section no longer states. Cut the link and its parentheses from both strings, and leave the sentence that states the behaviour. The code that holds it is `match()`, which a phase owner can name in a comment by the string if it wants one. These strings are rendered onto grammar pages, so refresh any grammar-rows block the change stales (`npm run verify -- --changed` names it).
3. `src/interpret/solve-questions.ts` line 235: drop the cite `(docs/meta/solver.md#holders-and-say-words, row 5)`. The comment already states the note.
4. `src/spec/check.ts` lines 3 and 42 and `src/spec/cli.ts` line 51 say *the order of the checks table*. `ageben-spec.md` has no such table, so name `CHECKS` instead (*in `CHECKS` order*).
5. `src/spec/readback.ts` line 2 cites `ageben-spec.md#implementation-and-read-back, step 3`. That section has no numbered steps, so drop `, step 3`.
6. `src/claritish-editor/data.ts`, `FlowSpec` (line 46): on the `choices` field (line 58), add a doc line saying that a choice with no `label` takes the sheet's own English. Take the exact rule from `labelRef` (line 250) and the code that calls it.

**Files:** `src/spec/fixtures/lending-summary.spec.ab`, `src/spec/fixtures/readback-*.spec.ab` (7 files), `src/grammar/joins/structure.ts`, `src/interpret/solve-questions.ts`, `src/spec/check.ts`, `src/spec/cli.ts`, `src/spec/readback.ts`, `src/claritish-editor/data.ts`.

## Definition of Done

- `grep -c zanaxohahan src/spec/fixtures/*.ab | grep -v ':0$'` prints nothing.
- `npm run -s spec -- readback src/spec/fixtures/lending.spec.ab src/spec/fixtures/lending-summary.spec.ab` pairs no two sentences that differ by the name alone.
- `npm test -- src/spec/readback.test.ts src/spec/check.test.ts src/spec/cli.test.ts src/claritish-editor/data.test.ts` passes.
- `grep -c 'interpreter.md#matching' src/grammar/joins/structure.ts` prints `0`.
- `npm run verify -- --changed` passes.
