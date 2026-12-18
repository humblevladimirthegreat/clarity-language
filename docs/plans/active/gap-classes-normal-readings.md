# gap-classes-normal-readings: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 done (C1).

**Landable cut:** C1: D2 and D3 hold through it.

Builds `engine-gap-classes.md#normal-readings` for `gap-classes-normal-readings.md`.

## Work map

- D1a (the pass, equal reads it): C1, holds.
- D1b (the solver reads it): C2, open.
- D1c (standing and matching read it, through the log): C3, open.
- D2 (Canon's form merges live in the pass alone): C1, holds.
- D3 (`zerulal gohel blugalal.` same as `zerulal gewum blugalal.`): C1, holds.
- D4a (`zazozon dalazun wodaxul guzemel vayebel.` claims no `isa` of the adjective): C2, open.
- D4b (`detailMatch` fits no plain adjective to one under `wodaxam`, either way): C3, open.
- D5 (`zazozon dogozel guzemexal vayebel.` translated by row 61's `dt("slot:adj",able(a,"guzemel"))`): C2, open.
- D6 (standing reads `zazozon wodaxal gozuyel.` and `zalazun wodaxam gwuzaruyom.` as *possible*): C3, open.
- D7 (`interpreter.md#equal-readings` says the pass is where an equivalence is stated): C3, open.
- D8 (`round-trip -- --check` and `-- --variants --check` pass): C4, open.
- D9 (`sweep -- --diff`: no key's left, unused or self-answer count rising): C4, open.
- D10 (`verify -- --changed` passes): C4, open.

- C1 (D1a, D2, D3): landable.
- C2 (D1b, D4a, D5): landable.
- C3 (D1c, D4b, D6, D7): landable.
- C4 (D8, D9, D10): landable.

Forecast: C1 ~64k, C2 ~37k, C3 ~36k (`outline --cluster`), C4 the checks. Phase 1 took C1; phase 2 takes C2, C3 and C4; plus the fixed map phase (the work crosses the interpreter and the solver) and the close (row 61 changes): 4 phases, the story's `size`. No resize.

## Done items that hold

- D1 for equal: `canonicalReadings` projects `normalize(readings)` (phase 1, `equal.test.ts`, `normalize.test.ts`).
- D2: `Canon` holds no merge of one construction into another (phase 1; decision 2 says which rules stay).
- D3: `equal.test.ts` (the closed *iff* rows), phase 1.

## Closed files

- `src/interpret/normalize.ts`
- `src/interpret/normalize.test.ts`
- `src/interpret/equal.ts`
- `src/interpret/equal.test.ts`
- `src/interpret/reply-clause.ts`
- `src/realize/meaning.ts`

## Clusters left

1. **C2, the solver** (D1 for the solver, D4 for `namedAdjectives`, D5). `src/interpret/translate.ts` (`translate()` 1462-1490, `namedAdjectives` 369-387, `detail` 389-401, the unrowed check about 534-536, the quality path about 842-843); `src/interpret/translate-ability.ts` (whole); `src/interpret/translate-ability.test.ts`; `src/interpret/translate-phase.ts:40-60` and `src/interpret/translate-climate.ts:40-55` (callers of `predicateAbility`); row 61 in `src/grammar/intention/ability.ts:130-200` (its `keys` and `program` text, the `quality` rules); `src/interpret/fixtures/solve-ability.lp` and `.txt`; `src/grammar/fixtures/expand-rows.jsonl` if the row's golden moves.
2. **C3, the log, matching and standing** (D1 for standing, D4 for `detailMatch`, D6, D7). `src/interpret/log.ts` (`reread` 185-207, `readQuestion` 275-293); `src/round-trip/corpus.ts:58-76` (`readTurnParsed`, which reads as written); `src/interpret/match.ts:150-176` (`sameQuality`, `detailMatch`); `src/interpret/match.test.ts:50-70`; `src/interpret/standing.ts:179-181` and `245-265` (`ability.verb`'s why, `predicateFrames`); `src/interpret/standing.test.ts:120-135`; `docs/meta/interpreter.md` (`#the-log` 124-134, `#standing` 145-148, `#equal-readings` 229-255).
3. **C4, the checks** (D8, D9, D10). `npm run round-trip -- --check`, `npm run round-trip -- --variants --check`, `npm run sweep -- --diff`, the full `verify`.

## Open files

None.

## Facts

- The merges today: `Canon` (`equal.ts`) compares the closed *iff* hinges (`gloss` `iff.enough`, `iff.needed`) as `gloss: "iff", ending: "m"` on frame and detail values; a verbless claim's one plain quality with *can* as the verb with the vowel (`qualityCan`, `src/realize/meaning.ts:472`, on the view); an adjective detail with an ability frame (key `slot:adj` or `xFamily:ability`) by its vowel alone, dropping the detail's `stanceVowel` and `pos`; a role word's `stanceVowel` as its detail's ability frame; a closed `gal` after a row of adjectives as the row's own adjectives.
- The readings, as the reader gives them: `guzemexal` before a noun is a detail `{kind: adjective, key: xFamily:ability, values: {stanceVowel, pos: g, ending, root}}` with one frame `{family: ability, key: xFamily:ability, values: {stanceVowel, pos: g, ending}}`; `wodaxal guzemel` is a detail `{key: slot:adj, values: {ending, root}}`, words `[guzemel]`, with one frame `{key: overlay:ability:w, values: {stanceVowel, pos: w, ending}}`, words `[wodaxal]`. `gwuzaruyoxam` is a predicate term with `values.built: role` and `stanceVowel`, its detail `slot:adj` with the vowel in its values and a frame `xFamily:ability`; `wodaxam gwuzaruyom` has the same detail without the vowel and a frame `overlay:ability:w`. `vozuyexal` is a verb term with frames `[{key: xFamily:ability, values: {stanceVowel, pos: v, ending}}]`. `gohel` as a predicate is a term `{root: ohe, values: {ending: l}}` whose one detail (key `overlay:clause_hinge:g`, words `[gohel]`, values `{gloss: iff.enough, ending: l}`, `hosted` the condition noun) holds the hinge frame; `gewum` has `root: ewu`, `ending: m`, `gloss: iff`.
- A detail's `words` point into the parse: the built word's raw keeps its vowel (`guzemexal`), so a consumer that writes an adjective by `raws(detail.words)` (`Translator.detail`) or compares by words must read the plain word another way for the two spellings to be one.
- The round trip and the realizer CLI read a turn through `buildLog` (`readTurnParsed`, `src/round-trip/corpus.ts`), and the accounting walk hands `translate()` those readings (`accounting-walk.ts:88`), so `translate()` normalizes what it is given, and the round trip's one-turn log reads as written.
- `translate()` drops each aside in place and restores it (`dropAsides`): it runs on the normal readings.
- `ask()` finds a match's log entry by its reading's identity (`entryOf(log, top)`), and a host's `referent` gets the terms: the log's readings themselves are normal, so nothing maps back.
- Standing's rows match a frame by key (`standingRow`): `ability.verb` is `xFamily:ability`, `ability.fallback` `overlay:ability:h`; there is no `overlay:ability:w` row.
- Context threshold 300k (the launch request's), `phaseCap` 6.
- **The pass** (`src/interpret/normalize.ts`): `normalize(readings: readonly Reading[]): Reading[]` returns each reading's normal copy, or the reading itself when the pass made it; `isNormal(reading: Reading): boolean`. It copies every object but LexWords and the fields `source`, `words`, `values`, `bind`, `answer`, `stem`, `anchors`, `speakers` (shared; a rewrite replaces a `values` record, never edits it), keeps one global memo (original to copy), so identity holds across calls, and copies a reply's `carriedOf` onto its copy (`setCarried`, `reply-clause.ts`). Call it on a whole batch at once (the log's readings with the question's) when objects cross readings; a later call reuses the memo.
- **Normal forms the pass writes:** a frame or detail with `gloss` `iff.enough` / `iff.needed` gets `gloss: "iff", ending: "m"` (the plain hinge from `DATA_FORMS["overlay.clauseHinge"].iff`); a thing term whose head is its own `overlay:clause_hinge:g` detail's word and whose overlay gloss is closed gets the plain hinge's `root` (`ewu`) and ending. An adjective detail (key `slot:adj` or `xFamily:ability`) with an ability frame becomes key `slot:adj`, its values without `stanceVowel` and `pos` (so `{ending, root}`, plus a role word's `built`, `part`, `reach`), its ability frame key `xFamily:ability` with values `{stanceVowel}` alone; its `words` stay as written (`[guzemexal]` for the built word, `[guzemel]` for `oda`, whose own word is in the frame's `words`). A role term (`values.built: role`) whose detail holds an ability frame drops `stanceVowel`. A verbless claim whose one predicate is a plain, unnamed, unbuilt quality with that ability detail becomes the verb: the same term object, `details: []`, `frames: [ability frame]` with values `{ending, pos: "v", stanceVowel}`, `predicate: []`. A closed `gal` after a row of adjectives (`unit:gCoord`, plain *and* on `-l`) is replaced by the members' adjective details. Frames keep their `construction`, `anchor` and `words` as written.
- So after the pass: `zazozon gozuyexal.` and `zazozon wodaxal gozuyel.` read as `zazozon vozuyexal.` (`verbAbility` finds the frame); `zalazun gwuzaruyoxam.` and `zalazun wodaxam gwuzaruyom.` keep the predicate, its detail's frame `xFamily:ability` (standing's `predicateFrames` and `ability.verb` row already take that key); `dogozel guzemexal` and `dogozel wodaxal guzemel` are one detail shape, key `slot:adj`, frame `xFamily:ability`: the solver's `detailAbility` (which takes `overlay:ability:w`, or `xFamily:ability` only on a role) must take the normal shape, and write the plain word from the values or by a rule that gives `guzemel` for both, since `raws(detail.words)` gives `guzemexal` for the built word. The solver's quality path (`qualityAsVerb`, `noteQuality`, `asact`, row 61's `quality` rules) never fires on a normal reading.
- The solver already answers `yel zerulal gewum blugalal.` from `zerulal gohel blugalal.` (by the hinge's gloss, `CONDITIONAL` in `translate-helpers.ts`); before C2 it leaves `zazozon dogozel guzemexal vayebel.` as `noRow xFamily:ability` and answers its `oda` question `unknown`.
- `src/realize/meaning.ts` `stem()` now gives a root its head word does not spell as its lexicon row's sense (it gave the spelling); a corpus scan found no as-written reading that reaches that line with a lexicon root, so the realizer's view is unchanged.
- `equal.ts` no longer imports `qualityCan`; the realizer's `claim.ts` still uses it.

## Decisions settled

1. **The normal forms (autonomous, Following the grammar).** Each goes the way `engine-gap-classes.md#normal-readings` says: the closed *iff* hinges become the plain one (`gloss: iff`, `ending: m`, and as a `/ɡ/` predicate the term's root and ending the plain hinge's, from the hinge table); `oda` on `/w/` becomes the vowel built into the adjective (detail key `slot:adj` with the plain values, its one frame key `xFamily:ability` with the vowel), as does a role word's vowel (the term drops `stanceVowel`); *can* on a verbless claim's one plain quality becomes the verb with the vowel (`qualityCan`'s shape). The built vowel is also the form can-and-cant.md prefers ("Prefer the verb itself whenever one root is enough").
2. **Which of Canon's rules the pass takes (review later, medium, load-bearing).** The pass takes each rule that rewrites a construction the reading holds into another the pages say makes the same claim: the closed *iff* hinges (on `/th/`, a noun's `/ɡ/` word and, new, a `/ɡ/` predicate), *can* on a verbless claim's one quality, `oda` on `/w/` before an adjective, a role word's vowel, and the closed `gal` after a row of adjectives. Canon keeps the comparisons that ignore order (multisets, range ends, unordered pairs, a tie's names, first mentions, a *respectively* pairing on either list), and those that turn no construction into another: a number by its value, a pronoun, carried frame or carried act by what it points to (interpreter.md#parse-or-reading counts those as meaning), the form it drops (words, positions, ids, a tone mark's scope, a bare citation, an answer's form), and the omitted act word, which fills in what the reader leaves out (reader rule 4) where the pass only rewrites what the reading holds. The epic's design names these merges and no others; the DoD's "keeps only the comparisons that ignore order" is read as of the merges, as its design sentence has it.
3. **Where the pass runs (review later, medium, load-bearing).** In the log's reads (`reread`, `readQuestion`), so the solver, matching, standing and every other log consumer read normal readings; `translate()` and equal also normalize what they are given; the round trip's one-turn log (`readTurnParsed`) reads as written for the realizer. The pass copies and never changes its input, keeping each object's identity across calls (one memo for every object), and a normal reading passes through; so `ask()`'s identity lookups and a host's terms stay as they are, and the round trip's cached readings are never rewritten.
