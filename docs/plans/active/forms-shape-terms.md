# forms-shape-terms: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 preflight.
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (the shape terms are one type in `src/grammar/types.ts`): C1, open.
- D2 (each of the 51 `wordShape` templates stated in the shape terms): C1, open.
- D3 (`src/parse/word-shape.ts` matches the shape terms; the failed-word pass reads every template through it): C1, open.
- D4 (`src/grammar/check-word-shape.ts` checks the shape terms: sets, jobs, function keys): C1, open.
- D5 (`wordShapeMatches` gives the same rows before and after, over the reject witnesses and every string of length 3 or less over the word alphabet): C1, open; the before record is taken (see **Facts**).
- D6 (`src/parse/word-shape.test.ts` and `src/parse/word-shape-rows.test.ts` pass): C1, open.
- D7 (grammar-tables.md states the shape terms): C2, open.
- D8 (`npm run engine-diff -- --diff` gives zero differences): C1, checked at the phase's end.
- D9 (`npm run verify -- --changed` passes): every cluster, and the phase's full verify.

- C1 (D1, D2, D3, D4, D5, D6, D8): landable.
- C2 (D7): landable.

Forecast: C1 about 74k by `outline --cluster` (its code and test slices) plus the row literals, rewritten by one script from the loaded rows, so read only as diffs; C2 about 5k (one section of `grammar-tables.md`). One work phase, plus the close phase for a story that changes grammar rows: 2, the story's `size`. No resize.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, the terms, the matcher, the check and the rows** (D1, D2, D3, D4, D5, D6, D8, D9). `src/grammar/types.ts` (the `wordShape` field, 76-88; `NumberBody`, 283-320; the template types, 511-552), `src/parse/word-shape.ts`, a new `src/parse/word-shape-fns.ts`, `src/grammar/check-word-shape.ts`, `src/grammar/check.ts` (113-114, 162), `src/parse/word-shape-rows.ts` (`WordShapeRow`, 1-40), `src/grammar/render.ts` (`templateString`, `itemString`, 140-185; `shapeString`, 345-355), the 14 row files holding the 51 `wordShape:` literals (`src/grammar/numeric-prefixes.ts`, `numbers/markers.ts`, `hooks/joined.ts`, `numbers/exponents.ts`, `numbers/roles.ts`, `roles/core.ts`, `roles/parts.ts`, `knowing/say.ts`, `knowing/holder.ts`, `spans/core.ts`, `clause/core.ts`, `intention/ability.ts`, `speech/tone.ts`), the tests that build a `wordShape` (`src/parse/word-shape.test.ts`, `src/parse/word-shape-rows.test.ts`, `src/grammar/check.test.ts` 245-370 and 923, `src/grammar/render.test.ts` 215-240 and 385-392, `src/grammar/word-shapes.test.ts` 80-115, `src/parse/cli-report.test.ts` 50-65, `src/parse/inspect.test.ts` 78-90, `src/game/engine.test.ts` 80-90, `src/grammar/check-slots.test.ts` 55-65), and the generated row blocks of the grammar pages that show a `shape:` line (`grammar-rows -- --render --write`, then the section stamps).
2. **C2, the doc** (D7, D9). `docs/meta/grammar-tables.md`: a section on the shape terms, beside the word grammar (159-167) or the `wordShape` paragraph (84).

## Open files

none.

## Facts

- **The before record** of D5: `tmp/scratch/shape-measure.ts OUT.json [BEFORE.json]` (run with `npx --no-install tsx`), taken on the fork commit `27fbfaaa7` into `tmp/scratch/shape-before.json`: 113,903 strings (the empty string, every string of length 1 to 3 over 48 glyphs: the 18 letters with `th` as one, the 10 digits and the 20 marks the story lists, and 958 words of reject witnesses beyond them), 6,492 of them with a match, over 51 rows. With BEFORE it prints each string whose rows differ and the count.
- **The spell lists today:** 95 distinct (part name, spelling list) pairs over the 51 templates (`tmp/scratch/pairs.ts`); `tmp/scratch/spell-sets.ts` prints, for each list, every set whose members spell it, with the jobs.
- **Sets** resolve through `formsByJob` and `formOf` of `src/forms/tables.ts` (the form tables, `FORM_TABLES`) and `DATA_FORMS` (`src/grammar/data-forms.generated.ts`, the data sets), job → spelling. `src/forms/tables.ts` uses no Node API, so the matcher may import it.
- The `placement` templates of scope `word` (`src/grammar/compounds.ts`, `pronouns/pointers.ts`, `dependents/stand-ins.ts`, `numbers/measures.ts`, `clause/core.ts`, `src/realize/terms.ts`) are not `wordShape`s and keep `SlotTemplate`.
- Approach check: not called for: the 51 templates are one scripted conversion, not cases built one by one.

## Decisions settled

1. **How the terms are encoded** (autonomous, Code shape). A new type `WordShape` takes the place of `SlotTemplate` on `wordShape`: `{ parts: ShapePart[]; fields?: Record<string, ShapeValue>; priority?: number; check?: ... }`, with no `scope`. An atom part is one of `set` (with `jobs` or `notJobs`), `letters` (a set's letters, or a glyph class such as `digit`), `glyph` (spellings), `shape` (another shape by name), `root`, `body`, `rest`, each with an optional `name`; the combinators are `seq`, `choice`, `optional`, `repeat` (`min`, `max`, `separator`), `followedBy`, `notFollowedBy` and `capture`. The fields are stated once per shape, each naming the parts it reads. The story lists the terms; only their spelling in TypeScript is chosen here.
2. **Which set a spell list names** (autonomous, Following the grammar). The set the part's job is about, not every set whose members happen to spell it: endings name `parser.WORD_ENDING_CONSTRUCTIONS`, PoS and part letters `form.roleLetter`, seams and the role marker `form.wordMark`, the plural `form.pluralMark`, join vowels `parser.JOIN_SERIES`, hook vowels and stand-in vowels `form.vowelSeries`, extra-noun hooks `parser.EXTRA_NOUN_HOOKS`, spoken markers `form.numberMarker`, digit syllables `form.digit`, the number words `form.numberWord`, letter names `form.letterName`, root vowels, onsets and plain letters `form.letter`. A list that two sets spell between them is a `choice` of the two set parts; what no set spells is a glyph part, as the written markers are.
3. **`slot` goes** (autonomous, Following the grammar): the story keeps `root`, `body` and `rest` as part kinds and not `slot`, so a PoS slot's letters are a `form.roleLetter` set part.
4. **Named functions** (autonomous, Code shape): a key of `WORD_SHAPE_FNS` (`src/parse/word-shape-fns.ts`), each with its reason, as the [functions that stay](../../meta/grammar-tables.md#functions-that-stay) are; no template needs one today, so the table starts empty and the tests give their own.

## Decisions for the user

none.
