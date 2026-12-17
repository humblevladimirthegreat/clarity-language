# Handoff: rulings-knowing-frames

**Status:** IN PROGRESS, 2026-12-16, phase 4 done: C1 (channels and offsets), C2 (the seam, `havem` with `hal`) and C3 (solver rows 67 to 70: RESIDUE, FORMER, FORMER as a bar, a holder's view of an imagined scene) are committed, and item 12 is not carried out, by a decision the owner accepted. Phase 5 starts at C4.

Story: `rulings-knowing-frames.md`, of the audited epic `idea-rulings.md` (`idea-rulings.md#how-a-ruling-lands`, `idea-rulings.md#checks`). Each phase's start baseline runs with `--harness`; the engine-diff record is of the branch's fork from `main` (`ae77f1c1` in phase 4): `tmp/state/engine-diff.json` and `tmp/state/sweep-accounting.json` are the story's start records.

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
| D12 | `notional.md#follow-up-endings-notional` and the `holder×notional` row state the reading (item 25) | C3 | holds |
| D13 | the solver reads `zalazun theyomazozon theyum vudurul.` (item 25) | C3 | holds |
| D14 | the solver reads RESIDUE (item 11) | C3 | holds |
| D15 | `zazozon helam hual vozuyel.` rejected (item 12) | none | not carried out: decision `rulings-knowing-frames-1` (the form stays accepted) |
| D16 | the solver reads FORMER, on the clause and on a bar (item 13) | C3 | holds |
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

- D12: phase 4. `notional.md#follow-up-endings-notional` says *The holder's view covers the imagined scene, so the imagining is theirs*, with `zalazun theyomazozon theyum vudurul.` as its example, and the holder over notional pair exception (`src/grammar/knowing/holder.ts`) is a rule that cites the sentence.
- D13: phase 4. Solver row 70 reads both word orders (`npm test -- src/interpret/translate-scene.test.ts`); `npm run sweep -- --diff` lists no `noRow frameCombination` move, since the one doc example is new and kept; the fixture `src/interpret/fixtures/solve-scene.txt` holds the sentence and its header states the questions (*unknown* to `yel zalazun vudurul.`), which the test asks.
- D14: phase 4. Solver row 67; `npm run sweep -- --diff` shows `noRow overlay:residue:h` 36 -> 8 and `noRow overlay:evidential:th` 110 -> 103; `src/interpret/fixtures/solve-climate.txt` holds both sentences of item 11 (`cl1`, `cl6`), and `src/interpret/translate-climate.test.ts` asks a question of each.
- D16: phase 4. Solver rows 68 and 69; `npm run sweep -- --diff` shows `noRow overlay:former_climate:h` 18 -> 3 and `noRow slot:bar` 152 -> 149; the fixture holds item 13's three sentences (`cl2`, `cl3`, `cl4`) and `zazozon helam hual vozuyel.` (`cl5`), and the test asks a question of each.

## Closed files

Phases 2 and 3 (C1, C2). No later phase reopens one.

- `src/parse/scope-profiles.test.ts`, `src/parse/enforce-structure.ts`
- `docs/grammar/intermediate/holder.md`, `docs/grammar/beginner/already-still-yet.md` (C6 reads its `#stage-of-change` for the phase row's anchor and changes no form on it)

- `src/grammar/knowing/core.ts`, `src/grammar/knowing/channels.ts`, `src/grammar/knowing/may.ts` (read, unchanged), `src/grammar/dependents/stand-ins.ts`, `src/grammar/types.ts`
- `src/parse/slot-match.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/invalid-forms.test.ts`
- `docs/grammar/beginner/knowing.md`, `docs/grammar/intermediate/dated-channel.md`, `docs/grammar/intermediate/evidentiality.md`, `docs/meta/grammar-tables.md`

Phase 4 (C3):

- `src/interpret/translate-climate.ts`, `src/interpret/translate-climate.test.ts`, `src/interpret/translate-scene.test.ts`, `src/interpret/fixtures/solve-climate.txt`, `src/interpret/fixtures/solve-scene.txt` and their golden `.lp` files
- `src/interpret/translate-say.ts` (`wrapOf`), `src/interpret/translate-rows.ts` (`sceneTerm`)
- `src/grammar/residue/core.ts`, `src/grammar/knowing/holder.ts` (its pairs of a holder over `mirative`, `contrary`, `ability`, `phase` and `residue` stay `noRow`; a cluster that reads one of them turns that pair into a rule there)
- `docs/grammar/intermediate/residue-and-former.md` (generated blocks only), `docs/grammar/intermediate/notional.md` (C8's style tail reads its new paragraph in `#follow-up-endings-notional`)

## Clusters left

In order, C4 first. Sizes are `npm run -s outline -- --cluster` figures. C1, C2 and C3 are done. Line numbers in `src/interpret/translate.ts` moved by about 15 in phase 4: find a function by its name (`npm run -s outline -- src/interpret/translate.ts`).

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
   - The row also reads `zazozon havem vazuvol hal.` (C2's example, `noRow overlay:phasal:h` 35 -> 36 in the sweep diff).
7. **C7, solver: the `/ɡ/` ability quality** (D27, D28; about 23k).
   - `src/interpret/translate-ability.ts`, `src/interpret/translate-ability.test.ts`, `src/interpret/standing.ts` (`ability.verb`), `src/interpret/translate.ts` (the two `noRow` guards in `unrowed`)
   - `src/grammar/intention/ability.ts` (row 61's `solve` at `overlay.odam.h`, line 120), its fixture, `src/grammar/agent-rulings.tsv`
8. **C8, closing checks** (D1, D29, D30, D31, D32, D33, D34): `npm run sweep -- --diff`, `npm run engine-diff -- --diff`, `npm run round-trip -- --check` (not run since C3's rows), the build with each broken stamp confirmed, a style tail over the grammar pages the story reworded (`notional.md#follow-up-endings-notional` among them), and the full verify. `docs/meta/solver.md` when a row adds to its translation-table notes. The idea for the signed measure on other hosts (**Facts**, *Left outside the story*).

## Open files

Files every solver row adds to, at separate places; none is left partway:

- `src/interpret/translate.ts` (`readingFrames`, `unrowed`, `heldWrap`, `headRules`, `mayCombinationClash`), `src/interpret/translate-types.ts` (`Wrap`, `Frames`, `wrapText`), `src/interpret/translate-helpers.ts` (`RESERVED`, `ownChannel`), `src/interpret/solve-questions.ts` (`wrapping` in `prepare`), `src/interpret/solve-fns.ts` (`SOLVE_FNS`), `src/interpret/solve-fns.test.ts` (`TABLE_ROWS`, now 70, and its test's title)
- `src/grammar/agent-rulings.tsv` (append only), `docs/meta/design-decisions.md`, `scripts/lib/test-doc-reads.json` (written by `npm run test-doc-reads -- --write FILE`), and the generated `docs/meta/unassigned-reserved.md`, `docs/meta/grammar-exceptions.md` and `src/grammar/ids.generated.ts`. A cluster that changes a pair exception runs `npm run grammar-exceptions -- --write`, which the scoped verify does not check and the full verify does.
- `src/grammar/residue/phase.ts` (C2 edited `overlay.avem.h` and `prose`; C6's row is the family row) and `src/grammar/residue/contrary.ts` (C4, C5, at separate rows).

## Facts

- **C1's rows.** `liveWithMemory` (`allowed`, partner, `scope: "clause"`, MEMORY forbids LIVE; a holder's seam word is no overlay word and is not read). `offsetHost` (`closed`, D-10; slots `overlay.may`, `overlay.notional`, `overlay.residue`, `overlay.formerClimate`; partner after, forbidden, `body: { markers: ["ra", "ru"] }` on the `/b/` or its amount, so zero and digitless `blral` / `blrul` count; a date and an unsigned measure pass). `groundsChannel` (`allowed`, predicate `enforceHostedStandIn`). So FORMER and NOTIONAL as a bar take no offset either (`zazozon helam blazurom grubal zol guzemel.` is rejected), and a fixture of C3 or C6 must not date RESIDUE, FORMER, MAY or NOTIONAL.
- **Adding a rejection row, as C1 did it.** Add the row; `npm run grammar-sets -- --write` writes the new id into `src/grammar/ids.generated.ts`; a set a slot names for the first time needs an entry in `SET_PART` (`src/parse/slot-match.ts`; `overlay.may` and `overlay.residue` are there now); a partner row run on the word after its host is listed in `AFTER_ROWS` (`src/parse/enforce-rows.test.ts`); `src/parse/invalid-forms.test.ts` pins a rejection id per invalid form. A file's `prose.pending` stays as `pending: []` when its last entry goes. A cite's quote cannot span link markup (`[MAY](/knowing#may) names` is quoted from *names*). Then `npm run grammar-rows -- --check FILE`, `npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write`, `npm run grammar-rows -- --confirm PAGE#ID` for each stamp the render names, `npm run page-readers -- --write`, and `npm run test-doc-reads -- --write FILE` for an edited test.
- **A page-wins row's status.** A rule a page states and no design decision holds is an `allowed` row with a `rejection`, a cite and reject witnesses (as `asOfOffset` is), which is no reservation row and is not rendered in `unassigned-reserved.md`; one a D-entry already covers is `closed` with that `decision`.
- **`npm run engine-diff -- --diff` after C1:** 2084 differences, all in the `sub` job: 1494 `standInHost` to `groundsChannel`, 382 accept to `offsetHost`, 24 accept to `liveWithMemory`, and 184 added variants of the new witnesses. The parse, read, solve and realize jobs show none, so no doc example broke (the four `say-reasons.md` sentences of item 4 still parse).
- **C2's rows.** NOTIONAL is no seam host: only a channel or MAY hosts a holder seam, in the parser and in the scope stage alike. The `notional` family row keeps `holderSeam: { anchor: "notional.md#follow-up-endings-notional" }`, the anchor of the holder × NOTIONAL pair (`{"pair":["holder","notional"],"kind":"wordShape"}`), which C3 turned from `noRow` into a rule. A seam channel over `notional` is *data* now, and a seam MAY over it stays `noRow`; a seam word over `mirative`, `ability`, `phase` or `residue` is still a `noRow` exception in `holder.ts`.
- **Item 12 is not carried out.** `helam` before `hual` is a taught form (`residue-and-former.md#former-climate`, the user's decision of 2026-12-07 in story `scope-traits-reading-changes`): `zazozon helam hual vozuyel.` and `zazozon hual vozuyel helam.` are a `same` pair of `overlay.elam.h`, FORMER over the restrictor in both. C3's FORMER fixture may ask of either.
- **The diffs after C3** (phase 4; both records are of the story's start, fork `ae77f1c1`). `npm run sweep -- --diff`: `kept 5374 -> 5429`, `noRow overlay:evidential:th 110 -> 103`, `noRow overlay:former_climate:h 18 -> 3`, `noRow overlay:residue:h 36 -> 8`, `noRow slot:bar 152 -> 149`, and `noRow overlay:phasal:h 35 -> 36` (C2's `zazozon havem vazuvol hal.`, which C6 reads). `npm run engine-diff -- --diff`: 2237 differences. In `sub`: 1494 `standInHost` to `groundsChannel`, 406 accept to `offsetHost` or `liveWithMemory`, 309 added and 1 removed variants of new witnesses. In `solve`: 18 outputs changed, each a doc sentence with `haram` or `helam` that rows 67 to 69 now read (the as-of sentences of `as-of.md` among them, since `henam` is a detail of the claim and no frame). `parse`, `read`, `solve` and `realize` otherwise show only *added* lines, for `zazozon havem vazuvol hal.` and `zalazun theyomazozon theyum vudurul.`.
- **Adding a solver row, as C3 did it.** (1) The row's `solve` on its grammar row: `{ fn, rules?: [{ head, body: ["on(Id)"], kind: "holds", trace: "Id" }], heads?: [{ term, over }], table: { row, title, keys, anchors, program } }`, or an array of them; the next free table number is 71, and `TABLE_ROWS` in `src/interpret/solve-fns.test.ts` rises with it. (2) A slot in `Frames` (`translate-types.ts`) and its branch in `Translator.readingFrames`; a frame with no slot is `frames.other`, which leaves the reading `noRow <its key>` (as `overlay:mirative:th` and `overlay:phasal:h` are now). Any filled slot fails `only(frames, [...])` (`translate-holder.ts`) and `bareFrames`, so a new slot is at once left out of every other row; a row then allows it by name. (3) A wrap: a kind of `Wrap` with its branch in `wrapText`, returned from `Translator.heldWrap`, which calls `climateOf`, `abilityOf`, `wrapOf` in that order; `rowRules(N)[0]` gives the row's rule and `Translator.fromRow(ctx, N, { values: { T } })` writes it. (4) A question carrying the frame is *beyond* unless `wrapping` in `prepare` (`solve-questions.ts`) names its key; it is then asked inside the wrap `Translation.wraps` holds for it. (5) A new predicate name joins `RESERVED` (`translate-helpers.ts`), a new `fn` joins `SOLVE_FNS`. (6) A fixture `solve-NAME.txt`, written by `UPDATE_GOLDEN=1 npm test -- src/interpret/translate.test.ts`, which also checks that every fixture reading has a row. A fixture is one conversation: a channel carries to the bare sentences after it (a `carry:channel` link), so a sentence with a channel goes last. The fixture format holds no question: the header comment states each question and its answer, and `translate-NAME.test.ts` asks them (`follows(logOf(...), readText(question, tables)[0]!, { lexicon: tables })`, as `translate-climate.test.ts` does). A question read that way has no `supposition` link; a question with a restrictor (`yel zazozon hual vozuyel.`) is *beyond*. (7) `npm run test-doc-reads -- --write` for each test added or edited, `npm run grammar-rows -- --check FILE`, `--render --write`, and `--confirm PAGE#ID` for each stamp the render names (a closed page's generated block changes with its rows; that is no reopening).
- **Terms.** A verb's term is its stem without the ending: `zalazun vudurul.` is `uduru(z(alazu))`, `zazozon vozuyel.` is `ozuye(z(azozo))`, a holder `azozo`, the seam channel `via("t:0.0",clues)`.
- **C3's rows.** Row 67, RESIDUE (`overlay.aram.h`, `fn climateOf`): row 1's `holds(T)` and `holds(residue(T))` beside it; the claim keeps no wrap in `ctx`, and `headRules` writes the second rule (`frames.climate && !ctx.wrap`). Row 68, FORMER (`overlay.elam.h`): `holds(former(T))` and no `holds(T)`; over bare `hual`, in either text order, `holds(former(T))` and `always(former(T))`. Row 69, FORMER as a bar (`fn Translator.ranked`, `formerBarOf` in `translate-climate.ts`): `more(S, A, former(A))` for a verbless `zol` list of one name and the bar. Row 70 (`word.xFamily.holder`'s third `solve`, `fn wrapOf`): `holds(view(H, view(notional(Id), T)))` with `via`, the wrap `{ kind: "view", holder, scene }`; a later bare sentence with `carry:holder` and `carry:notional` to the same reading takes the same wrap. `frames.climate` is the RESIDUE or FORMER frame (`CLIMATES` in `translate-helpers.ts`), and `ownChannel` no longer counts it against a channel of your own, so `zalazun thevum haram vudurul.` is rows 30 and 67.
- **Left by C3 on purpose**, each `noRow` under the word's own key: RESIDUE or FORMER beside MAY, a holder, an attitude, an ability vowel, a sake word or any other frame; a channel the word covers (`zalazun haram thevum vudurul.`); grounds after `blarl`; FORMER over `hal`, `huam` or a listed occasion; a carried channel on a `hual` sentence with FORMER (the same sentence without FORMER is already left `unused carry:channel`); any other bar, and a FORMER bar with a verb, in a tie, under `zuol` or after two names (`slot:bar`); MAY as the seam word beside NOTIONAL, and any third frame beside a holder and NOTIONAL (`frameCombination`). C4 to C6 need none of these.
- **Left outside the story.** The parser still takes a signed measure in the `/b/` of other words that are no channel (`zazozon themem blugorum grugel vowurol.`, and the same on a phase word, an attitude, a sake word, a say word and `thahum`), which *a dated claim always says how you know it* also rules out; the story names only the four words. The owner that lands the story writes it up as an idea.
- **Parser state** (one `parse.mjs --check-lexicon` batch at the start; C1 has since made items 1, 8, 9 and 4's sentences rejections): items 12 and 26's sentences parse; item 3's `yur thomam vowurol.` is rejected (`directiveMay`); item 5's error reads as the story quotes it; items 6 and 29's sentences are rejected.
- **`parser.DIRECTIVE_ACTS`** is `new Set(["yol", "yom", "yor", "yul", "yum", "yur"])` at `src/parse/enforce-structure.ts:752`; D-77 lists five acts, without `yur`.
- **A count** is a row field (`count?: Count`, `src/grammar/types.ts:677`); no row has `shape: "count"`. `handDepthChannel` (`src/grammar/knowing/channels.ts:135`) is a `partner` row with `need: "forbidden"`, `adjacent: false`, `scope: "mainClause"`, the nearest existing form of *this word forbids that one in the clause*.
- **Pair rows.** `PAIR_ROWS` (`src/parse/scope.ts`) is computed from the profiles; a pair exception with `rules: "noRow"` in a grammar file is what the solver's `pair(a, b).rule === "noRow"` reads (`src/interpret/translate.ts:1584` to 1600). The ten NOTIONAL seam pairs are one exception in `holder.ts` (414 to 424), *inert at run time* by its own comment.
- **The translation table** has 70 rows (`npm run -s solve-rows`); the next free number is 71. Rows this story's solver work sits beside: 30 and 53 (a channel), 45 (NOTIONAL, `fn wrapOf`), 54 and 55 (an attitude, `slot:th`), 56 and 57 (intention, `fn wrapOf`), 58 (a motive word, `fn motiveRow`), 61 (ability, `fn abilityOf`), 63 (`uom`, `fn zoneOf`).
- **Fixtures** are `src/interpret/fixtures/solve-<name>.txt` with a golden `.lp` each.
- **`yur` on the pages** (the researcher's report, `tmp/scratch/rkf-research-yur.md` in this worktree, untracked; its lines not read by the owner): `firm-soft.md:135` and 145 to 157 teach it against `yul` (*`yul vowurol.` forbids outright; `yur vowurol.` forbids for now*), `firm-soft.md:170` glosses it *hold off: don't, for now*, `cheat-sheets/talking.md:39` puts `yul`, `yum`, `yur` in one prohibition row, and `more-turn-words.md:321` calls `yul yur` *a firm prohibition*. `knowing.md:111` (*A command, request, or prohibition …*) names no act word, so it covers `yur` as it stands; D-77's list at `design-decisions.md:74` is the one text that lacks it. The parser already treats `yur` as `yul` and `yum`: it rejects `themem` and `thugem` on it and accepts `thebam`.

## Decisions settled

Settled and carried out in phase 4 (C3), each a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out:

- **RESIDUE (item 11).** `rule-covers`, medium; target `overlay.aram.h`, solver row 67. The page says the word adds that the outcome is still in effect and that the sentence without it claims nothing left over, so the event is claimed as row 1 writes it and `residue(T)` stands beside it. It adds the predicate `residue` and no inference. The option not taken, `residue(T)` alone with a rule that gives the event, would add an inference for the same answers.
- **FORMER, and FORMER on a bar (item 13).** `rule-covers`, medium; target `overlay.elam.h`, solver rows 68 and 69. The page says the word makes no claim for now, so `former(T)` holds and `holds(T)` does not. Over `hual` the marker is `always(former(T))`, the form a holder's view gives row 15 (`always(view(H, T))`), not `former(always(T))`: the precedent's shape, which no `never(T)` clashes with. The bar is `more(S, A, former(A))`, row 17's rank against the name's own former level. It adds the predicate `former` and no inference. The tripwire of the solver rows did not fire: no other golden moved.
- **A holder beside NOTIONAL (item 25).** Carried out as settled below: `meaning`, medium, *flagged*; target `notional.md#follow-up-endings-notional`, solver row 70. The tripwire did not fire: no other golden moved, and the holder's carry and NOTIONAL's carry name the same reading, which a later bare sentence takes both from.

Two, each from one `researcher` at preflight, as the audited-epic rules for low confidence say. Both are carried out (item 3 in C1, item 25 in C3).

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

The decisions the story still leaves open, each with its class under the audited-epic rules; none is the user's (items 1 to 13, 25 and 26 are settled):

1. **LIVE and MEMORY on one claim (item 1).** Ruling `page-wins`: the row's form (a `count`, or a `partner` row as `handDepthChannel` is) is *code shape*, autonomous; the ruling is a ledger line.
2. **A frame key's anchor (item 2).** Ruling `precedent`, *load-bearing*: the family row's form anchor or the construction row's cite. The story gives no recommendation; the owner of C1 reads the family rows' forms and settles it there.
3. **`yur` as a directive act (item 3).** Settled above.
4. **Offsets and forecasts (items 8, 9, 4), the `blarl` message (item 5).** Done in C1. `helam` before `hual` (item 12) is dropped, above.
5. **The ten seam pairs (item 7).** Done in C2.
6. **A holder beside NOTIONAL (item 25).** Done in C3.
7. **`havem` with `hal` (item 26).** Done in C2.
8. **The solver rows (items 14 to 24, 27; items 11 and 13 are done in C3).** Each row that adds a predicate or an inference is a ledger line, its target the row's table number; a row that repeats an existing row's pattern is autonomous. Tripwire: another fixture's golden `.lp` or a job's answer moves.
9. **The `/ɡ/` ability quality.** Settling rule 7, the story's recommendation (a), medium; a ledger line.

## Decisions for the user

None.
