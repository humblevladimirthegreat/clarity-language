---
{
  "epic": "idea-rulings.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 4,
  "defer_until": null,
  "areas": [
    "language",
    "engine",
    "learner",
    "workflow"
  ]
}
---
Settle the leftovers that sit on single pages, the lexicon and the drills: the newcomer rewrite's side findings, the twelve *walk* hook compounds and `english.md`'s labels, and the order checkpoints recycle by. From the ideas `newcomer-rewrite-leftovers.md` (less its `oem` question), `walk-hook-compounds-and-english-labels.md` and `checkpoint-path-order.md`.

**Why `xhigh`:** the owner settles rulings that land on grammar rows with their parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, which an audited epic leaves to it.

## The newcomer rewrite's side findings

The side findings the newcomer rewrite logged without planning (its open `oem` reading is `rulings-user-decisions`). From the idea `newcomer-rewrite-leftovers.md` (2026-12-03). The plan `newcomer-rewrite-leftovers.md` (P1 to P6, 2026-12-03) carried out what `grammar-newcomer-rewrite.md` logged in its P22 to P35, with the user's decisions of 2026-12-03 (Q1 to Q19, all as recommended); each reading now lives on its grammar page, `design-decisions.md` and `unassigned-reserved.md`, and the git log holds the plan. The research files that found the side findings (`r14.md`, `r17.md`, `u3.md`, `u4.md`) are in the git history under `docs/proposals/run-state/newcomer-rewrite-leftovers/`.

**Design authority:** the forms each item below names, on its owner page: `fill-ask-jobs.md` (short replies), `say-reasons.md`, `as-of.md`, `notional.md`, `joins.md`, `special-values.md`, `numeric-derivation.md`, `verb-and-stance-joins.md`; code `src/parse/`, `src/realize/`, `src/parse/morph-gloss-labels.ts` (`fenceJoinLabel`), `src/parse/gloss-inverse.ts`, `src/parse/sentence-build.ts` (`verbalDependentIn`), `src/grammar/numeric-prefixes.ts`.

**Carried from the idea, for the user to look over** (already shipped by the plan, no work here): the sentence P3 added to `joins.md#right-close` (*The same goes for nouns: …*); `terminology.md`'s *Cross-role recast* retitled *Resuming in a different role* (P4); in P6, `root-tails.md`'s Practice item 3 is *Azozon finds the shop hastily.* (`zazozon vumewel dawahal hadurom.`), keeping *shop* as an object so its word-bank row stays used (autonomous, writing), and `stance-bars.md`'s held-bar example `zanal theyomalazun thalom zuol garolem.` stands inline until the realizer remakes it (logged in `TODO.md`).

#### Items

2. **Four doc examples leave a tone mark unread** (the reader's `edge:tone`, *unplaced*; `r17.md`, the reader cross-check). Not looked into. Ruling by what the owner finds: settling rule 6 where a page teaches the mark's reading, `no-reading` where none does.
3. **`om` + `/b/` as a short reply** (`r14.md` item 2). `zodozel veruvol. om bazozon.` parses, and the reader adds the reply to the sentence before as a place detail, though the one-sentence form is refused and the gloss is *used by*. `fill-ask-jobs.md#short-replies` was not read for it. Ruling: `page-wins` if the short-replies rule rules it out, `rule-covers` with its reading if a taught rule gives it one, else `no-reading`.
4. **A feeling that is itself hypothetical** (*I'd be sad if Alazun left*) has an owner form, `thunom` (`as-of.md`), that `say-reasons.md` does not show (`r14.md`, *Needs the user*, 3). `thawethumam thunom blarl zalazun vudurul.` parses. Ruling: `rule-covers`: `say-reasons.md` shows the owner form, adding no form (the recipe track's rule).
5. **A feeling word and NOTIONAL in one clause.** No page says what the pair means, in either order, and the reader goes by text order (`r14.md`, routes 1 to 3). Ruling: `meaning` (settling rule 2), *flagged*: the owner page says what the pair means, and the reader follows it.
6. **A phrase hosted by a hook far from the phrase it goes with** (`r17.md`, *Limits*). The 243 such repeats in the docs all read cleanly. Ruling: settling rule 6 if a page states a limit the engine leaves out; if no page does and the reader reads them all, the owner records *no difference* in the handoff and changes nothing.
7. **Two-vowel `-rn` on `/x/` still leaks** (PS1, P3): `zazozon vayebel xaorn zalazun vehohel.` parses as a clause join, `x-in-order` (on `/ɡ/`, `/h/`, `/th/` and `doern` the one-per-role check now rejects it). Ruling: `page-wins` (settling rules 1 and 4): the one-per-role check rejects it on `/x/` too, under that check's id. Breakage: `node scripts/find.mjs --word 'role=x,ending=rn,series=..' --count`: 0.
8. **`fenceJoinLabel` mis-glosses** (PS1): `src/parse/morph-gloss-labels.ts` glosses every `-rl` / `-rm` of a series outside a, e, o, u (`blaerl`, `blaorl`, …) as `bl-that-clause`, though none opens a clause, so a mis-shaped gloss can round-trip through one. The idea marked rejecting them as the user's (restricting the language); under this audited epic it is not on the blocking list. Ruling: `no-reading` (settling rule 3): the forms are reserved `open` with reject witnesses, and the gloss names no clause.
9. **A stray closer with no close-all before it** (`d[ azozon ] ]`) keeps a raw grammar error. Ruling: settling rule 4: the rejection takes the id and message of the fence row that owns it.
10. **The `manyDigits` slot** (NM1, P3): `u4.md` § 46.2 asks whether the row's slot (`digits: { min: 2 }`, `src/grammar/numeric-prefixes.ts`) leaves label bodies out; unchecked. The owner probes it and rules by settling rule 1 or 6 as the probe shows.
11. **`special-values.md#zero-exponent`** tables use *OoM −1* before the gloss that explains it. A wording fix on the page: the gloss comes first.
12. **The F46 (2) sentence on `numeric-derivation.md`** carries no link: the recommended one to `#label-code-sense` points forward on the same page. The owner checks it with `npm run -s lint:forward-links` and adds it only if the lint allows it.
13. **RN1's side findings (P1).** `src/parse/gloss-inverse.ts` still indexes `vaon` under `v-confirm` through its `{ dependentVerb: true }` context (nothing writes it, since the realizer filters on `rn$`): the entry goes. The `stacked` branch of `verbalDependentIn` in `sentence-build.ts` looks unreachable: the owner proves it unreachable and removes it, or gives it a test. `voern` parses as `v-equal-rank` (`oe` is not a named series): `no-reading`, reserved `open`. `zazozon vurn vehohel.` is rejected despite `IMPLIED_SUBJECT_SERIES` (older than the plan): the owner rules by the page that teaches implied subjects (`page-wins` or `rule-covers`).

Not this story's work, by the idea: HB1's held bar (P6) has no construction id, since a holder word folded into a PLAN or WANT bar reuses `slot:bar` and `xFamily:holder`, so `find.mjs` cannot search for it by id; the idea's advice is to add a `reading.*` id, as CV2 did for covarying, only when a search needs it. Its note that `src/interpret/read.test.ts` was past the 1500-line ceiling no longer holds (1386 lines on 2026-12-15).

## The *walk* hook compounds and english.md's labels

Respell the twelve fused *walk* + hook verbs so their hooks follow the hook rule, and make `english.md`'s lookup labels agree with their own example words. From the idea `walk-hook-compounds-and-english-labels.md` (2026-12-06), written by the `follow-ups-refill-2026-12-06` refill from two `follow-ups.md` items (`grammar-newcomer-rewrite.md` P26, A27 and E1).

**Design authority:** the spellings of the twelve `owurol` + hook rows of `data/lexicon-compounds.csv`, their senses kept; the labels of `english.md`'s rows named below. Pages: `extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m` (the hook rule), `hook-compounds.md`, `english.md`, `cheat-sheets/joins-hooks.md`, `label-seams.md`, `list-structure.md`.

#### Problem

The twelve fused *walk* + hook verbs in `data/lexicon-compounds.csv` disagree with the hook rule the beginner pages teach, so `hook-compounds.md` disagrees with itself, and `english.md`'s lookup tables carry labels that disagree with their own example words. A learner who applies the rule to `owurolaol` gets *walk using*, and the lexicon says *mount*.

#### Items

1. **The twelve verbs** (2026-12-03, `grammar-newcomer-rewrite.md` P26, A27). `data/lexicon-compounds.csv`'s twelve `owurol` + hook rows (`owurolaol` *mount* to `owuroluem` *defy*) have the hook's `e` and `o` swapped against `extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m` (`ael` is *on*, `aol` *using*; `uel` *through*, `uol` *against*), since commit 728c3230, so `owurolaol` is *mount* where the hook rule gives *walk using*. Respelling them also respells `hook-compounds.md`'s fused-verb table Citation column (12 cells) and its blocks `zazozon dabowum vowuroluol.` and `zalazun dedudal vowurolel.`, 6 lines of `cheat-sheets/joins-hooks.md`, and 8 lines of `english.md`. `hook-compounds.md`'s prefix tables already follow the rule, and its line *The table shows each hook fused onto walk* above the Citation column reads wrong until then. Ruling: the idea's recommendation (a, medium), settling rule 10 (a form built from a row follows the row): keep the senses and respell each word so its hook follows the rule (*mount* becomes the word with *on*, `ael`), since the senses were chosen for what the hook means, so the spellings carry the error, and a learner who knows the hook rule then predicts each verb. Where two rows swap spellings, the respelling goes through an unused spelling first. The option not taken: keep the spellings and swap the senses. Breakage: by `grep -rcE 'owurol(a|u)(e|o)[lmn]|owurol(a|u)[lmn]' docs/grammar`, the twelve words stand on 31 lines of 4 pages (`hook-compounds.md` 22, `cheat-sheets/joins-hooks.md` 7, `terminology.md` 1, `review-advanced.md` 1), all rewritten by `retie-docs`, never by hand.
2. **`english.md`'s labels** (2026-12-03, `grammar-newcomer-rewrite.md` E1). Its tables carry labels that disagree with their own words: the *as* table's "not in that role" row labels reach `ue` on `hwuozeduyol` (the parser and the participles table say `uo`); the participles row "as myself / off duty" labels `thue` on `vezuyothuol` (parser: `thuo`; `label-seams.md` has both); the relation-prefix rows' labels (`…uex…`, `…uemx…`, `…omx…`) disagree with `guoxuvuvul`, `guomxonam`, `gemxobevam` and the rest (likely item 1's swap); `guoxuvuvul` is *anti-war* there and *anti-fighting* on `hook-compounds.md`; and the matched-lists row puts `wubam` before the second join where `list-structure.md` allows either. Ruling: each label is settled on the page that owns its form, and `english.md` follows (settling rule 8: where two pages state two rules for one slot, the row takes one and the other page is reworded). For `thue` / `thuo` on `vezuyothuol` the owner first settles on `label-seams.md` whether one is wrong or both are in use with different readings (`meaning`, settling rule 2); for `guoxuvuvul` the owner page's gloss wins. The idea had no basis to choose here, so each is *flagged*.

## The order a checkpoint recycles by

Make the reading order the one order a checkpoint recycles by, with each page's `checkpoint.path` written from it. From the idea `checkpoint-path-order.md` (2026-12-14), found by `grammar-wording` (2026-12-12) and widened by a refill checker on 2026-12-14.

**Design authority:** *none* for forms and readings. The rule a checkpoint recycles by (`drill-generation.md#recycle`, `learning-levels.md#cross-doc-path`), and the `checkpoint.path` values on each stage page. Related: `docs/grammar/.vitepress/lib/reading-order.json`, `src/lint/allowlist.ts`, and the readers of `checkpoint.path`: `src/core-vocabulary.ts`, `src/page-contracts.ts`, `scripts/allowlist.ts`.

#### Problem

The recycle rule (`drill-generation.md#recycle`) says a checkpoint recycles what pages with a **smaller path number** introduce. The path numbers no longer follow the reading order, which the learning-order lint and the sidebar go by. The reported case: `beginner/relations.md` is `path: 13` and `beginner/very-and-slightly.md` is `path: 15`, though the reading order puts very-and-slightly first. It is not the only one. In Beginner reading order the numbers run: `knowing` 16 before `joins` 10, `spans` 14 and `causation` 15 before `hooks` 12, and `numbers`, `very-and-slightly` and `comparatives` (15) before `relations` (13). About half the Beginner pages share `path: 16`, so they never recycle one another. A drill writer who follows the rule can use a form the page has not taught, or leave out one it has.

#### Ruling

The idea's recommendation (a, medium): the reading order rules, since it is already what the lint, the sidebar and the learner go by, and a second order kept by hand drifts again. Of (a)'s two shapes, `path` is written from the reading order, not removed: removing the field would change what `src/core-vocabulary.ts`, `src/page-contracts.ts` and `scripts/allowlist.ts` read, a format change the audited-runs blocking list keeps for the user. The options not taken: (b) renumber every page's `path` by hand and lint the drift; (c) keep coarse numbers as levels, renumbered so no page has a smaller number than a page before it.

## Definition of Done

- Each item's ruling lands on its grammar row, with the page and the engine changed to match (`idea-rulings.md#how-a-ruling-lands`), and each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- Each item of the newcomer section is settled as its ruling says, on its row with the page and the engine changed to match, or recorded in the handoff as *no difference* where its item 6 or 10 finds none.
- The twelve `owurol` + hook rows of `data/lexicon-compounds.csv` are spelled with the hook the rule gives for their sense, respelled through the lexicon procedure (`npm run -s procedure -- lexicon`, with `retie.md`), never by hand, and `hook-compounds.md`'s Citation column, blocks and the line above them agree.
- `cheat-sheets/joins-hooks.md`'s generated rows are regenerated with `npm run cheat-sheet-blocks -- --write`.
- Each `english.md` label of the *walk* section's item 2 agrees with the parser and with the page that owns its form, and `label-seams.md` states the `thue` / `thuo` reading it settles.
- `drill-generation.md#recycle` says a checkpoint recycles every page before it in the reading order (`reading-order.json`), less same-slot siblings, and `learning-levels.md#cross-doc-path` says the same.
- Each stage page's `checkpoint.path` is written from its reading-order position by a tool's `--write`, and a check the build runs fails when a value drifts from it.
- The readers of `checkpoint.path` read the new values with no change to their format, and any output they generate is regenerated.
- `npm run lint:ageben` runs after the change, and each drill that uses a form a reading-order recycle rules out is fixed.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
