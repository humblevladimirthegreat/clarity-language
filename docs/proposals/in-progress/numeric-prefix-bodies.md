# Numeric prefix bodies: the marker variants and the engine gaps

**Status:** IN PROGRESS, 2026-12-04; phase 1 started. Second plan of this name. The first one, finished 2026-12-04, shipped the bodies a numeric prefix may hold, now owned by [numeric-derivation.md](../../grammar/advanced/numeric-derivation.md), [more-numeric-prefixes.md](../../grammar/advanced/more-numeric-prefixes.md) and the rows of `src/grammar/numeric-prefixes.ts`, and the solver's `px(B, K)` row, owned by [solver.md](../../meta/solver.md#translation-table) (row 51). Its remainder came back as an idea, and this plan was written from it. User decisions, 2026-12-04 (recommendations accepted; none carried out): [the exponent bodies](#ruling-exponent-bodies) are `open` reservation rows; [the marker variants](#ruling-marker-variants) are ruled family by family as the table says; [the engine gaps](#engine-gaps) 1, 2, 4 and 6 are fixed, 3 goes with the gloss unit, and 5 is left. Planned 2026-12-04, every reproduction rerun that day. Decided 2026-12-04 (user): [a code may hold a decimal point](#od-code-decimal); the free form is taught again with a radio-station example (`_101.9vm`), and the prefix `_1.1` is allowed. Decided 2026-12-04 (user): the example is `_101.9vm`, so letters may follow a code's decimal point, as they follow a comma field (`g_1,2b`); the parser rejects them today, and G1 (3) lets them in. No open decisions. Decided by agent in the first plan, 2026-12-04, to be looked over: the bare magnitude bodies `+e-N` and `-eN` do not keep the kind (no `head` fact) (medium, not flagged; fd21ec78). W1 rejects both, so the decision no longer reaches a word.
**Related:** [numeric-derivation.md](../../grammar/advanced/numeric-derivation.md), [more-numeric-prefixes.md](../../grammar/advanced/more-numeric-prefixes.md), [generations.md](../../grammar/advanced/generations.md#generation-counting), [special-values.md](../../grammar/advanced/special-values.md), [digit-strings.md](../../grammar/beginner/digit-strings.md); [grammar-tables.md](../../meta/grammar-tables.md#changing), [solver.md](../../meta/solver.md#adding-a-row), [realizer.md](../../meta/realizer.md), [glosses.md](../../meta/glosses.md), [unassigned-reserved.md](../../meta/unassigned-reserved.md) (§ Numeric prefixes, and the special value on `#-`); code `src/parse/word.peggy`, `src/parse/enforce-word.ts`, `src/parse/scope.ts`, `src/parse/morph-gloss-labels.ts`, `src/parse/gloss-leaf-number-label.ts`, `src/grammar/numeric-prefixes.ts`, `src/interpret/translate.ts`, `src/interpret/translate-conditions.ts`, `src/interpret/translate-say.ts`, `src/interpret/translate-numeric.ts`, `src/realize/numbers.ts`.
**Order:** starts after `pilot-ruling-leftovers.md` has landed. That plan works on hooks, joins and the holder and does none of this work, but its S5 unit edits `translate-conditions.ts`, so S2 re-finds its three lines first. `shared-interpretation.md` (ready) edits `translate-say.ts` elsewhere in the file; a rebase keeps both.
**Decisions:** *audited*
**Design authority:** a numeric prefix's body, and how the engines carry a prefixed noun.

- **Newly allowed:** a minus body with a longer count (several digits, a decimal, groups, an exponent: `-22`, `-1.1`, `-12,000`, `-3e3`), read as the privative; a hyperbole with a mantissa of several digits or a decimal, on any of its markers (`+12e`, `+1.1e`, `-12e`, `#12e`); a rank in digit groups (`#1,000`); a code with fields or a decimal point (`_12,3`, `_1.1`). Letters after a code's decimal point, in both spellings (`g_101.9vm`, 🔊 `grebamobayenavemel`). A free code with a decimal point (`g_101.9vm`, a radio station) is taught on [digitless-exponents.md](../../grammar/intermediate/digitless-exponents.md#exponents), where `ye` is.
- **Newly rejected** (each an `open` reservation row): `+e-0`, `-e0`, `#e0`, `-3e0`, `-e-10`; an exponent with digits on a rank (`#e3`, `#e-1`, `#3e3`); a special value on `#-` (`#-e`, `#-1e`); the bare `+e-N` (`+e-1`); a bare minus band and a minus percent (`-e3`, `-1%`); a rank with a decimal or a percent (`#1.1`, `#1%`).
- **Readings:** a noun with a numeric prefix brings in a new member, as any content noun does; a condition, a hinge and a cause keep the prefix (`px`).
- **Glosses:** a digit before a digitless exponent (`+3e`) gets a label of its own, so it no longer glosses as `+e-3`. No prefix word's gloss changes.

## Problem

The word grammar accepts 23 numeric prefix bodies that no page teaches and no row rules, so a learner who builds one gets a word with no reading. The user has now ruled on each one. Some engine paths also lose a prefixed kind. A prefixed noun is not a new member, so `zazozon dragexezuyol vayebel.` writes `d(px(v(3),ezuyo))` where a bare noun writes `isa(nm(…),ezuyo)`. A condition writes the bare root. The glosser gives `+3e` and `+e-3` the same label, so neither one round-trips. A free bare order of magnitude does not spell at all.

## Goals

- The word grammar accepts exactly the bodies ruled in. Each rejected body is a reservation row with its generated `unassigned-reserved.md` entry, and `numeric.body.exponentUnruled` and `numeric.body.markerVariantsUnruled` are gone.
- Every newly allowed body is taught with an example, and its row cites that sentence.
- A prefixed noun is a new member, and every place the solver writes a kind keeps the prefix.
- `zazozon dadowemx grawagel vebal.` and `zazozon dadowemx gragewal vebal.` round-trip.

## Non-goals

- Gap 5, a structural matcher for `NumberBody`: the witnesses hold each row.
- A reading for any body ruled `open` here. The free twins of family i (`g#1.1`, `g#1%`) parse with no page teaching them; that is a free-number gap, logged by W1 and not changed.
- New checkpoint items. Each newly allowed body is a sentence in a section that already has practice.

## Rulings

One rule for the pages: **the prefix takes a free number's body wherever that body gives the kind a reading.**

<a id="ruling-exponent-bodies"></a>**The exponent bodies** (row `numeric.body.exponentUnruled`). `zrawumoxolamal` (`+e-0`), `zruwamoxolamal` (`-e0`), `zrowamoxolamal` (`#e0`), `zruwamoyagexolamal` (`-3e0`) and `zruwubamoxolamal` (`-e-10`) each become a reject witness on the reservation row whose cell they mirror. `+e-0` goes on `numeric.reserved.onesBand` (family g), `-e0` goes with family h, `#e0` with family e, `-3e0` on `numeric.reserved.scaleAssert`, and `-e-10` on `numeric.reserved.quasiMany`.

<a id="ruling-marker-variants"></a>**The marker variants** (row `numeric.body.markerVariantsUnruled`, and `_12,3` on `numeric.body.groups`):

| # | Bodies (witness) | Free twin | Ruling |
|---|------------------|-----------|--------|
| a | `-22` `zrudodoxezuyol`, `-1.1` `zrubayebaxezuyol`, `-12,000` `zrubadothemomomoxezuyol`, `-3e3` `zruwageyagexobeval` | after a plain noun, a [fraction](../../grammar/intermediate/measures-and-percent.md#fractions) (`grudodol` *one 22nd of*) | allow, as the privative: *lacks the 22-part structure*. The one-digit `-2` is already privative, so the fraction reading loses |
| b | `+12e` `zrabadowaxazulam`, `+1.1e` `zrabayebawaxazulam`, `-12e` `zrubadowaxazulam`, `#12e` `zrobadowaxazulam` | `g+3e` *three gazillion*: the mantissa counts the gazillions | allow: *a twelve-gazillion mess* |
| c | `#1,000` `zrobathemomomoxobewom` | a rank in groups | allow: an allowed long rank past 999 is spelled in groups ([D-91](../../meta/design-decisions.md)) |
| d | `_12,3` `zrebadothegexohahal`; `_1.1` `zrebayebaxurahal` | code fields ([digit strings](../../grammar/beginner/digit-strings.md)) | allow both; the free decimal code is taught first ([decided](#od-code-decimal)) |
| e | `#e3` `zrowagexolamal`, `#e-1` `zrowubaxolamal`, `#3e3` `zrowageyagexobeval`, `#e0` | an exponent on a rank is a [generation](../../grammar/advanced/generations.md#generation-counting) | `open`: a generation counts from a focus, and a kind has none |
| f | `#-e` `zruowaxobewom`, `#-1e` `zruobawaxobewom` | the `open` cell *a special value on `#-`*; free `gruowal` → `specialValueMarker` | `open`, the kind twin |
| g | `+e-1` `zrawubaxolamal`, `+e-0` | `g+e-1` the tenths band | reject: the page's *The exponent is 1 or more* |
| h | `-e3` `zruwagexolamal`, `-1%` `zrubayoxezuyol`, `-e0` | negative thousands band; negative percent | `open`: privative and a negative size or portion compete |
| i | `#1.1` `zrobayebaxezuyol`, `#1%` `zrobayoxezuyol` | parse, but no page teaches them | `open` |

The free twins were probed in `zanal g… vuzuvem.` on 2026-12-04. The glosses printed today for e, f and the decimal hyperbole (`#-e3`, `#--e`, `+-e-1.1`) are the glosser's fallback, which joins its pieces with `-`. G1 fixes the label for a digit before a digitless exponent; the others become rejected words.

<a id="engine-gaps"></a>**The engine gaps.** Each reproduction was rerun on 2026-12-04:

1. **A prefixed noun is not a new member.** `memberNoun()` (`src/parse/scope.ts:317-321`) lets in content nouns and `x` compounds, but not `xFamily === "numeric"`. `node scripts/reading.mjs probe --program` on `zazozon dragexezuyol vayebel.` → `holds(ayebe(z(azozo),d(px(v(3),ezuyo))))` and no `isa`. numeric-derivation.md already says *The finished word behaves as a content word*, so no page changes. S1.
2. **Conditions drop `px`.** `translate-conditions.ts:97` (an or-list member), `:312` (`nounCondition`, R4b-1) and `:329-334` (`nounHinge`, R4e-7) write `name(root)`. `zragexerulal gohem blugalal.` → `holds(isa(nm("t:0.0",z),erula)) :- …`; `zazozon vowurol thahum blragexerulal.` → `holds(erula)`, `holds(cause(erula,owuro(z(azozo))))`; `zazozon vowurol thahum blragexerulal blugalal bel.` → `{ holds(erula) }`. `translate-say.ts:232` (`holderOf`) does the same but cannot be reached today. S2.
3. **The fallback label collides.** `morph-gloss-labels.ts:423` joins marker, exponent and body: `node scripts/parse.mjs 'zazozon dadowemx gragewal vebal.' 'zazozon dadowemx grawugel vebal.'` → both `g-+-e-3`. `npm run -s realize -- view 'zazozon dadowemx gragewal vebal.'` → `gap:noSpell … gloss does not round-trip`. The parser folds a mantissa into `digitlessExp` only for `0` and `1` (`word.peggy:92-94`). G1.
4. **A free bare magnitude does not spell.** `npm run -s realize -- view 'zazozon dadowemx grawagel vebal.'` → `gap:noSpell … no Ageben form glosses as g-e3`. `DIGITLESS_EXP` (`src/realize/numbers.ts:55`) misses `e3` / `e-3`, so `label()` drops the `+`. G1.
5. `NumberBody` is description only (`src/grammar/types.ts:149-163`). Not in this plan.
6. **A stale comment.** `translate.ts:1368` titles the head block *Compound heads, from compoundHeads().*, but `prefixHeads` (:1344) feeds it too; it is printed in `src/interpret/fixtures/solve-numeric.lp:88` and `solve-compound.lp:85`. S1.

## Implementation plan

The work runs through subagents in two phases. At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends. Each unit is briefed from its item text here and from earlier units' results (the new row ids, the label table), never from their reports or diffs.

`src/grammar/numeric-prefixes.ts` has one writer per phase: W1, then N1. `src/parse/word.peggy` has one writer per phase: W1, then G1.

**Before each wave** the orchestrator:

- runs `npm run engine-diff -- --save --reuse` and `npm run sweep -- --save` in its checkout, so the merged wave is one diff against the phase's start;
- phase 1: counts, in one `node scripts/find.mjs --batch FILE --count`, the doc examples that hold a body W1 rejects. Any such example is a stop-and-alert finding;
- phase 2: counts the doc examples whose gloss G1's label changes (free digit-before-digitless-exponent numbers: `g+3e`, `g-1e`, `g#3e` and their kin) and adds each page that holds one to G1's list. A page that is also on N1's list (numeric-derivation.md, more-numeric-prefixes.md, digitless-exponents.md) is a stop-and-alert finding;
- checks each code unit's list against the code ([step 2](../../meta/procedures/proposals.md#running-with-subagents)): `npm run -s deps -- --importers FILE` on each file the unit edits, and `grep -rl` on each id it changes;
- phase 2: writes W1's new row ids into N1's notes.

### Phases

- **Phase 1, the rejections and the solver.** Wave: W1, S1, S2. W1 edits `word.peggy`, its generated parser, `enforce-word.ts`, the word tests and the row file. S1 edits `src/parse/scope.ts` and its test, `translate.ts`, the numeric solver tests and the two goldens. S2 edits `translate-conditions.ts`, `translate-say.ts` and the rounds tests and fixtures. W1 and S1 both edit under `src/parse/`, so each lists single files, and they share none. No unit reads another's output: the rejected bodies appear in no solver fixture. The phase ends here because phase 2's units edit the row file and `word.peggy` that W1 leaves.
- **Phase 2, the labels and the teaching.** Wave: G1, N1. Tail: SG1. G1 edits `word.peggy` (the folded mantissa, and letters after a code's point), the word tests, the gloss label files, `src/realize/numbers.ts` and the pages whose free-number glosses change. N1 edits digitless-exponents.md, numeric-derivation.md, more-numeric-prefixes.md and the row file. N1 needs no output from G1, because G1 leaves every prefix word's gloss as it prints today. Then this proposal's deletion.

### Units

**W1 The word grammar rejects the ruled-out bodies.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [changing a family with rows](../../meta/grammar-tables.md#changing), [statuses](../../meta/grammar-tables.md#statuses).
(1) **Rejections.** Each of these parses today and must give no word, inside the numeric prefix only (a free number keeps what it has). Family e: `zrowagexolamal`, `zrowubaxolamal`, `zrowageyagexobeval`, `zrowamoxolamal`, and any `ro` or `ruo` body with exponent digits. Family f: `zruowaxobewom`, `zruobawaxobewom`, and any `ruo` body with a digitless exponent (raise `specialValueMarker` as the free word does, `enforce-word.ts:441`). Family g: `zrawubaxolamal`, `zrawumoxolamal`. Family h: `zruwagexolamal`, `zruwamoxolamal`, `zrubayoxezuyol`. Family i: `zrobayebaxezuyol`, `zrobayoxezuyol`. The exponent bodies: `zruwamoyagexolamal`, `zruwubamoxolamal`. These must still parse: `zrudodoxezuyol`, `zrubayebaxezuyol`, `zrubadothemomomoxezuyol`, `zruwageyagexobeval`, `zrabadowaxazulam`, `zrabayebawaxazulam`, `zrubadowaxazulam`, `zrobadowaxazulam`, `zrobathemomomoxobewom`, `zrebadothegexohahal`, `zrebayebaxurahal`, `zrobawaxoguvol`, `zrawagexolamal`, `zruwudoxewum`, `zrawubayamoxobevam`, `zruobaxezuyol`, and every accept witness of an `allowed` row. The checks go in `numericBodyOk` (`word.peggy:101`) or `enforce-word.ts`; regenerate with `npm run generate:word`. In the row file, `numeric.body.exponentUnruled` goes. Each rejected body is a reject witness on the reservation row the [rulings](#ruling-marker-variants) name: `+e-1` and `+e-0` on `numeric.reserved.onesBand` (its note becomes *a kind has no band below tens*), `-3e0` on `scaleAssert` and `-e-10` on `quasiMany`. Families e, f, h and i get new `open` rows with `noWord` and a note, e.g. *Kind twin of a free generation (`g#e2`): a generation counts from a focus, and a kind has none*. `numeric.body.markerVariantsUnruled` keeps only the allowed witnesses (families a to d) and stays `unruled` for N1.
(2) **The rank in groups.** `zrobathemomomoxobewom` (`#1,000`) is taught by the long-rank sentence plus the group separator. Make it an accept witness of an `allowed` row (a new `numeric.body.rankGroups`, or `rankLong` widened), citing *A rank past the ninth takes more digits, said one after another as in a free rank* (numeric-derivation.md#ordinal-digit-morphs-n) and *A body of a thousand or more is said in groups* (more-numeric-prefixes.md#longer-part-count). Take it off `markerVariantsUnruled`. Report the new row ids. Log, without changing anything, that free `g#1.1` and `g#1%` parse with no page teaching them.
**May edit:** `src/parse/word.peggy`, `src/generated/word-parser.js`, `src/generated/word-parser.d.ts`, `src/parse/enforce-word.ts`, `src/parse/word.test.ts`, `src/parse/numeric-rows.test.ts`, `src/parse/invalid-forms.test.ts`, `src/grammar/numeric-prefixes.ts`, `src/grammar/types.ts`.

**S1 A prefixed noun is a new member.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [solver.md § Adding a row](../../meta/solver.md#adding-a-row), [encoding](../../meta/solver.md#encoding).
(1) [Engine gap 1](#engine-gaps): `node scripts/reading.mjs probe --program` on `zazozon dragexezuyol vayebel.` → `holds(ayebe(z(azozo),d(px(v(3),ezuyo))))`, where `zazozon dezuyol vayebel.` gives `holds(isa(nm("t:0.0",d),ezuyo))`. Let `memberNoun()` (`src/parse/scope.ts:317-321`) take `xFamily === "numeric"` too, so the noun gets its `slot:newMember` frame. `firstMention()` already calls `thingKind`, so the expected program is `isa(nm("t:0.0",d),px(v(3),ezuyo))` with its `head` fact. Update `translate-numeric.test.ts` (the `d(px(…))` assertions near :39 and :46), add a `scope.test.ts` case, and rewrite the example in solver.md row 51. `npm run engine-diff -- --diff`: the new-member frames of the prefix examples move, and nothing else. Run `npm run round-trip -- --check`.
(2) [Engine gap 6](#engine-gaps): retitle the head-block section at `translate.ts:1368` so it names both sources (compound and prefix heads). Then regenerate `solve-numeric.lp` and `solve-compound.lp` with `UPDATE_GOLDEN=1 npm test -- src/interpret/translate.test.ts`.
**May edit:** `src/parse/scope.ts`, `src/parse/scope.test.ts`, `src/interpret/translate.ts`, `src/interpret/translate-numeric.test.ts`, `src/interpret/translate.test.ts`, `src/interpret/fixtures/solve-numeric.lp`, `src/interpret/fixtures/solve-compound.lp`, `docs/meta/solver.md`.

**S2 Conditions keep the prefix.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [solver.md § Adding a row](../../meta/solver.md#adding-a-row).
(1) [Engine gap 2](#engine-gaps). `pilot-ruling-leftovers.md` has since edited `translate-conditions.ts`, so first re-find the sites that write `name(…root)` as a kind: an or-list member (was :97), `nounCondition` (R4b-1, was :312) and `nounHinge` (R4e-7, was :329-334). `node scripts/reading.mjs probe --program` on `zragexerulal gohem blugalal.` → `holds(isa(nm("t:0.0",z),erula)) :- …`; on `zazozon vowurol thahum blragexerulal.` → `holds(erula)`; on `zazozon vowurol thahum blragexerulal blugalal bel.` → `{ holds(erula) }`. At each site, keep `name(root)` as the `tr.kinds` key and write the term with `thingKind(tr, t)` (`src/interpret/translate-numeric.ts:48`), so the program writes `px(v(3),erula)` and its `head` fact. Make the same change in `holderOf` (`translate-say.ts:232`), which no sentence reaches today. Add one prefixed case each to `solve-hinges.txt` (R4e-7, R4b-1) and `solve-because.txt` (R4b-7), run through `solve-rounds.test.ts`. `npm run engine-diff -- --diff` and `npm run sweep -- --diff` in the report.
**May edit:** `src/interpret/translate-conditions.ts`, `src/interpret/translate-say.ts`, `src/interpret/solve-rounds.test.ts`, `src/interpret/fixtures/solve-hinges.txt`, `src/interpret/fixtures/solve-because.txt`.

**G1 A label for a digit before a digitless exponent; the bare magnitude spells.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [morph gloss format](../../meta/glosses.md#morph-gloss-format) (*Word shape*, *Round trip*), [realizer.md](../../meta/realizer.md#round-trip) (*the ratchet*).
(1) [Engine gap 3](#engine-gaps): `node scripts/parse.mjs 'zazozon dadowemx gragewal vebal.' 'zazozon dadowemx grawugel vebal.'` → both `g-+-e-3`. Extend the fold at `word.peggy:92-94`, which today keeps a mantissa of `0` or `1` before `e` / `e-` in `digitlessExp`, to any mantissa: several digits and a decimal included, on every marker that takes a hyperbole. Give the folded stem one label in `morph-gloss-labels.ts` that says what it is (the free *three gazillion* of [special-values.md](../../grammar/advanced/special-values.md#hyperbole)), with its inverse in `gloss-leaf-number-label.ts`, so that `gragewal` round-trips and differs from `grawugel`. No label may equal a root sense (`builtFrontClashes`). The gloss of every prefix word stays as it prints today (`zrabadowaxazulam` → `z-twelve-gazillion-x-disorder`). Update each page gloss the change moves (the notes list the pages); `npm run spell-docs` and `gloss-inverse.test.ts` pass. Report the label table: form, old gloss, new gloss.
(2) [Engine gap 4](#engine-gaps): `npm run -s realize -- view 'zazozon dadowemx grawagel vebal.'` → `gap:noSpell … g-e3`. Let `DIGITLESS_EXP` (`src/realize/numbers.ts:55`) take a bare exponent with digits (`e3`, `e-3`), so `label()` keeps the marker. Both sentences above then round-trip; add them to the realizer's number tests. Run `npm run round-trip -- --check`.
(3) **Letters after a code's point** ([decision](#od-code-decimal)). Today `node scripts/parse.mjs 'g_101.9vm' 'grebamobayenavemel' 'zrebayebabuxurahal'` → each *Expected [0-9]* (or a digit syllable) at the first letter, while `g_1,2b`, `g_101vm` and `zrebubaxurahal` parse. In `word.peggy`, let the part of a `_` code after `.` (written) and after `ye` (spoken) hold letters as the part after a comma field does, by the same character rule; a count, rank or sign keeps digits only after its point. After it, `g_101.9vm` → `g-_101.9vm`, `grebamobayenavemel` → `g-_101.9vm.spelled`, and `zrebayebabuxurahal` parses as a code prefix. Add them to the word tests, and check that the realizer spells `g_101.9vm` back (`npm run round-trip -- --check`).
**May edit:** `src/parse/word.peggy`, `src/generated/word-parser.js`, `src/generated/word-parser.d.ts`, `src/parse/word.test.ts`, `src/parse/morph-gloss-labels.ts`, `src/parse/gloss-leaf-number-label.ts`, `src/parse/morph-gloss.test.ts`, `src/parse/gloss-inverse.test.ts`, `src/realize/numbers.ts`, `src/realize/terms-number.test.ts`, `src/realize/numbers-and-literals.test.ts`, and the grammar pages the notes list.

**N1 Teach the newly allowed bodies.**
Agent `proposal-worker`, `model: fable`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [changing a family with rows](../../meta/grammar-tables.md#changing), [cites and verdicts](../../meta/grammar-tables.md#verdicts), [doc-style checklist](../../meta/doc-style.md#checklist).
(1) **The pages.** First the free form. In [digitless-exponents.md § exponents](../../grammar/intermediate/digitless-exponents.md#exponents), where `ye` is taught as the decimal point, add that a code may hold the point too, with a radio station as the example: *the station on 101.9 FM* is `_101.9vm` on the noun for the station (English *f* is written `v`, as in *F-16*, per [letter codes](../../grammar/intermediate/number-markers.md#letter-codes)), checked with `--at digitless-exponents.md#exponents`. Leave digit-strings.md's *Write a version as separate fields, not a decimal* as it is: a version has fields, and a frequency has a point. Then the prefix. In [more-numeric-prefixes.md § A longer count of parts](../../grammar/advanced/more-numeric-prefixes.md#longer-part-count), teach the other bodies that take a longer number, each with a worked example or a table row: a minus body stays the [privative](../../grammar/advanced/numeric-derivation.md#scalar-digit-morphs-n-n) with a longer count (`-12`, a decimal, groups; a dialogue without a twelve-part structure); a hyperbole's mantissa may have several digits or a decimal (`zrabadowaxazulam`, *a twelve-gazillion mess*); a code may have fields, with `the` between them as in a free code (`zrebadothegexohahal`), or a decimal point (`zrebayebaxurahal`). In § A part count with an exponent, one clause says a minus body takes the exponent spelling too (`zruwageyagexobeval`). Where numeric-derivation.md's hyperbole or label section rules a longer body out (the hyperbole cite says *the digit in front*), reword it so the page teaches its one-digit bodies without ruling a longer one out, with no forward link. Update the agent summaries of the sections you change. Check every example with `node scripts/parse.mjs --check-lexicon … --at more-numeric-prefixes.md#longer-part-count`.
(2) **The rows.** `numeric.body.markerVariantsUnruled` goes. Each of its witnesses becomes an accept witness of an `allowed` row (one row per family, new or widened, e.g. `numeric.body.privativeLong`, `hyperbole` widened to several digits), each citing the sentence (1) wrote. `zrebadothegexohahal` moves from `numeric.body.groups` to the code row. `npm run grammar-rows -- --check numeric-prefixes.ts` and `--prose` on both pages pass.
**May edit:** `docs/grammar/intermediate/digitless-exponents.md`, `docs/grammar/advanced/numeric-derivation.md`, `docs/grammar/advanced/more-numeric-prefixes.md`, `src/grammar/numeric-prefixes.ts`.

**SG1 Style gate** (tail of phase 2).
Agent `style-editor`, `model: fable`, effort `high`.
(1) Review the `npm run changed-sections -- <rev>` list, where `<rev>` is the commit before this proposal's first. Wording only; report any cite quote a rewording would break, and leave it as it is.
**May edit:** the sections on that list.

### Rule digest (pasted into every brief)

```
Numeric prefix bodies, second plan.
- Every ruling here is the user's. Carry out your items as written; settle nothing else. A difference
  between a page and an engine that your items do not name is logged in the report (page sentence,
  repro line, what printed), never fixed. Recheck each repro before acting on it; one that no longer
  prints what the brief says is reported first.
- A change to what the parser accepts or how a form reads is a row change, in the same unit: the row's
  fields, status, witnesses and cite (docs/meta/grammar-tables.md#changing). Files under src/grammar/
  are literals only. A reservation row is `open` with a note, `noWord` and a reject witness. Never
  write a generated block into a page or run a --write tool: report that grammar-rows --render,
  unassigned-rows, cheat-sheet-blocks or realizer-tables is stale.
- A numeric prefix's body changes only inside the prefix: a free number keeps what it parses and
  how it glosses, except the label G1 is briefed to add.
- Engine items: npm run engine-diff -- --save --reuse before the item, npm run engine-diff -- --diff
  after it, started in the background beside the foreground verify -- --changed. The records that
  moved are the change: report the count per kind and five examples. A record you did not mean to
  move is a bug to fix before the report.
- Solver changes follow docs/meta/solver.md § Adding a row. Clingo 5 / 6 common ground; the
  translator never walks the parse tree; mark each part with tr.use().
- Grammar prose: say what the form means, in the page's own terms. Never a link to a later page
  (npm run -s lint:forward-links, and --from PAGE[#ID] --to PAGE[#ID] for one link), never a recipe
  page. Self-check against docs/meta/doc-style.md#checklist. A reworded sentence may break a cite:
  run npm run grammar-rows -- --check numeric-prefixes.ts and --prose PAGE, and move the quote.
- Check forms in one batched call: node scripts/parse.mjs --check-lexicon '<a>' '<b>' … (add
  --at <page>#<id> for an example on a stage page). Readings in one file: node scripts/reading.mjs
  probe F (cases separated by ---; --program only with --case N). Count doc examples with
  node scripts/find.mjs, not grep. Never trust a form from memory or from this brief.
- Units that touch src/realize/ or add doc examples run npm run round-trip -- --check once before the
  report; it writes nothing.
- Read slices: npm run -s outline -- FILE, then the ranges you need; grep with -l or -c first. Source
  files: about 800 lines soft, a 1500-line ceiling that warns; split with npm run move-decl.
- Scripts go in a file under tmp/scratch/, never inline. No prettier.
- Wave units: every Bash command starts `cd <wt> && `, every Read / Edit / Write path starts `<wt>/`.
- Verify with npm run verify -- --changed --allow-generate at the end of each item, plus
  npm test -- FILE for each test file you changed, each in its own Bash call; read only new error
  lines. Never a full verify, npm run build or npm test.
- Reserved (the orchestrator's): AGENTS.md, .claude/, data/, docs/meta/interpreter.md,
  design-decisions.md, unassigned-reserved.md, grammar-tables.md, realizer.md, the sidebar
  (reading-order.ts), the drill allowlist, level reviews, cheat sheets, the round-trip ratchet,
  scripts/lib/test-doc-reads.json, *.generated.ts files, this proposal, and every file on another
  wave unit's list. Report each edit they need as exact old and new text.
- Stop and report, without working around, when: a premise here no longer holds; later units would
  need a different design or order; skipping would leave later units on a broken state; or enough is
  skipped that the goals can't be met.
- At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files
  you have read, and stop at the first item boundary once it passes 100k or when the next item needs
  files you have not read. When you stop, leave the tree green and report: done, left: (as steps),
  read: (the file ranges you read and what you found there), files touched.
Do not commit. Report (about 150 words, plus any table the brief asks for):
  done: one line | files: count | per item: engine-diff records moved, sweep line | new ids, rows,
  witnesses and labels | verify: the line | round-trip: the line if run | registry edits for the
  orchestrator (exact text) | differences logged | edited beyond the brief | skips with reasons |
  left: | read: | inefficient:
```

### Gates

- **Each unit:** `npm run verify -- --changed --allow-generate` in its worktree, `npm test -- FILE` for each test file it changed, and for W1, S1, S2 and G1 its own `npm run engine-diff -- --diff`.
- **After the merge,** in this order: `npm run grammar-rows -- --render --write` and `npm run unassigned-rows -- --write`, each committed alone when it writes; `npm run cheat-sheet-blocks -- --write`, committed alone; `npm run realizer-tables -- --write` when a unit reports it stale; the registry edits (below); `npm run round-trip -- --lower`; `npm run engine-diff -- --diff` and `npm run sweep -- --diff` against the phase's start, whose moved records must be the sum of the units' reports, with any other record sent back to the unit whose list holds the file ([step 14](../../meta/procedures/proposals.md#running-with-subagents)); the tail, if any; the [rebase onto `main`](../../meta/procedures/proposals.md#rebase-before-the-final-check); `npm test`; one full `npm run verify -- --allow-generate` against the phase's baseline.
- **Registry edits.** Phase 1: the new reservation rows reach `unassigned-reserved.md` through `unassigned-rows`. No `design-decisions.md` entry, since every rejection is *no reading yet*. Add `npm run test-doc-reads -- --write FILE…` for each new test that reads a doc. Phase 2: any `realizer.md` § Gaps line G1 reports, and `test-doc-reads` as in phase 1.
- **Style:** SG1 is the tail of phase 2. N1 and G1 self-check their sentences, and no grammar edit gets a review of its own.
- **Final gate:** phase 2's full `npm run verify`, passing with nothing left on a **generate** row; neither `npm run build` nor `npm test` runs after it.
- No recall gate: no unit edits `say-*.md`, `english.md` or `src/english-helper/`.

### Commits

One commit per unit after its gate, in its worktree; only the orchestrator commits. Messages start `numeric-prefix-bodies W1:` (and so on; `numeric-prefix-bodies phase 1:` for a consolidation), with the unit's `engine-diff` count where it has one, then `[skip-cd]`, then the co-author line. Phase 1 makes five: W1, S1, S2, the registry edits and the consolidation. Phase 2 makes six: G1, N1, SG1, the registry edits, the consolidation and the deletion of this proposal. Each `--write` tool adds one commit in a phase where it writes (the row blocks, the unassigned entries, the cheat-sheet blocks, the realizer tables, the ratchet), about 18 commits in all.

## Open decisions

None.

### Decided

<a id="od-code-decimal"></a>**A code with a decimal point** (found while planning, 2026-12-04). No grammar page teaches a free code with a decimal. D-61 keeps `ye` in a code, but the only page sentence about it, digit-strings.md's *Write a version as separate fields, not a decimal*, steers the other way. **Decided (user, 2026-12-04):** decimal points are fine in codes, and the radio-station example (`_101.9vm`) goes back on a page. **Decided (user, 2026-12-04):** the example carries letters after the point; the parser rejected them in both spellings (`g_101.9vm`, `grebamobayenavemel`: *Expected [0-9]*) while letters after a comma field already parse, so G1 (3) widens the decimal part. N1 teaches it on digitless-exponents.md, where `ye` is first taught (digit-strings.md is a Beginner page, before `ye`), and then allows the prefix `_1.1`. The version sentence stays, since a version has fields.

## Background

The [rulings](#ruling-marker-variants) came from checking each body against its free twin. The free twins of `-22` and `-12` gloss *one-22nd-of* and *one-12th-of* after a plain noun, so a learner meets `-N` as a fraction before the prefix. But the prefix's one-digit privative (`drudoxabewom` *one-sided commitment*, not *half a commitment*) already parts from that reading, so family a follows the prefix. [generations.md](../../grammar/advanced/generations.md#generation-counting) says an exponent on a rank is a generation, so `#3e3` is not `#3,000`. The exponent section's *the word names the kind that the plain digits name* holds for counts only. No page teaches a rank with a decimal or a percent.
