# Handoff: rulings-knowing-frames

**Status:** IN PROGRESS, 2026-12-16, phase 3 done: C1 (channels and offsets) and C2 (the seam, `havem` with `hal`) are committed, and item 12 is not carried out, by a decision the owner accepted. Phase 4 starts at C3.

Story: `rulings-knowing-frames.md`, of the audited epic `idea-rulings.md` (`idea-rulings.md#how-a-ruling-lands`, `idea-rulings.md#checks`). Each phase's start baseline runs with `--harness`; the engine-diff record is of the branch's fork from `main` (`66d8e3cb` in phase 3): `tmp/state/engine-diff.json` and `tmp/state/sweep-accounting.json` are the story's start records.

## Work map

Each Definition of Done bullet, in the story's order.

| Id | Item | Cluster | State |
|----|------|---------|-------|
| D1 | each ruling on its row, page and engine; each ruling that is not autonomous a line of `src/grammar/agent-rulings.tsv` | every cluster | open |
| D2 | LIVE with MEMORY: reject witnesses of an evidential count row (item 1) | C1 | holds |
| D3 | one rule for a frame key's anchor, on the family rows (item 2) | C1 | holds |
| D4 | `knowing.md#may`, D-77 and `parser.DIRECTIVE_ACTS` name the same acts (item 3) | C1 | holds |
| D5 | an offset on RESIDUE or FORMER rejected (item 8) | C1 | holds |
| D6 | an offset on MAY or NOTIONAL rejected (item 9) | C1 | holds |
| D7 | LIVE takes a zero offset: accept witness and page (item 10) | none | holds |
| D8 | a forecast on MAY or NOTIONAL rejected (item 4) | C1 | holds |
| D9 | the `blarl` error names three channels and cites `evidentiality.md#evidence-clause` (item 5) | C1 | holds |
| D10 | `zalazun theyumazozon vudurul.` the reject witness of an `open` reservation row (item 6) | none | holds |
| D11 | NOTIONAL no seam host; the ten seam pair rows gone (items 6, 7) | C2 | holds |
| D12 | `notional.md#follow-up-endings-notional` and the `holder×notional` row state the reading (item 25) | C3 | open |
| D13 | the solver reads `zalazun theyomazozon theyum vudurul.` (item 25) | C3 | open |
| D14 | the solver reads RESIDUE (item 11) | C3 | open |
| D15 | `zazozon helam hual vozuyel.` rejected (item 12) | none | not carried out: decision `rulings-knowing-frames-1` (the form stays accepted) |
| D16 | the solver reads FORMER, on the clause and on a bar (item 13) | C3 | open |
| D17 | the MIRATIVE solver row (items 20 to 23) | C4 | open |
| D18 | the attitude and sake pair read (item 24) | C4 | open |
| D19 | `uom` on a command and in a question read (item 14) | C5 | open |
| D20 | `uom` beside a channel, an intention word, an attitude, a sake word, MIRATIVE read (items 15 to 19) | C5 | open |
| D21 | fixtures ask a question of each sentence of items 14 to 19 | C5 | open |
| D22 | `contrary-to.md#contrary-to-stance` says the stance applies beside the four frames | C5 | open |
| D23 | `zazozon havem vazuvol hal.` an accept witness of an `allowed` row; the page words `hal` alone as the plain form (item 26) | C2 | holds |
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

- D2: phase 2. `liveWithMemory` (`src/grammar/knowing/core.ts`), a partner row over the `clause` scope that cites `knowing.md#live-vs-memory`, has both sentences as reject witnesses, and the parser raises it (`npm test -- src/parse/enforce-rows.test.ts src/grammar/check.test.ts`). It is a partner row, not a count: a count over a clause has no parser site, and a count of one first-hand channel would also reject MEMORY twice, which the page does not rule out.
- D3: phase 2. The rule is on `FamilyRow.forms` (`src/grammar/types.ts`), in `docs/meta/grammar-tables.md#rows` and in a comment on the `stance` family row: a frame key's anchor is its family row's form anchor, the section where a learner first meets the frame, and a construction row's cite never moves it. `overlay:evidential:th` keeps `knowing.md#live-vs-memory`.
- D4: phase 2. D-77 lists `yur` (`docs/meta/design-decisions.md`); `parser.DIRECTIVE_ACTS` and the three rejections are unchanged, and `knowing.md#may` names no act word.
- D5, D6, D8: phase 2. `offsetHost` (`src/grammar/knowing/core.ts`), `closed` under D-10, first cite `dated-channel.md#counting-from-now`, further cites `dated-channel.md#dated-channel-sitting`, `evidentiality.md#forecast` and `evidentiality.md#evidentiality`; items 8, 9 and 4's six sentences are among its reject witnesses, and it is rendered in `docs/meta/unassigned-reserved.md`.
- D9: phase 2. `standInHost`'s message names *a reasoned channel (CLUES, PATTERN or DEDUCED)*, and a stand-in after a channel that takes no grounds raises the new `groundsChannel` (`src/grammar/knowing/channels.ts`), whose message names the three and whose anchor is `evidentiality.md#evidence-clause`.
- D11: phase 3. The `notional` family row (`src/grammar/residue/core.ts`) has no `seamHost`, so `src/parse/scope-profiles.ts` derives no *notional (seam) over X* case (13 cases left the frozen table of `src/parse/scope-profiles.test.ts`), and the `noRow` pair exception over ten of them is gone from `src/grammar/knowing/holder.ts` and from `docs/meta/grammar-exceptions.md`.
- D15: settled by decision, not as written. The owner of phase 3 accepted a blocking decision at high confidence (`rulings-knowing-frames-1` in `docs/backlog/agent-decisions.tsv`, *flagged*): item 12's premise no longer holds, so `zazozon helam hual vozuyel.` stays an `accept` witness of `overlay.elam.h` and the parser accepts it (**Decisions settled**). The owner that lands the story reports this item as not carried out; no later phase rejects the form.
- D23: phase 3. `overlay.avem.h` (`src/grammar/residue/phase.ts`, `allowed`) has `zazozon havem vazuvol hal.` and `zazozon havem vazuvol har.` as accept witnesses and cites `already-still-yet.md#ever-never`, which says *For *has never*, `hal` (*never*) alone is the plain form.* and *`havem` with `hal` also works, and adds *so far**, with the sentence as an example.

## Closed files

Phases 2 and 3 (C1, C2). No later phase reopens one.

- `src/parse/scope-profiles.test.ts`, `src/parse/enforce-structure.ts`
- `docs/grammar/intermediate/holder.md`, `docs/grammar/beginner/already-still-yet.md` (C6 reads its `#stage-of-change` for the phase row's anchor and changes no form on it)

- `src/grammar/knowing/core.ts`, `src/grammar/knowing/channels.ts`, `src/grammar/knowing/may.ts` (read, unchanged), `src/grammar/dependents/stand-ins.ts`, `src/grammar/types.ts`
- `src/parse/slot-match.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/invalid-forms.test.ts`
- `docs/grammar/beginner/knowing.md`, `docs/grammar/intermediate/dated-channel.md`, `docs/grammar/intermediate/evidentiality.md`, `docs/meta/grammar-tables.md`

## Clusters left

In order, C3 first. Sizes are `npm run -s outline -- --cluster` figures. C1 and C2 are done.

3. **C3, solver: a holder beside NOTIONAL, RESIDUE, FORMER** (items 25, 11, 13; D12, D13, D14, D16).
   - `src/interpret/translate.ts` (`Translator.reading` near 600, `mayCombinationClash` near 1591 and its call near 615, `frameCombinationWhy` at 1548), `src/interpret/translate-say.ts` (`wrapOf`, near 129 to 144), a new `src/interpret/translate-<name>.ts` with its test
   - `src/grammar/knowing/holder.ts` (the `holder×notional` and `holder` over `residue` pair rows near 363 to 390, and the seam exception over `notional` after them), `src/grammar/residue/core.ts` (the RESIDUE and FORMER family rows at 129 to 166, the header comment at line 1, and the `notional` family row's comment at 169 to 174, which says the solver leaves NOTIONAL with a holder)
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
   - `src/interpret/translate.ts`, `src/grammar/residue/phase.ts` (the family row at 30 to 50; C2 left `prose.pending` empty), `src/interpret/fixtures/`, `src/grammar/agent-rulings.tsv`
7. **C7, solver: the `/ɡ/` ability quality** (D27, D28; about 23k).
   - `src/interpret/translate-ability.ts`, `src/interpret/translate-ability.test.ts`, `src/interpret/standing.ts` (`ability.verb`), `src/interpret/translate.ts` (the two `noRow` guards at 476 and 477)
   - `src/grammar/intention/ability.ts` (row 61's `solve` at `overlay.odam.h`, line 120), its fixture, `src/grammar/agent-rulings.tsv`
8. **C8, closing checks** (D1, D29, D30, D31, D32, D33, D34): `npm run sweep -- --diff`, `npm run engine-diff -- --diff`, `npm run round-trip -- --check`, the build with each broken stamp confirmed, a style tail over the grammar pages the story reworded, and the full verify. `docs/meta/solver.md` when a row adds to its translation-table notes.

## Open files

- `docs/meta/design-decisions.md`, `src/grammar/agent-rulings.tsv` (append only), and the generated `docs/meta/unassigned-reserved.md` and `src/grammar/ids.generated.ts`: later clusters add to them. `docs/meta/grammar-exceptions.md` is generated too: a cluster that changes a pair exception (each solver cluster that turns a `noRow` pair into a row) runs `npm run grammar-exceptions -- --write`, which the scoped verify does not check and the full verify does. C1 found nothing to change in `src/parse/scope-rows.ts` or `src/grammar/sets.generated.ts`.

Four row files are edited by two clusters each, at separate rows: `src/grammar/knowing/holder.ts` (C2, C3), `src/grammar/residue/core.ts` (C2, C3), `src/grammar/residue/phase.ts` (C2, C6) and `src/grammar/residue/contrary.ts` (C4, C5). C2 has edited the first three: `src/grammar/knowing/holder.ts` (the NOTIONAL seam exception removed; C3's rows are the `holder×notional` row and its neighbours near 363 to 390), `src/grammar/residue/core.ts` (`seamHost` removed and the `notional` family row's comment rewritten; C3's rows are the `residue` family row and `overlay.aram.h` / `overlay.elam.h`), `src/grammar/residue/phase.ts` (`overlay.avem.h` and `prose`; C6's row is the family row).

## Facts

- **C1's rows.** `liveWithMemory` (`allowed`, partner, `scope: "clause"`, MEMORY forbids LIVE; a holder's seam word is no overlay word and is not read). `offsetHost` (`closed`, D-10; slots `overlay.may`, `overlay.notional`, `overlay.residue`, `overlay.formerClimate`; partner after, forbidden, `body: { markers: ["ra", "ru"] }` on the `/b/` or its amount, so zero and digitless `blral` / `blrul` count; a date and an unsigned measure pass). `groundsChannel` (`allowed`, predicate `enforceHostedStandIn`). So FORMER and NOTIONAL as a bar take no offset either (`zazozon helam blazurom grubal zol guzemel.` is rejected), and a fixture of C3 or C6 must not date RESIDUE, FORMER, MAY or NOTIONAL.
- **Adding a rejection row, as C1 did it.** Add the row; `npm run grammar-sets -- --write` writes the new id into `src/grammar/ids.generated.ts`; a set a slot names for the first time needs an entry in `SET_PART` (`src/parse/slot-match.ts`; `overlay.may` and `overlay.residue` are there now); a partner row run on the word after its host is listed in `AFTER_ROWS` (`src/parse/enforce-rows.test.ts`); `src/parse/invalid-forms.test.ts` pins a rejection id per invalid form. A file's `prose.pending` stays as `pending: []` when its last entry goes. A cite's quote cannot span link markup (`[MAY](/knowing#may) names` is quoted from *names*). Then `npm run grammar-rows -- --check FILE`, `npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write`, `npm run grammar-rows -- --confirm PAGE#ID` for each stamp the render names, `npm run page-readers -- --write`, and `npm run test-doc-reads -- --write FILE` for an edited test.
- **A page-wins row's status.** A rule a page states and no design decision holds is an `allowed` row with a `rejection`, a cite and reject witnesses (as `asOfOffset` is), which is no reservation row and is not rendered in `unassigned-reserved.md`; one a D-entry already covers is `closed` with that `decision`.
- **`npm run engine-diff -- --diff` after C1:** 2084 differences, all in the `sub` job: 1494 `standInHost` to `groundsChannel`, 382 accept to `offsetHost`, 24 accept to `liveWithMemory`, and 184 added variants of the new witnesses. The parse, read, solve and realize jobs show none, so no doc example broke (the four `say-reasons.md` sentences of item 4 still parse).
- **C2's rows.** NOTIONAL is no seam host: only a channel or MAY hosts a holder seam, in the parser and in the scope stage alike. The `notional` family row keeps `holderSeam: { anchor: "notional.md#follow-up-endings-notional" }`, the anchor of the holder × NOTIONAL pair (`{"pair":["holder","notional"],"kind":"wordShape"}`), which C3 turns from `noRow` into a row. A seam word (a channel or MAY) over `notional` is still a `noRow` exception in `holder.ts` (`over: { anyOf: ["stance.channel", "stance.may"], seam: true }`, `under` listing `notional` with `mirative`, `ability`, `phase`, `residue`): C3 takes `notional` out of it when its row reads `theyomazozon theyum`.
- **Item 12 is not carried out.** `helam` before `hual` is a taught form (`residue-and-former.md#former-climate`, the user's decision of 2026-12-07 in story `scope-traits-reading-changes`): `zazozon helam hual vozuyel.` and `zazozon hual vozuyel helam.` are a `same` pair of `overlay.elam.h`, FORMER over the restrictor in both. C3's FORMER fixture may ask of either.
- **The diffs after C2.** `npm run engine-diff -- --diff` (record of fork `66d8e3cb`): 2148 lines in the `sub` job (C1's 1494 `standInHost` to `groundsChannel`, its `offsetHost` and `liveWithMemory` rejections, and 248 added variants of new witnesses), and in `parse`, `read`, `solve` and `realize` only *added* lines for the new witness `zazozon havem vazuvol hal.`; removing `seamHost` changed no reading. `npm run sweep -- --diff`: two moves, `left 110 -> 111 noRow overlay:evidential:th` and `left 35 -> 36 noRow overlay:phasal:h`. The second is the page's new example `zazozon havem vazuvol hal.`, which C6's phase row reads. The first is not traced: it is a doc example C1 added (C2 added no channel sentence), and the owner of C8 names it for D29, or the owner of C3 when its rows move that line.
- **The researcher reports** named below (`tmp/scratch/rkf-research-yur.md`, `tmp/scratch/rkf-research-notional.md`) are not in this worktree any more; the facts below are what is left of them.
- **Left outside the story.** The parser still takes a signed measure in the `/b/` of other words that are no channel (`zazozon themem blugorum grugel vowurol.`, and the same on a phase word, an attitude, a sake word, a say word and `thahum`), which *a dated claim always says how you know it* also rules out; the story names only the four words. The owner that lands the story writes it up as an idea.
- **Parser state** (one `parse.mjs --check-lexicon` batch at the start; C1 has since made items 1, 8, 9 and 4's sentences rejections): items 12 and 26's sentences parse; item 3's `yur thomam vowurol.` is rejected (`directiveMay`); item 5's error reads as the story quotes it; items 6 and 29's sentences are rejected.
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

Settled and carried out in phase 3 (C2):

- **Item 12 is dropped (blocking, Scope; accepted at high confidence, *flagged*).** Ledger line `rulings-knowing-frames-1` of `docs/backlog/agent-decisions.tsv`, in its own commit, *rulings-knowing-frames: decide item 12, helam before hual stays (agent, high)*. The item was written from the idea of 2026-12-04, when the page told the learner not to write `helam` before `hual`. On 2026-12-07 the user decided (decision 4 of the closed epic `scope-traits.md`) that FORMER gains the text-order form `helam hual …`, and story `scope-traits-reading-changes` landed it on the page, the row and the parser (`unlistedAfterFrameWord`, `src/parse/scope.ts`). The two doc examples the item calls the page's Fix-it error are the teaching example and the rule sentence. Page, row and parser agree, so nothing changes; rejecting the form would undo the user's decision and remove a taught form.
- **NOTIONAL as a seam host (items 6, 7).** `no-reading`, high; a line of `src/grammar/agent-rulings.tsv` (target `reserved.holderHostNotional`). The tripwire did not fire: no check needed the pair exception. The one failure was the generated `docs/meta/grammar-exceptions.md`, stale until `npm run grammar-exceptions -- --write`.
- **`havem` with `hal` (item 26).** `loosen-page`, medium, *flagged*; a ledger line (target `overlay.avem.h`). The stack reads as *has ever* does, *already* over the restrictor by text order (`order overlay:phasal:h > lexReading:restrictor`), so it is *has never so far*. The witness went on the existing `allowed` row for `havem`, which now cites `#ever-never`; the two sentences that word `hal` alone as the plain form are `prose.noise` (advice).

Settled and carried out in phase 2 (C1), each a line of `src/grammar/agent-rulings.tsv` in C1's commit:

- **LIVE with MEMORY (item 1).** `page-wins`, high; the row is a partner row, which is code shape.
- **A frame key's anchor (item 2).** `precedent`, medium, *load-bearing*: the family row's form anchor. Of the 61 keys a construction row reads, 59 already had a row cited at the form's anchor, and a key read by several rows (the hinges have five anchors) has no one row cite to take, so only the family row can state it for every family.
- **`yur` (item 3).** Carried out as settled above: `meaning`, high, no flag.
- **Offsets and forecasts (items 8, 9, 4).** `page-wins`, high, one row, `offsetHost`. Zero counts as an offset, since the page gives *now* as an offset of zero on a channel. `dated-channel.md` gains a sentence on MAY; NOTIONAL comes later in the reading order, so that page does not name it.
- **The `blarl` message (item 5).** `page-wins`, high: a new rejection id for a channel host, since one id has one anchor and the page asked for is `evidentiality.md`. Four rows of `src/parse/invalid-forms.test.ts` moved from `standInHost` to `groundsChannel`, the id the ruling gives those forms; each is still rejected under a named id.

The decisions the story still leaves open, each with its class under the audited-epic rules; none is the user's (items 1 to 10, 12 and 26 are settled):

1. **LIVE and MEMORY on one claim (item 1).** Ruling `page-wins`: the row's form (a `count`, or a `partner` row as `handDepthChannel` is) is *code shape*, autonomous; the ruling is a ledger line.
2. **A frame key's anchor (item 2).** Ruling `precedent`, *load-bearing*: the family row's form anchor or the construction row's cite. The story gives no recommendation; the owner of C1 reads the family rows' forms and settles it there.
3. **`yur` as a directive act (item 3).** Settled above.
4. **Offsets and forecasts (items 8, 9, 4), the `blarl` message (item 5).** Done in C1. `helam` before `hual` (item 12) is dropped, above.
5. **The ten seam pairs (item 7).** Done in C2.
6. **A holder beside NOTIONAL (item 25).** Settled above.
7. **`havem` with `hal` (item 26).** Done in C2.
8. **The solver rows (items 11, 13 to 24, 27).** Each row that adds a predicate or an inference is a ledger line, its target the row's table number; a row that repeats an existing row's pattern is autonomous. Tripwire: another fixture's golden `.lp` or a job's answer moves.
9. **The `/ɡ/` ability quality.** Settling rule 7, the story's recommendation (a), medium; a ledger line.

## Decisions for the user

None.
