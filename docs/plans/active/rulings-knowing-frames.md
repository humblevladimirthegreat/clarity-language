# Handoff: rulings-knowing-frames

**Status:** IN PROGRESS, 2026-12-16, phase 1 done: the preflight and two decisions settled from research; no cluster started and no file edited but this one. Phase 2 starts at C1.

Story: `rulings-knowing-frames.md`, of the audited epic `idea-rulings.md` (`idea-rulings.md#how-a-ruling-lands`, `idea-rulings.md#checks`). The start baseline ran with `--harness` on `8b69c104d`: `tmp/state/engine-diff.json` and `tmp/state/sweep-accounting.json` are the story's start records.

## Work map

Each Definition of Done bullet, in the story's order.

| Id | Item | Cluster | State |
|----|------|---------|-------|
| D1 | each ruling on its row, page and engine; each ruling that is not autonomous a line of `src/grammar/agent-rulings.tsv` | every cluster | open |
| D2 | LIVE with MEMORY: reject witnesses of an evidential count row (item 1) | C1 | open |
| D3 | one rule for a frame key's anchor, on the family rows (item 2) | C1 | open |
| D4 | `knowing.md#may`, D-77 and `parser.DIRECTIVE_ACTS` name the same acts (item 3) | C1 | open |
| D5 | an offset on RESIDUE or FORMER rejected (item 8) | C1 | open |
| D6 | an offset on MAY or NOTIONAL rejected (item 9) | C1 | open |
| D7 | LIVE takes a zero offset: accept witness and page (item 10) | none | holds |
| D8 | a forecast on MAY or NOTIONAL rejected (item 4) | C1 | open |
| D9 | the `blarl` error names three channels and cites `evidentiality.md#evidence-clause` (item 5) | C1 | open |
| D10 | `zalazun theyumazozon vudurul.` the reject witness of an `open` reservation row (item 6) | none | holds |
| D11 | NOTIONAL no seam host; the ten seam pair rows gone (items 6, 7) | C2 | open |
| D12 | `notional.md#follow-up-endings-notional` and the `holder×notional` row state the reading (item 25) | C3 | open |
| D13 | the solver reads `zalazun theyomazozon theyum vudurul.` (item 25) | C3 | open |
| D14 | the solver reads RESIDUE (item 11) | C3 | open |
| D15 | `zazozon helam hual vozuyel.` rejected (item 12) | C2 | open |
| D16 | the solver reads FORMER, on the clause and on a bar (item 13) | C3 | open |
| D17 | the MIRATIVE solver row (items 20 to 23) | C4 | open |
| D18 | the attitude and sake pair read (item 24) | C4 | open |
| D19 | `uom` on a command and in a question read (item 14) | C5 | open |
| D20 | `uom` beside a channel, an intention word, an attitude, a sake word, MIRATIVE read (items 15 to 19) | C5 | open |
| D21 | fixtures ask a question of each sentence of items 14 to 19 | C5 | open |
| D22 | `contrary-to.md#contrary-to-stance` says the stance applies beside the four frames | C5 | open |
| D23 | `zazozon havem vazuvol hal.` an accept witness of an `allowed` row; the page words `hal` alone as the plain form (item 26) | C2 | open |
| D24 | the phase-frame solver row (item 27) | C6 | open |
| D25 | the `say` profile filled from its row (item 28) | none | holds |
| D26 | `zazozon vowurol hwuvamx.` the reject witness of a reservation row (item 29) | none | holds |
| D27 | row 61 encodes the `/ɡ/` ability vowel, with a `same` pair and a ledger line | C7 | open |
| D28 | row 61's fixture holds the two `/ɡ/` sentences; `reading -- solve` answers *can Azozon sing?* from either form | C7 | open |
| D29 | `npm run sweep -- --diff` shows no move but this story's rows | C8 | open |
| D30 | `npm run engine-diff -- --diff` shows only the named differences | C8 | open |
| D31 | `grammar-rows -- --check`, `unassigned-rows -- --check`, `grammar-rows -- --rulings` | C8 | open |
| D32 | `npm run round-trip -- --check` passes | C8 | open |
| D33 | `npm run build` clean, each broken stamp confirmed | C8 | open |
| D34 | `npm run verify -- --changed` passes | C8 | open |

## Done items that hold

- D7: the tree at the story's start. `channelOffsetSign.live` (`src/grammar/knowing/core.ts`) has `zazozon thugem blugorum gramol vowurol.` as an `accept` witness, and cites `dated-channel.md#counting-from-now`: *The time of LIVE `thugem` is now, so an offset of either sign goes against it, and only zero fits.* No ruling is left to log.
- D10: the tree at the story's start. `reserved.holderHostNotional` (`src/grammar/knowing/holder.ts`), status `open`, reject witness `zalazun theyumazozon vudurul.`, rendered in `docs/meta/unassigned-reserved.md` (`npm run unassigned-rows -- --check` in the baseline).
- D25: the tree at the story's start. `src/parse/scope-profiles.ts` has `{ fromRows: "say" }`, and the `say` family row's `orderCite` (`permission-consent.md#say-words`) fills the profile's `orderAnchor` (`src/parse/scope-rows.ts`).
- D26: the tree at the story's start. `reserved.sayPlural` (`src/grammar/knowing/say.ts`), status `open`, reject witnesses `zazozon vowurol hwuvamx.` and `zazozon vowurol hwudamx.`, rendered in `docs/meta/unassigned-reserved.md`. No `design-decisions.md` entry closes it, so it stays `open`.

## Closed files

None yet.

## Clusters left

In order. Sizes are `npm run -s outline -- --cluster` figures.

1. **C1, channels and offsets** (items 1 to 5 and 8 to 10; D2, D3, D4, D5, D6, D8, D9; about 71k). In the story's order: items 1 to 3, then 8 and 9, then 4, then 5.
   - `src/grammar/knowing/channels.ts` (the evidential family row at 13, `directiveChannel` at 220, the two forecast `pending` verdicts at 286)
   - `src/grammar/knowing/may.ts` (`directiveMay` at 48)
   - `src/grammar/knowing/core.ts` (`channelOffsetSign` rows at 94 to 190, the three offset `pending` verdicts at 303)
   - `src/grammar/dependents/stand-ins.ts` (the `blarl` message)
   - `src/parse/enforce-structure.ts` (`DIRECTIVE_ACTS` at 752, `enforceChannelSign`), `src/parse/scope-rows.ts` (frame key anchors), `src/grammar/sets.generated.ts` (generated, `npm run grammar-sets`)
   - `docs/grammar/beginner/knowing.md`, `docs/grammar/intermediate/dated-channel.md`, `docs/grammar/intermediate/evidentiality.md`
   - `docs/meta/design-decisions.md` (D-77 at line 74, D-10 at line 26), `docs/meta/unassigned-reserved.md` (generated)
   - `src/grammar/agent-rulings.tsv`
2. **C2, the seam and two form rules** (items 6, 7, 12, 26; D11, D15, D23; about 53k).
   - `src/grammar/knowing/holder.ts` (the NOTIONAL seam pair row at 414 to 424)
   - `src/grammar/residue/core.ts` (`seamHost` at 179 and its comment at 169; the `former` row at 140)
   - `src/grammar/residue/phase.ts` (the two `pending` verdicts at 267)
   - `src/parse/scope-profiles.test.ts`, the parser site that reads `helam` before `hual`
   - `docs/grammar/intermediate/holder.md`, `docs/grammar/intermediate/residue-and-former.md` (Fix-it lines 153 and 172), `docs/grammar/beginner/already-still-yet.md`
   - `docs/meta/unassigned-reserved.md`, `docs/meta/design-decisions.md`, `src/grammar/agent-rulings.tsv`
3. **C3, solver: a holder beside NOTIONAL, RESIDUE, FORMER** (items 25, 11, 13; D12, D13, D14, D16).
   - `src/interpret/translate.ts` (`Translator.reading` near 600, `mayCombinationClash` near 1591 and its call near 615, `frameCombinationWhy` at 1548), `src/interpret/translate-say.ts` (`wrapOf`, near 129 to 144), a new `src/interpret/translate-<name>.ts` with its test
   - `src/grammar/knowing/holder.ts` (the `holder×notional` and `holder` over `residue` pair rows near 363 to 390), `src/grammar/residue/core.ts` (the RESIDUE and FORMER family rows, header comment at line 2)
   - `src/interpret/fixtures/` (a `solve-*.txt` and its golden `.lp`)
   - `docs/grammar/intermediate/notional.md`, `docs/grammar/intermediate/residue-and-former.md`
   - `src/grammar/agent-rulings.tsv`
4. **C4, solver: MIRATIVE, and an attitude beside a sake word** (items 20 to 24; D17, D18).
   - `src/interpret/translate.ts`, `src/interpret/translate-holder.ts`, `src/interpret/translate-sake.ts`
   - `src/grammar/residue/contrary.ts` (the `noRow` pair rows at 232 to 265, `overlay.mirative.th` at 113)
   - `src/interpret/fixtures/`, `docs/grammar/intermediate/mirative.md`, `src/grammar/agent-rulings.tsv`
5. **C5, solver: `uom` beside each other frame** (items 14 to 19; D19, D20, D21, D22). After C4, since item 19 pairs with the MIRATIVE row.
   - `src/interpret/translate.ts`, `src/interpret/translate-pairs.ts`
   - `src/grammar/residue/contrary.ts` (the `noRow` pair rows at 191 to 228), `src/grammar/intention/core.ts` (the pair row at 206, read only unless item 14 moves it)
   - `src/interpret/fixtures/`, `docs/grammar/intermediate/contrary-to.md`, `src/grammar/agent-rulings.tsv`
6. **C6, solver: the phase frame** (item 27; D24).
   - `src/interpret/translate.ts`, `src/grammar/residue/phase.ts` (the family row at 30 to 50), `src/interpret/fixtures/`, `docs/grammar/beginner/already-still-yet.md` (read; its form edit is C2's), `src/grammar/agent-rulings.tsv`
7. **C7, solver: the `/ɡ/` ability quality** (D27, D28; about 23k).
   - `src/interpret/translate-ability.ts`, `src/interpret/translate-ability.test.ts`, `src/interpret/standing.ts` (`ability.verb`), `src/interpret/translate.ts` (the two `noRow` guards at 476 and 477)
   - `src/grammar/intention/ability.ts` (row 61's `solve` at `overlay.odam.h`, line 120), its fixture, `src/grammar/agent-rulings.tsv`
8. **C8, closing checks** (D1, D29, D30, D31, D32, D33, D34): `npm run sweep -- --diff`, `npm run engine-diff -- --diff`, `npm run round-trip -- --check`, the build with each broken stamp confirmed, a style tail over the grammar pages the story reworded, and the full verify. `docs/meta/solver.md` when a row adds to its translation-table notes.

## Open files

None yet. Four row files are edited by two clusters each, at separate rows: `src/grammar/knowing/holder.ts` (C2, C3), `src/grammar/residue/core.ts` (C2, C3), `src/grammar/residue/phase.ts` (C2, C6) and `src/grammar/residue/contrary.ts` (C4, C5). The first cluster to edit one lists it here with the later cluster's rows.

## Facts

- **Parser state at the start** (one `parse.mjs --check-lexicon` batch): items 1, 8, 9, 4, 12 and 26's sentences all parse; item 3's `yur thomam vowurol.` is rejected (`directiveMay`); item 5's error reads as the story quotes it; items 6 and 29's sentences are rejected.
- **`parser.DIRECTIVE_ACTS`** is `new Set(["yol", "yom", "yor", "yul", "yum", "yur"])` at `src/parse/enforce-structure.ts:752`; D-77 lists five acts, without `yur`.
- **A count** is a row field (`count?: Count`, `src/grammar/types.ts:677`); no row has `shape: "count"`. `handDepthChannel` (`src/grammar/knowing/channels.ts:135`) is a `partner` row with `need: "forbidden"`, `adjacent: false`, `scope: "mainClause"`, the nearest existing form of *this word forbids that one in the clause*.
- **Pair rows.** `PAIR_ROWS` (`src/parse/scope.ts`) is computed from the profiles; a pair exception with `rules: "noRow"` in a grammar file is what the solver's `pair(a, b).rule === "noRow"` reads (`src/interpret/translate.ts:1584` to 1600). The ten NOTIONAL seam pairs are one exception in `holder.ts` (414 to 424), *inert at run time* by its own comment.
- **The translation table** has 65 rows (`npm run -s solve-rows`); the next free number is 66. Rows this story's solver work sits beside: 30 and 53 (a channel), 45 (NOTIONAL, `fn wrapOf`), 54 and 55 (an attitude, `slot:th`), 56 and 57 (intention, `fn wrapOf`), 58 (a motive word, `fn motiveRow`), 61 (ability, `fn abilityOf`), 63 (`uom`, `fn zoneOf`).
- **Fixtures** are `src/interpret/fixtures/solve-<name>.txt` with a golden `.lp` each.
- **`yur` on the pages** (the researcher's report, `tmp/scratch/rkf-research-yur.md` in this worktree, untracked; its lines not read by the owner): `firm-soft.md:135` and 145 to 157 teach it against `yul` (*`yul vowurol.` forbids outright; `yur vowurol.` forbids for now*), `firm-soft.md:170` glosses it *hold off: don't, for now*, `cheat-sheets/talking.md:39` puts `yul`, `yum`, `yur` in one prohibition row, and `more-turn-words.md:321` calls `yul yur` *a firm prohibition*. `knowing.md:111` (*A command, request, or prohibition …*) names no act word, so it covers `yur` as it stands; D-77's list at `design-decisions.md:74` is the one text that lacks it. The parser already treats `yur` as `yul` and `yum`: it rejects `themem` and `thugem` on it and accepts `thebam`.
- **A holder beside NOTIONAL** (the researcher's report, `tmp/scratch/rkf-research-notional.md`, untracked; its line numbers are leads to check, not read by the owner). Pages: the holder covers its whole clause wherever it sits (`clause.md:366`, 384), NOTIONAL's `owner` trait is `view`, and under it a word is the other person's when a whose-view word names someone (`clause.md:398`); *The rest of the clause gives the holder's view, whether a word comes before the seam word or after it* (`holder.md:283`). `notional.md#follow-up-endings-notional` has no sentence on a holder, and the report proposes one. The scope stage already orders the holder, and a channel, over NOTIONAL in both word orders. What leaves the sentence now is `mayCombinationClash` (`translate.ts`, near 1591, called near 615), not `frameCombinationWhy`; and `wrapOf` (`translate-say.ts`, near 129 to 144) returns the notional view before its holder branch, so lifting the first check alone would drop the holder and its `via`. The pair rows at `holder.ts` 367 to 375 and 384 to 390 change with the row. Both word orders are left `noRow frameCombination`; the holder alone and NOTIONAL alone each answer *unknown* to `yel zalazun vudurul.`. Not covered by the report: what carries to the next sentence when both frames carry, and a seam MAY with NOTIONAL.

## Decisions settled

Two, each from one `researcher` at preflight, as the audited-epic rules for low confidence say. Neither is carried out yet: the cluster named writes the change and the ledger line.

- **`yur` is a directive act (item 3; C1 carries it out).** Ruling `meaning`, now high confidence: the page that teaches `yur` calls it a prohibition for now, the `-r` grade of `yul` as `yor` is of `yol`, so D-77's reason (*an order is not a claim*) covers it. D-77's list gains `yur`, which extends the entry within its own reason; `knowing.md#may` names no act word and needs no change beyond a stamp confirm if the row's cite moves; `parser.DIRECTIVE_ACTS` and the three rejections stay. The option not taken, MAY on `yur` with a reading, would hedge a *don't yet*, the softened order D-77 rules out. The story expected low confidence and a *flagged* line; at high confidence the ledger line carries no flag, and its note says the research raised it.
- **A holder's view covers the imagined scene (item 25; C3 carries it out).** Ruling `meaning`, *flagged* as the story directs, since no page sentence names the pair and the reading rests on the general rules (the holder covers its clause wherever it sits; a `view`-owned word is the holder's). `zalazun theyomazozon theyum vudurul.` is *by clues, Azozon imagines Alazun leaving*: the solver term is `holds(view(H, view(notional(Id), T)))` with row 57's `via(Id, Channel)`, the nesting the holder rows already use for MAY, a say word and *although*, so it adds no predicate. Word order does not change it. `notional.md#follow-up-endings-notional` gains the sentence, and the `holder×notional` pair row states it. The options not taken: the scene over the holder (a text-order word covering a covering one), and no nesting (which would claim Azozon believes it). Tripwire: another fixture's golden `.lp` or a job's answer moves, or NOTIONAL's carry and the holder's carry disagree on a later sentence; then the row is reverted and the pair stays `noRow` with the decision open.

The decisions the story still leaves open, each with its class under the audited-epic rules; none is the user's:

1. **LIVE and MEMORY on one claim (item 1).** Ruling `page-wins`: the row's form (a `count`, or a `partner` row as `handDepthChannel` is) is *code shape*, autonomous; the ruling is a ledger line.
2. **A frame key's anchor (item 2).** Ruling `precedent`, *load-bearing*: the family row's form anchor or the construction row's cite. The story gives no recommendation; the owner of C1 reads the family rows' forms and settles it there.
3. **`yur` as a directive act (item 3).** Settled above.
4. **Offsets and forecasts (items 8, 9, 4), the `blarl` message (item 5), `helam` before `hual` (item 12).** Ruling `page-wins`, as the story recommends.
5. **The ten seam pairs (item 7).** Settled by item 6. Tripwire: a check that fails without the pair exception makes this a weaker check, which parks the story.
6. **A holder beside NOTIONAL (item 25).** Settled above.
7. **`havem` with `hal` (item 26).** Ruling `loosen-page`, *flagged*, as the story recommends.
8. **The solver rows (items 11, 13 to 24, 27).** Each row that adds a predicate or an inference is a ledger line, its target the row's table number; a row that repeats an existing row's pattern is autonomous. Tripwire: another fixture's golden `.lp` or a job's answer moves.
9. **The `/ɡ/` ability quality.** Settling rule 7, the story's recommendation (a), medium; a ledger line.

## Decisions for the user

None.
