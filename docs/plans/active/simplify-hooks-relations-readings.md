# Handoff: simplify-hooks-relations-readings

**Status:** IN PROGRESS, 2026-12-11, phase 1 (preflight). Decided by agent: none yet.

Story `simplify-hooks-relations-readings.md`; design `simplify-hooks-relations.md#readings`, `#od-hook-time`, `#od-asof-carry`, `#od-likeness-l`.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 hook + `blarl` time readings on hooks#since and hooked-joins#hooked-joins-time, *Hooked joins* time bullet reworded | C1, C3 | open |
| D2 as-of resumes carry across sentences until a new pair of their letter or a goodbye | C1 | open |
| D3 parser rejects an as-of resume with no earlier pair | C1 | open |
| D4 relations#likeness: *exactly like* = `wuhuram` + `hewem` / `gewem` / `wewem`; `-l` closed; a cell with no closed reading reserved | C2 | open |
| D5 each parser change lands with its grammar-doc edit | C1, C2 | open |
| D6 `design-decisions.md` and `unassigned-reserved.md` record each change | C3 | open |
| D7 `npm run round-trip` no new failure | C3 (phase end) | open |
| D8 `npm run verify -- --changed` passes | every cluster | open |
| D9 `npm run build` clean | phase end | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1 hook time and as-of carry** (D1, D2, D3, D5). One cluster because both need the parser's rows and the as-of docs land with the resolve change.
   - Hook time: `src/grammar/hooks/core.ts` (row `hookStandIn`, ~L111-140: `except` widened to every hook with an `/h/`-join time reading + stand-in root `a`; cites, note, message), `docs/grammar/beginner/hooks.md` (#since, L492-541), `docs/grammar/advanced/hooked-joins.md` (#hooked-joins-time L273-370, #hooked-joins-clause L371-392), `docs/grammar/cheat-sheets/joins-hooks.md` (any row stating `ul blarl` alone), tests naming `el blarl` / `al blarl` as rejects (`src/parse/invalid-forms.test.ts`, `src/parse/parse.test.ts`).
   - As-of carry: `src/parse/resolve.ts` (new anaphor kind binding an as-of `-r` to the latest pair of its letter; `Ctx` L86-162, `considerWord` ~L1045, init ~L1150-1175, goodbye ~L387-419), `src/parse/types.ts` (`AnaphorKind` L572), `src/parse/enforce-binding.ts` (raise the new rejection), `src/grammar/relations/as-of.ts` (`asOfResumeBound` L300-325 comment and cites; new row `asOfResumeUnbound`), `src/grammar/ids.generated.ts` (generated), `src/parse/discourse-slots.ts` (+ its test; new slot row `asOfResume`), `docs/meta/interpreter.md` (#discourse-slots, if it lists the slots), `src/interpret/read-terms.ts` / `src/interpret/read.ts` (~L195: the as-of detail hosts the bound pair's snapshot), `docs/grammar/advanced/as-of.md` (#as-of L30-379, #stance-as-of L380-485, practice), `docs/grammar/say-reasons.md` (L1060-1115: "next `/x/` clause" wording), `docs/grammar/cheat-sheets/linking-clauses.md` (L279-293), tests that parse a lone resume (`src/parse/parse.test.ts` L596, `src/parse/invalid-forms.test.ts` L311, and any of `classify`, `overlay-grade`, `gloss-inverse`, `morph-gloss`, `enforce-rows` tests that do).
2. **C2 likeness `-l`** (D4, D5): `docs/grammar/beginner/relations.md` (#likeness L43-209, #exactly-like L210-260, practice L361-538), `src/grammar/relations/core.ts` (rows citing `relations.md#exactly-like`, L90-340), `src/grammar/relations/same-role.ts`, `data/lexicon-overlays.csv` (rows `ewel` h / g / w, L188-191), `src/flashcards-overlays.ts` (L91), `src/flashcards.test.ts`, `docs/grammar/beginner/clause.md` (row block L480-495), `docs/grammar/intermediate/same-role-words.md` (L250-295), `docs/grammar/terminology.md` (L660-668), `docs/grammar/english.md` (L205-215), `docs/grammar/say-people-places.md` (~L780-820), cheat sheets `consonants.md` (L90), `linking-clauses.md` (L175-200, L329), `to-english.md` (generated rows), `src/english-helper/cases.tsv` (L199), `src/parse/parse.test.ts` (L642), `src/parse/morph-gloss.test.ts` (~L497), `src/interpret/solve-claims.test.ts` (L33-36), comments in `src/interpret/match.ts` (L137), `src/interpret/translate.ts` (L358), `src/parse/enforce-word.ts` (L191), `src/interpret/read-context.ts`, `src/retie/resume.ts`; `src/round-trip/round-trip-ratchet-ok.txt` and `src/generated/english-helper-baseline-items.json` by their tools only.
3. **C3 meta batch** (D1 bullet, D6, D7): `docs/meta/design-decisions.md` (L200 *Time readings only on the `/h/` hooked join* bullet; a note for the as-of carry and the likeness `-l`), `docs/meta/unassigned-reserved.md` (L189 hook + `barl` line keeps only the hooks with no `/h/`-join time reading; L409 *strongest* guess names `hewel`; new rows `asOfResumeUnbound` and the reserved likeness cell), `docs/backlog/follow-ups.md`.

## Open files

None yet.

## Facts

- `/h/` hooked-join time readings (hooked-joins.md#hooked-joins-time): exact `a` within, `ue` throughout, `e` at, `u` from, `oe` until; loose `am` the busiest part, `em` around, `oem` the run-up. Extra-noun hooks with these vowels: `al`, `uel`, `el`, `ul`, `oel`, `am`, `em`, `oem` (extra-noun-hooks.md lists all twenty in `parser.EXTRA_NOUN_HOOKS`).
- Today the parser accepts `ul blarl` only (row `hookStandIn`, `except` host hook vowels `u` ending `l` + stand-in root `a`); `uom` + a stance is a separate site in `enforceUnitList`.
- Today `zazozon henar vowurol.` parses with no pair (gloss `h-←as-of.ledger`); `asOfResumeBound` only rejects a resume + `/b/`. The resolve stage binds point-backs as `AnaphorBind` (`kind` in `AnaphorKind`), and `enforceBindings` raises on a bind with no `antecedent`; the hooked-join point-back is the model (`bindLandmark`, rejection `hookedJoinUnbound`).
- `hewel` / `gewel` / `wewel` gloss `exactly-like` from `data/lexicon-overlays.csv` (`ewel` rows h, g, w); `ewel` same-role glosses `like.closed`. `zazozon wuhuram hewem bladozal vowurol.` parses as `[[w-completely | h-like] | bl-duck]`.

## Decisions settled

1. **Which hooks take `blarl`** (autonomous, following the grammar, high): the user's rule is "hook + `blarl` = that hook's time reading on the `/h/` join", so every extra-noun hook with an `/h/`-join time reading takes it: `al`, `uel`, `el`, `ul`, `oel` and the loose `am`, `em`, `oem`. The other extra-noun hooks (`ol`, `om`, `ael`, `aem`, `ual`, `uam`, `um`, `uem`, `aol`, `aom`, `uol`, `uom`) stay reserved with `blarl`, as does any hook + another stand-in. hooks#since (beginner) teaches the rule with `ul`, `el`, `al`; hooked-joins#hooked-joins-time teaches it for all eight.
2. **As-of carry** (autonomous, following the grammar, high): a resume binds the latest pair of its letter (`/h/`, `/ɡ/`, `/w/`, `/th/`), either word (`henam` or `hunom`); its own word says whether the snapshot is claimed. A new pair of that letter replaces it; a goodbye ends it for the sentences after it; it is shared by speakers and does not reach into a quote, as the `hookResume` slot. A resume with no pair is the rejection `asOfResumeUnbound`, with the status of `resumeUnbound`.
3. **Likeness `-l` cells** (review later, medium): `hewel` and `gewel` read *like B, and like nothing else* (B the only model), as `ewel` does; `wewel` has no sensible closed reading (a match of degree with B matches every other thing of that degree, so shutting out other models says nothing) and becomes a reserved spelling, `open`, advice `wuhuram wewem`. Lands as its own commit after C2's main commit.
4. **Hook `blarl` as a time landmark** (not taken): counting a free hook's `blarl` among the time point-back's landmarks is left out of this story; a follow-up names it.
