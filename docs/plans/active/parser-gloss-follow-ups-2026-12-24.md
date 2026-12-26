# Handoff: parser-gloss-follow-ups-2026-12-24

**Status:** IN PROGRESS, 2026-12-26, phase 2 done

**Landable cut:** C2: D1, D2, D3, D6, D7, D8, D9, D10 and D11 hold through it; D4 and D5 are open for one case of Part 2 (C4)

## Work map

- D1 (Part 1 items fixed or dropped): C1, holds
- D2 (a gloss test per fixed item): C1, holds
- D3 (a test glosses each hook the parser accepts): C1, holds
- D4 (Part 2 items fixed or dropped): C2 did all but one case; C4, open
- D5 (a grouping test per fixed item, in the gloss and in the reading): C2 did all but one case; C4, open
- D6 (`npm run round-trip -- --check`): C2, holds; C4 changes the parser, so run it again there
- D7 (Part 3 items fixed or dropped): C3, holds
- D8 (a test of the error each fixed sentence gives): C3, holds
- D9 (`npm run engine-diff -- --diff` changes only what a fixed item names): C2, holds; run it again in C4
- D10 (`npm run build` and `npm test` pass): C2, holds; run it again in C4
- D11 (`npm run verify -- --changed`): C2, holds; run it again in C4

Clusters, in the order they were built:

- C1 (D1, D2, D3): landable
- C3 (D7, D8): landable
- C2 (D4, D5, D6, D9, D10, D11, all but the hosted list's case): landable
- C4 (D4, D5, D6, D9, D10, D11, the hosted list's case): landable

## Done items that hold

- D1, D2, D3: phase 1, `src/parse/morph-gloss.test.ts` (its `LINES`) and `src/parse/morph-gloss-labels.test.ts` (*each hook the parser accepts has a gloss*)
- D7, D8: phase 1, `src/parse/invalid-forms.test.ts` (`tagPlural`, `nameInstanceSlot`, `barNoItem`, `pointerNewSpecial`, `rangeEndpointKind`, `tagEnding`, `rangeHookPair`)
- D6: phase 2, ok 2493 → 2494, recorded
- D9: phase 2, the diff of the whole branch (see **Facts**)
- D10, D11: phase 2, the full `verify`

## Closed files

- `src/parse/morph-gloss.ts`
- `src/parse/morph-gloss-labels.ts`
- `src/parse/morph-gloss-labels.test.ts`
- `src/parse/enforce-rows.ts`
- `src/parse/enforce.ts`
- `src/parse/enforce-structure.ts`
- `src/grammar/hooks/core.ts`
- `src/grammar/hooks/in-clause.ts`
- `src/grammar/pronouns/tags.ts`
- `src/grammar/pronouns/pointers.ts`
- `src/grammar/predication/core.ts`
- `src/grammar/clause/core.ts`
- `src/grammar/clause/modifiers.ts`
- `src/grammar/endings.ts`
- `src/grammar/spans/islands.ts`
- `src/grammar/sakes/bars.ts`
- `src/grammar/joins/clauses.ts`
- `src/grammar/joins/structure.ts`
- `src/interpret/read.ts`
- `src/interpret/match.ts`
- `src/interpret/steps.ts`
- `src/interpret/translate.ts`
- `src/interpret/translate-body.ts`
- `src/interpret/read-degree.test.ts`
- `src/interpret/translate-dropped.test.ts`
- `src/interpret/translate-universals.test.ts`
- `src/realize/frames-hinge.ts`
- `src/realize/frames-sake.ts`
- `src/realize/frames-stance.ts`
- `src/realize/placement.test.ts`
- `docs/grammar/intermediate/scope-islands.md`
- `docs/grammar/intermediate/list-structure.md`
- `docs/meta/syntax-test-corpus.md`

## Clusters left

1. **C4, an adjective on an item of a hosted list, and the landing (D4, D5, D6, D9, D10, D11).** `zalazun hedam bledavol gelazem blezahol bal vehohel.` hangs `blezahol` on `gelazem` (gloss `[h-between | [bl-train | [g-big | [bl-station | b-and]]]]`; reading `hedam of bledavol {adjective gelazem of list bal(blezahol)}`). It should be `[h-between | [[bl-train | g-big] | bl-station | b-and]]`, with `gelazem` a detail of the list's member `bledavol`. The tree has no place for it: `BoundJoin` holds bare words. Files, with their sites:
   - `src/parse/types.ts:343` (`BoundJoin = { members: LexWord[]; join: LexWord }`): give the first item and each later member its own `AdjectivePackage[]`
   - `src/parse/mark-context.ts`: `hostedType` (554) types the `bl-` word after a `/ɡ/` as hosted by it; `joinClosesAhead` (634), `skipHosted` (275), `gListTypeAt` (327), `hListTypeAt` (300) and `glTypeAt` (444) step over a hosted list's items as bare `/b/` words
   - `src/parse/tokens.ts`: a `/ɡ/` token type for such an adjective, if the grammar needs one
   - `src/parse/grammar/package-rules.ts:78` (`boundJoinTail`: items, then `JoinB`) and `joinedHosted` in `src/parse/grammar/modifier-rules.ts`
   - `src/parse/sentence-build.ts`: `buildBoundJoin` (377) and `buildHosted` (403)
   - the readers of `boundJoin`: `visitHosted` (`src/parse/ast-walk.ts:294`), `hostedFiller` (`src/parse/resolve-pointers.ts:28`), `boundSlot` (`src/parse/gloss-structure.ts:87`), `hostedTerm` (`src/interpret/read-terms.ts:473`, where the members are `headTerm`s with no details)
   - the realizer's writer of a hosted list, if `npm run realize -- view` shows a gap
   - `src/grammar/joins/relations.ts`: the rows `sentence.hUnitRule.boundJoinTail`, `sentence.adjectivePackage.boundJoinTail` and `sentence.boundJoinTail.B` (an accept with `teach`, a cite of the new sentence)
   - `docs/grammar/intermediate/locative-relations.md#locative-relations`: a sentence and an example, beside *A join (`bal`) or a plural fills that landmark whole*
   - tests: `LINES` of `src/parse/morph-gloss.test.ts`, and `src/interpret/read-audit.test.ts` beside *a hook after a hosted list's join*

   Then the landing: `round-trip -- --check`, `engine-diff -- --diff`, the full `verify`.

## Open files

none

## Facts

- The rule C4 builds, in full (**Decisions settled**): between two `bl-` words that a `/b/` join closes, a plain `/ɡ/` stays on the `bl-` word before it when only one `bl-` word stands between it and the join, since hosting would leave that join a list of one. When two or more `bl-` words follow it, it hosts their list, as now. A `/ɡ/` that names a relation by its form always hosts: any overlay (`gewem`, `gaham`, `gorel`), a join relation (`gan`), a role compound or lateral (family `x`), a number.
- "By its form" is needed because the parser can't tell a tie root from a property: `gegunum`, `gamayam`, `gegobom`, `gohuyam`, `gabolem`, `gawem` and `garam` are ordinary content words with no overlay, as `gelazem` is. `clause.md#role-letters` says so (*Nothing in the spelling of a root says whether it names a relation*), so `zazozon gewem blodozel gegunum blazozon blahelan bal vowurol.` (the dog Azozon and Ahelan own) must keep its reading.
- An adjective on the last item (`zalazun hedam bledavol blezahol gelazem bal vehohel.`) is refused today with `blNoHost`. The same tree gives it a place, and `joins.md#right-close` covers it, so C4 takes it too.
- No page, row or test holds an adjective inside a hosted list today, so the change moves no existing example.
- `/ɡ/` tokens after a `bl-` word are typed in the `hosted` pass, left to right, before the `gRun` pass types them as `GAdj`, `GInList` or `GInRespList`.
- A second adjective after a join: `foldSharedAdjs` (`src/parse/sentence-build.ts`) moves each plain `/ɡ/` unit after a noun join's SHARED `/ɡ/` into `part.shared`, except after a rank join. In a verbless clause the last stays the predicate, and an `om` after it (`zual godozel gelazem om blazozon.`) stays in the predicate's bracket.
- `sharedDetails` of a list may hold more than one detail with `values.role` `kind`: the first is the kind (`universalInstance`), the rest are premises (`kindDetails`).
- A degree word before a hinge is in the hinge frame's `details`, unless `hedgeOf` names it (`waburom` stays `unplaced`). The solver keeps the claim and reports the degree as `dropped`.
- `npm run engine-diff -- --diff` at the end of C2, against the fork from `main`: the two new page examples and their word swaps; phase 1's `rangeHookPair` (`xual aol …`, `xual aom …`, `zarx aol`, `zarx aom`); and the gloss of `zalazun der godozer gubulel vayebel.` and `… dur …`, whose second adjective is now in the join's bracket, as after `dar`.
- `hewethum`, `gewethum` and `gorethul` gloss by their overlay, but the reader still takes each as a plain adverb or adjective. Part 1 asks for the gloss alone.
- A gloss row goes in `LINES` of `src/parse/morph-gloss.test.ts`, a refusal in the list of `src/parse/invalid-forms.test.ts`. A new grammar row with no cite needs a `PLACEMENT` key in `src/grammar/render-reserved.ts`.
- Root-cause idea written in phase 2: `degree-word-before-any-frame.md`. Approach check: `degree-word-before-any-frame.md`: kept, since the one case left (C4) is a hosted list's tree and no other frame that takes a degree word.
- Forecast: C4 is one phase; the size stays 4.

## Decisions settled

- A range hook with no pair (`zazozon vowurol oel al blohahal.`): refused on the row `rangeHookPair`, listed as open. Autonomous, following the grammar: a range hook goes between two words of one role (`ranges.md#ranges`), and the same place already refuses `ael`.
- `thudatham zoel.`: still refused, on its own row `barNoItem`, whose message names the bar. Autonomous, following the grammar: a sake word beside a rank join is a bar (`bars.md#sake-bars`), and `zoel` is no noun.
- `zahelan vanam derl dar …` keeps its grouping. Autonomous, stated by an owner: `joins.md#right-close`.
- `gahul` stays *wall*. The user's decision of 2026-12-24 on untaught forms (`page-parser-differences.md`).
- The three bar rows state `listLast`. Autonomous, code shape: `POSITIONS` is right, and a bar is the last thing before its list's join.
- A second `/ɡ/` after a join's SHARED `/ɡ/` is SHARED too, for joins with items and without, rank joins aside. Autonomous, following the grammar: `predication.md#property-is-adj` (the words before the predicate describe the noun, *as they would in a longer sentence*) and `list-structure.md#a-word-for-the-whole-list` (any word that could go with one item is written once after the join). After a rank join the SHARED word is the scale, and no page says what a second one is.
- `zuan` with two adjectives names a narrower kind, of which nothing follows for the wider one. Autonomous, combining readings: the big cat's extinction is not the cat's.
- `wuhuram thahum`: the degree goes on the hinge. Autonomous, following the grammar: `longer-chains.md#complex-chaining` (*A `/w/` word that grades the relation goes right before the relation word*).
- `hedam bledavol gelazem blezahol bal` (for C4): the list takes both `bl-` nouns, and `gelazem` stays on `bledavol`, by the rule under **Facts**. Autonomous, following the grammar: `joins.md#right-close`. Phase 1 settled it for every word that names no relation; phase 2 narrowed it to a `/ɡ/` with one `bl-` word after it, since the parser can't tell a tie root from a property.
