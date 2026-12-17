# rulings-pages-and-data: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight: the work map, before the first edit).

Story `rulings-pages-and-data.md`, of the audited epic `idea-rulings.md` (`idea-rulings.md#how-a-ruling-lands`, `idea-rulings.md#checks`). The newcomer section's items keep the story's numbers (N2 to N13), the *walk* section's are W1 and W2.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | each ruling on its row, with page and engine; each ruling that is not autonomous a line of `src/grammar/agent-rulings.tsv` in its cluster's commit | every cluster | open |
| D2a | N2, four doc examples leave a tone mark unread | C8 | open |
| D2b | N3, `om` + `/b/` as a short reply | C6 | open |
| D2c | N4, `say-reasons.md` shows `thunom` for a hypothetical feeling | C7 | open |
| D2d | N5, a feeling word and NOTIONAL in one clause | C7 | open |
| D2e | N6, a phrase hosted by a hook far from its phrase | C10 | open |
| D2f | N7, two-vowel `-rn` on `/x/` | C3 | open; the tree already rejects it (see Facts) |
| D2g | N8, `fenceJoinLabel` and the `bl` `-rl` / `-rm` series outside a, e, o, u | C4 | open |
| D2h | N9, a stray closer with no close-all before it | C5 | open |
| D2i | N10, the `manyDigits` slot | C9 | open |
| D2j | N11, `special-values.md#zero-exponent` gloss order | C9 | open |
| D2k | N12, the F46 (2) link on `numeric-derivation.md` | C9 | open |
| D2l | N13, RN1's side findings (`vaon` inverse entry, `stacked` branch, `voern`, `vurn`) | C3 | open |
| D3 | W1, the twelve `owurol` + hook rows respelled, `hook-compounds.md` agrees | C1 | open |
| D4 | `cheat-sheets/joins-hooks.md` regenerated | C1 | open |
| D5 | W2, `english.md` labels agree; `label-seams.md` states `thue` / `thuo` | C2 | open |
| D6 | `npm run engine-diff -- --diff` shows only the named differences | C11 | open |
| D7 | `grammar-rows -- --check`, `unassigned-rows -- --check`, `grammar-rows -- --rulings` | C11 | open |
| D8 | `npm run round-trip -- --check` | C11 | open |
| D9 | `npm run build` clean, broken stamps confirmed | C11 | open |
| D10 | `npm run verify -- --changed` | C11 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

In order. Each cluster reads its files' bodies only when it starts; sizes are from `outline --cluster` and `wc`.

1. **C1, the *walk* compounds (D3, D4).** `data/lexicon-compounds.csv` (rows 15 to 34), respelled through `npm run -s procedure -- lexicon` with `retie.md`; `retie-docs` then rewrites `docs/grammar/advanced/hook-compounds.md`, `docs/grammar/cheat-sheets/joins-hooks.md`, `docs/grammar/terminology.md`, `docs/grammar/advanced/review-advanced.md`, `docs/grammar/english.md`, `docs/meta/syntax-test-corpus.md`, and the string literals in `src/realize/terms.ts`, `src/realize/meaning.ts`, `src/realize/words.ts`, `src/parse/gloss-inverse.ts`, `src/parse/types.ts`, `src/parse/inspect.test.ts`, `src/parse/resolve.test.ts`, `src/parse/classify.test.ts`, `src/interpret/read-context.ts`, `src/round-trip/round-trip.test.ts`, `src/grammar/hooks/joined.ts`, `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/variant-ratchet-ok.txt`; then `npm run cheat-sheet-blocks -- --write`, and by hand the line above `hook-compounds.md`'s Citation column if it still reads wrong.
2. **C2, `english.md`'s labels (D5).** `docs/grammar/english.md` (~17k), `docs/grammar/beginner/label-seams.md` (the `thue` / `thuo` reading), `docs/grammar/advanced/hook-compounds.md` (the owner gloss of `guoxuvuvul`), `docs/grammar/intermediate/list-structure.md` (read only, for `wubam`), and the row that states `thue` / `thuo` if the ruling changes it. After C1, which respells lines of `english.md` and `hook-compounds.md`.
3. **C3, the `-rn` and verb-join leftovers (D2f, D2l).** `src/parse/gloss-inverse.ts` (~4k; line 38, the `{ dependentVerb: true }` context), `src/parse/sentence-build.ts` (~12k; `verbalDependentIn`, lines 82 and 307), `src/parse/classify.ts:210-225` (`IMPLIED_SUBJECT_SERIES`), the verb-join rows (`src/grammar/joins/lists.ts`, `src/grammar/joins/list-verbs.ts`, `src/grammar/dependents/stand-in-vowels.ts`), `docs/grammar/intermediate/verb-and-stance-joins.md`, `docs/grammar/beginner/no-subject.md`, `docs/meta/unassigned-reserved.md` (generated, `npm run unassigned-rows -- --write`).
4. **C4, the `bl` series glosses (D2g).** `src/parse/morph-gloss-labels.ts` (~10k; `fenceJoinLabel`, lines 180 to 183), the `bl` stand-in rows (`src/grammar/dependents/stand-in-vowels.ts`, shared with C3, so C3 first), the word rule that accepts them under `src/parse/`, `docs/meta/realizer.md:115` (names `blaerl` after a channel as a gap), `docs/meta/unassigned-reserved.md` (generated).
5. **C5, the stray closer (D2h).** The span fence rows under `src/grammar/spans/`, the tokenizer site under `src/parse/` that raises the raw grammar error, `docs/grammar/advanced/span-nesting.md`.
6. **C6, the `om` + `/b/` short reply (D2b).** `src/grammar/fill-ask.ts` (~4k; `reading.shortReply` at 32, `shortReplyNoSentence` at 128), `docs/grammar/beginner/fill-ask-jobs.md` (`#short-replies`), the reader's short-reply site under `src/interpret/`.
7. **C7, feelings and NOTIONAL (D2c, D2d).** `docs/grammar/say-reasons.md` (~31k; its `#emotion-feeling-time` rows), `docs/grammar/intermediate/as-of.md` (read only, `thunom`), `docs/grammar/intermediate/notional.md`, `docs/grammar/beginner/how-you-feel.md` or `feelings.md` (whichever owns the pair), `src/grammar/feelings/`, the reader's frame order under `src/interpret/`.
8. **C8, the lone tone mark (D2a).** `src/interpret/tones.ts` (~2k), `src/grammar/speech/tone.ts` (~4k), `docs/grammar/intermediate/tone-marks.md`, `docs/grammar/intermediate/polar-inventory.md` (lines 241, 247, 603), `docs/grammar/say-questions.md:59`.
9. **C9, the number pages (D2i, D2j, D2k).** `src/grammar/numeric-prefixes.ts` (~14k; `numeric.body.manyDigits` near 329), `docs/grammar/advanced/numeric-derivation.md`, `docs/grammar/advanced/special-values.md` (`#zero-exponent`).
10. **C10, hooks far from their phrase (D2e).** A probe and the pages' own limits (`in-clause-hooks.md`, `hooks.md`); no file unless a page states a limit the engine leaves out.
11. **C11, the story's checks (D1, D6, D7, D8, D9, D10).** D1 holds once every cluster above has landed with its ledger lines. `npm run engine-diff -- --diff`, `grammar-rows`, `unassigned-rows`, `round-trip`, the build and the stamps.

## Open files

None.

## Facts

- The start baseline ran with `--harness` on 293d8f3b2 (0 error keys), so `npm run engine-diff -- --diff` has its record.
- **N7 is already rejected in the tree.** `zazozon vayebel xaorn zalazun vehohel.` fails with `standInRole`, and `xaorn` is a reject witness of that row (`src/grammar/dependents/stand-in-vowels.ts:132`); `xorn` and `xarn` fail the same way. `node scripts/find.mjs --word 'role=x,ending=rn,series=..' --count` gives 0. C3 only confirms it and records it; the id stays `standInRole` (settling rule 4).
- **N2's four examples** are a tone mark on a lone polar word: `polar-inventory.md:241` (`!!yael.`), `:247` (`!!yuel.`), `:603` (`!!yuel.`) and `say-questions.md:59` (`?!yaol.`), each `edge:tone (unplaced)`, construction `tone.scope.word`. No other doc example has an unread entry but the nine `unit:writingSpan (quoteParse)`. The probe is `tmp/scratch/rpd-unread.ts` (untracked; `npx --no-install tsx tmp/scratch/rpd-unread.ts docs/grammar`).
- **N6:** that probe finds no unread word for a hook-hosted phrase, so C10 is left with the pages' limits only.
- **N3:** `zodozel veruvol. om bazozon.` parses (`hook.om`, `reading.shortReply`); `om bazozon.` fails with `shortReplyNoSentence` and `zodozel veruvol om bazozon.` with `hookPlainLandmark`.
- **N4:** `thawethumam thunom blarl zalazun vudurul.` parses (`overlay.unom.th`).
- **N8:** `zazozon vehohel hewem blaerl.` parses and glosses `bl-that-clause`; with a clause after it (`… hewem blaerl zalazun vayebel.`) it fails with `joinlessRun`, where `blarl` opens the clause. `blaorl`, `blaerm`, `bluerl` and `bluarl` behave as `blaerl`.
- **N9:** `d[ azozon ] ]` fails with a raw grammar error (*Expected "#-", …*) and no rejection id.
- **N13:** `zazozon vayebel vehohel voern.` parses as `v-equal-rank`; `zazozon vurn vehohel.` and `vurn vehohel.` fail with `joinlessRun`; `vaon` is the list verb *starts with* (`list-verbs.md`).
- **W1:** the hook rule (`extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m`) gives `ael` *on* and `aol` *using*, `uel` *through* and `uol` *against*. The CSV's `owurol` rows are 20; the twelve are those whose hook holds an `e` or an `o` that the rule swaps (`ol`, `om`, `el`, `em`, `aol`, `aom`, `ael`, `aem`, `uol`, `uom`, `uel`, `uem`); C1 confirms each against the hook table before respelling.
- The rulings ledger's rules are `RULING_RULES` and its marks `RULING_MARKS` in `src/grammar/rulings.ts`; a line's `plan` cell is `rulings-pages-and-data.md`.

## Decisions settled

None yet. The decisions the story leaves open, each the phase owner's under the audited epic, with no blocking test met as written:

- **N2** (review later, `rule-covers` by settling rule 6 or `no-reading`): whether a page teaches a tone mark's reading on a lone polar word.
- **N3** (review later, `page-wins`, `rule-covers` or `no-reading`): what `fill-ask-jobs.md#short-replies` says of a hook-led reply.
- **N5** (review later, `meaning`, *flagged*): what a feeling word and NOTIONAL mean in one clause, in each order.
- **N8** (review later, `no-reading`): the `bl` `-rl` / `-rm` words of a series outside a, e, o, u are reserved `open`.
- **N10** (autonomous or review later, by the probe): whether the `manyDigits` slot leaves label bodies out.
- **N13** (review later): `voern` `no-reading`; `vurn` with an implied subject `page-wins` or `rule-covers`.
- **W1** (review later, settling rule 10, medium): keep the senses and respell the twelve words.
- **W2** (review later, `meaning`, *flagged*): `thue` / `thuo` on `label-seams.md`; the other labels follow their owner pages (autonomous, stated by an owner).
