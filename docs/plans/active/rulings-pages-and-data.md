# rulings-pages-and-data: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 done (preflight, C1 and C10); phase 2 starts at C2.

Story `rulings-pages-and-data.md`, of the audited epic `idea-rulings.md` (`idea-rulings.md#how-a-ruling-lands`, `idea-rulings.md#checks`). The newcomer section's items keep the story's numbers (N2 to N13), the *walk* section's are W1 and W2.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | each ruling on its row, with page and engine; each ruling that is not autonomous a line of `src/grammar/agent-rulings.tsv` in its cluster's commit | every cluster | open (W1's line is in) |
| D2a | N2, four doc examples leave a tone mark unread | C8 | open |
| D2b | N3, `om` + `/b/` as a short reply | C6 | open |
| D2c | N4, `say-reasons.md` shows `thunom` for a hypothetical feeling | C7 | open |
| D2d | N5, a feeling word and NOTIONAL in one clause | C7 | open |
| D2e | N6, a phrase hosted by a hook far from its phrase | C10 | holds, *no difference* |
| D2f | N7, two-vowel `-rn` on `/x/` | C3 | open; the tree already rejects it (see Facts) |
| D2g | N8, `fenceJoinLabel` and the `bl` `-rl` / `-rm` series outside a, e, o, u | C4 | open |
| D2h | N9, a stray closer with no close-all before it | C5 | open |
| D2i | N10, the `manyDigits` slot | C9 | open |
| D2j | N11, `special-values.md#zero-exponent` gloss order | C9 | open |
| D2k | N12, the F46 (2) link on `numeric-derivation.md` | C9 | open |
| D2l | N13, RN1's side findings (`vaon` inverse entry, `stacked` branch, `voern`, `vurn`) | C3 | open |
| D3 | W1, the twelve `owurol` + hook rows respelled, `hook-compounds.md` agrees | C1 | holds |
| D4 | `cheat-sheets/joins-hooks.md` regenerated | C1 | holds |
| D5 | W2, `english.md` labels agree; `label-seams.md` states `thue` / `thuo` | C2 | open |
| D6 | `npm run engine-diff -- --diff` shows only the named differences | C11 | open |
| D7 | `grammar-rows -- --check`, `unassigned-rows -- --check`, `grammar-rows -- --rulings` | C11 | open |
| D8 | `npm run round-trip -- --check` | C11 | open |
| D9 | `npm run build` clean, broken stamps confirmed | C11 | open |
| D10 | `npm run verify -- --changed` | C11 | open |

## Done items that hold

- **D3:** phase 1, C1. The twelve rows are respelled in `data/lexicon-compounds.csv` and `retie-docs` rewrote `hook-compounds.md` (the Citation column's 12 cells and the two blocks, now `zazozon dabowum vowuroluel.` and `zalazun dedudal vowurolol.`), so the line above the column reads right as it stands. Phase 1's full verify passed.
- **D4:** phase 1, C1. `retie-docs --write` rewrote the sheet's six rows and ran `npm run cheat-sheet-blocks -- --write`, which wrote nothing more; the build's cheat-sheet check passes.
- **D2e:** phase 1, C10, *no difference*. The page states the limit (*A is the phrase right before the hook, in the same role as B*, the agent summary of `in-clause-hooks.md`) and the engine holds it: `zazozon dedudal vayebel el dogudal.` fails with `hookSameRole`, and `zazozon dedudal el dogudal vayebel.` parses. The reader leaves no word of a hook-hosted phrase unread in any doc example (`tmp/scratch/rpd-unread.ts`). Nothing changed.

## Closed files

- `data/lexicon-compounds.csv`
- `docs/grammar/cheat-sheets/joins-hooks.md`
- `docs/meta/syntax-test-corpus.md`
- `src/retie/rebuild.ts`
- `src/retie/verify.ts`
- `src/retie/retie-tokens.test.ts`
- `src/round-trip/round-trip-ratchet-ok.txt`
- `src/round-trip/variant-ratchet-ok.txt`

## Clusters left

In order. Each cluster reads its files' bodies only when it starts; sizes are from `outline --cluster` and `wc`.

1. **C2, `english.md`'s labels (D5).** `docs/grammar/english.md` (~17k), `docs/grammar/beginner/label-seams.md` (the `thue` / `thuo` reading), `docs/grammar/advanced/hook-compounds.md` (the owner gloss of `guoxuvuvul`, *anti-fighting* there; C1's retie already wrote its walk words), `docs/grammar/intermediate/list-structure.md` (read only, for `wubam`), and the row that states `thue` / `thuo` if the ruling changes it.
2. **C3, the `-rn` and verb-join leftovers (D2f, D2l).** `src/parse/gloss-inverse.ts` (~4k; line 38, the `{ dependentVerb: true }` context), `src/parse/sentence-build.ts` (~12k; `verbalDependentIn`, lines 82 and 307), `src/parse/classify.ts:210-225` (`IMPLIED_SUBJECT_SERIES`), the verb-join rows (`src/grammar/joins/lists.ts`, `src/grammar/joins/list-verbs.ts`, `src/grammar/dependents/stand-in-vowels.ts`), `docs/grammar/intermediate/verb-and-stance-joins.md`, `docs/grammar/beginner/no-subject.md`, `docs/meta/unassigned-reserved.md` (generated, `npm run unassigned-rows -- --write`).
3. **C4, the `bl` series glosses (D2g).** `src/parse/morph-gloss-labels.ts` (~10k; `fenceJoinLabel`, lines 180 to 183), the `bl` stand-in rows (`src/grammar/dependents/stand-in-vowels.ts`, shared with C3, so C3 first), the word rule that accepts them under `src/parse/`, `docs/meta/realizer.md:115` (names `blaerl` after a channel as a gap), `docs/meta/unassigned-reserved.md` (generated).
4. **C5, the stray closer (D2h).** The span fence rows under `src/grammar/spans/`, the tokenizer site under `src/parse/` that raises the raw grammar error, `docs/grammar/advanced/span-nesting.md`.
5. **C6, the `om` + `/b/` short reply (D2b).** `src/grammar/fill-ask.ts` (~4k; `reading.shortReply` at 32, `shortReplyNoSentence` at 128), `docs/grammar/beginner/fill-ask-jobs.md` (`#short-replies`), the reader's short-reply site under `src/interpret/`.
6. **C7, feelings and NOTIONAL (D2c, D2d).** `docs/grammar/say-reasons.md` (~31k; its `#emotion-feeling-time` rows), `docs/grammar/intermediate/as-of.md` (read only, `thunom`), `docs/grammar/intermediate/notional.md`, `docs/grammar/beginner/how-you-feel.md` or `feelings.md` (whichever owns the pair), `src/grammar/feelings/`, the reader's frame order under `src/interpret/`.
7. **C8, the lone tone mark (D2a).** `src/interpret/tones.ts` (~2k), `src/grammar/speech/tone.ts` (~4k), `docs/grammar/intermediate/tone-marks.md`, `docs/grammar/intermediate/polar-inventory.md` (lines 241, 247, 603), `docs/grammar/say-questions.md:59`.
8. **C9, the number pages (D2i, D2j, D2k).** `src/grammar/numeric-prefixes.ts` (~14k; `numeric.body.manyDigits` near 329), `docs/grammar/advanced/numeric-derivation.md`, `docs/grammar/advanced/special-values.md` (`#zero-exponent`).
9. **C11, the story's checks (D1, D6, D7, D8, D9, D10).** D1 holds once every cluster above has landed with its ledger lines. `npm run engine-diff -- --diff`, `grammar-rows`, `unassigned-rows`, `round-trip`, the build and the stamps.

## Open files

None. `docs/grammar/advanced/hook-compounds.md` is not closed: C1's part of it is done, and C2 may reword its `guoxuvuvul` gloss only if the owner page is the one that is wrong.

## Facts

- The start baseline ran with `--harness` on 293d8f3b2 (0 error keys), so `npm run engine-diff -- --diff` has its record. Phase 1 did not run the diff. W1's named difference: each of the twelve respelled words now reads as the other sense of its pair (`vowurolaol` is *wield* where it was *mount*), and the three doc pages' sentences follow.
- **W1, as landed.** Each of the twelve words swapped the `e` and `o` of its hook, its sense kept: *mount* `owurolael`, *cover* `owurolaem`, *attend* `owurolel`, *adjoin* `owurolem`, *traverse* `owuroluel`, *relay* `owuroluem`, *serve* `owurolol`, *have in use* `owurolom`, *wield* `owurolaol`, *channel* `owurolaom`, *oppose* `owuroluol`, *defy* `owuroluom`. The other eight `owurol` rows did not move. The parser's hook glosses: `el` *at*, `em` *near*, `ol` *for*, `om` *used by*, `ael` *on*, `aem` *over*, `aol` *using*, `aom` *by*, `uel` *through*, `uem` *by way of*, `uol` *against*, `uom` *contrary to*.
- **The story's breakage counts for W1 were high.** The twelve words stood only in `hook-compounds.md` (15 words), the cheat sheet (6), `docs/meta/syntax-test-corpus.md` (3) and the two round-trip ok lists; `english.md`, `terminology.md`, `review-advanced.md` and the `src/` literals hold only the `owurol` words that did not move. So `english.md` has no walk word for C2 to check, and its relation-prefix labels (`…uex…`, `…uemx…`, `…omx…`) are C2's own to settle against the hook glosses above.
- **`retie-docs` now moves a listed hook compound whose hook changes** (`rewriteHookCompound` in `src/retie/rebuild.ts`; `shapeOf` in `src/retie/verify.ts` compares the compound's stem as a root and drops its hook). The map entry is the stem without its last letter, under `compounds` (`owurolao` → `owurolae` covers `-l` and `-m`), and a map may hold a swap (a new spelling that is itself moving) in one pass. No convert-word step writes such a map; phase 1's was hand-written at `tmp/scratch/rpd-walk-map.json` and is stamped applied.
- `retie-docs --write` also rewrote six words in the story file, which describes the old spellings; the owner restored it with `git checkout`, since an owner edits no story.
- **N7 is already rejected in the tree.** `zazozon vayebel xaorn zalazun vehohel.` fails with `standInRole`, and `xaorn` is a reject witness of that row (`src/grammar/dependents/stand-in-vowels.ts:132`); `xorn` and `xarn` fail the same way. `node scripts/find.mjs --word 'role=x,ending=rn,series=..' --count` gives 0. C3 only confirms it and records it; the id stays `standInRole` (settling rule 4).
- **N2's four examples** are a tone mark on a lone polar word: `polar-inventory.md:241` (`!!yael.`), `:247` (`!!yuel.`), `:603` (`!!yuel.`) and `say-questions.md:59` (`?!yaol.`), each `edge:tone (unplaced)`, construction `tone.scope.word`. No other doc example has an unread entry but the nine `unit:writingSpan (quoteParse)`. The probe is `tmp/scratch/rpd-unread.ts` (untracked; `npx --no-install tsx tmp/scratch/rpd-unread.ts docs/grammar`).
- **N3:** `zodozel veruvol. om bazozon.` parses (`hook.om`, `reading.shortReply`); `om bazozon.` fails with `shortReplyNoSentence` and `zodozel veruvol om bazozon.` with `hookPlainLandmark`. `om` before a `bl-` word with no noun before it fails with the genitive message of `social-ties.md#genitive`.
- **N4:** `thawethumam thunom blarl zalazun vudurul.` parses (`overlay.unom.th`).
- **N8:** `zazozon vehohel hewem blaerl.` parses and glosses `bl-that-clause`; with a clause after it (`… hewem blaerl zalazun vayebel.`) it fails with `joinlessRun`, where `blarl` opens the clause. `blaorl`, `blaerm`, `bluerl` and `bluarl` behave as `blaerl`.
- **N9:** `d[ azozon ] ]` fails with a raw grammar error (*Expected "#-", …*) and no rejection id.
- **N10:** the old research (`u4.md` § 46.2) found `zrobadoxobewom vayebel.` parsing as `z-12th-x-draft` under `numeric.body.manyDigits`, status `unruled`, and the label body `zrebadoxurahal` *room-12* taught on the page; whether the row's slot leaves label bodies out is unprobed.
- **N13:** `zazozon vayebel vehohel voern.` parses as `v-equal-rank`; `zazozon vurn vehohel.` and `vurn vehohel.` fail with `joinlessRun`; `vaon` is the list verb *starts with* (`list-verbs.md`).
- The research files are in the git history: `git show 6896566ab^:docs/proposals/run-state/newcomer-rewrite-leftovers/r14.md` (N3 at its *Item 2*, N4 and N5 at its *Item 1*, routes and options), `r17.md`, `u3.md`, `u4.md`.
- The rulings ledger's rules are `RULING_RULES` and its marks `RULING_MARKS` in `src/grammar/rulings.ts`; a line's `plan` cell is `rulings-pages-and-data.md`, and a decision no row holds takes a `page.md#id` target.

## Decisions settled

- **W1** (review later, `page-wins` by settling rule 10, medium; ledger line `hook-compounds.md#hook-compounds`): the senses are kept and the twelve words respelled, the story's recommendation (a). The six pairs that swap spellings moved in one retie pass and not through an unused spelling, since the retie's map allows a new spelling that is itself moving and its check passed with no blocking line.
- **The retie tool is extended, and no word is rewritten by hand** (autonomous, code shape): `retie-docs` moved only a hook compound's left root, so the respelling had no tool; it now moves the whole stem when the map names it.
- **N6** (autonomous, pages and tools in line): *no difference*, as under **Done items that hold**.

Still open, each the phase owner's under the audited epic, with no blocking test met as written:

- **N2** (review later, `rule-covers` by settling rule 6 or `no-reading`): whether a page teaches a tone mark's reading on a lone polar word.
- **N3** (review later, `page-wins`, `rule-covers` or `no-reading`): what `fill-ask-jobs.md#short-replies` says of a hook-led reply.
- **N5** (review later, `meaning`, *flagged*): what a feeling word and NOTIONAL mean in one clause, in each order.
- **N8** (review later, `no-reading`): the `bl` `-rl` / `-rm` words of a series outside a, e, o, u are reserved `open`.
- **N10** (autonomous or review later, by the probe): whether the `manyDigits` slot leaves label bodies out.
- **N13** (review later): `voern` `no-reading`; `vurn` with an implied subject `page-wins` or `rule-covers`.
- **W2** (review later, `meaning`, *flagged*): `thue` / `thuo` on `label-seams.md`; the other labels follow their owner pages (autonomous, stated by an owner).
