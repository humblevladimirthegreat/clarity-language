# Handoff: rulings-numbers-special-values

**Status:** IN PROGRESS, 2026-12-16, phase 1 (preflight): parked on one decision that is the user's, before any edit. The repro ran, the map and the open decisions are below, and no row, page or engine file has changed.

**Story:** `rulings-numbers-special-values.md`; design `grammar-rulings.md#numbers` (items 11 to 19) and `grammar-rulings.md#how`.

## Work map

| Id | Definition of Done item | Cluster | State |
|----|-------------------------|---------|-------|
| D1 | every repro line ran first; already-settled items recorded | preflight | holds: the outputs are under **Facts** |
| D2 | item 11, `g+0e0` and its kin `allowed` | C1 | open; its rank half (`g#0e0`) waits on the user's decision 1 |
| D3 | item 13, `g#0e-1` rejected | C1 | open; waits on the user's decision 1 |
| D4 | item 14, `yrumowul.` | C1 | open; owner's decision O2 |
| D5 | item 15, the `/x/` zero-exponent overlays | C1 | open; owner's decision O3 |
| D6 | item 16, `yruwal.` and its kin | C1 | open; owner's decision O4 |
| D7 | item 17, `yrawan.` and `yrawar.` | C1 | open; owner's decision O5 |
| D8 | item 18, `xrawal` and its kin | C1 | open; owner's decision O6 |
| D9 | item 19, `xruewal` and `x#_e` | C1 | open; owner's decision O7; the `x#_e` half is already rejected |
| D10 | `grammar-rows -- --check` passes, `unassigned-rows -- --write` leaves no diff | C2 | open |
| D11 | each changed section's stamp confirmed | C2 | open |
| D12 | `find.mjs --from REV` lists no broken doc example | C3 | open; every count measured before the change is 0 |
| D13 | `engine-diff -- --diff` shows only the items' changes | C3 | open; the start record is saved |
| D14 | the phase report names each item's rule; item 12 confirmed unchanged | C3 | open; item 12 is confirmed under **Facts** |
| D15 | `npm run verify -- --changed` passes | C3 | open |
| D16 | `npm run build` is clean | C3 | open |

### Decisions the story leaves open

One is the user's (blocking): decision 1 under **Decisions for the user**. The rest are the owner's. None is settled yet, since each lands with its row, page and engine change in C1; the recommendation of each is this phase's, from the repro and the pages, and the owner that builds C1 settles it per `conducting.md#settling-a-decision` (a `researcher` first where the confidence is low).

- **O1, item 11's amounts** (`g+0e0`, `v+0e0`, `h+0e0`, `y+0e0`). Class: autonomous, *Stated by an owner*: D-94 and `special-values.md#zero-exponent` (*`+0eK` is zero measured to the 10ᴷ place*, *Whatever its role letter, such a word reads as the number zero reads there, with its place stated*) already give the reading. Recommendation (high): accept witnesses of `number.exp.zero`, and the section names K = 0 (`g+0e0`, zero measured to the ones place).
- **O2, item 14** (`yrumowul`, `y-0e-`). Class: review later, *Meanings*. Recommendation (high): `allowed`, the micro-residue as an exclamation (*A trace remains!*), the fourth of the four `/y/` zeros. The section says *On `/y/`, each zero is an exclamation* and teaches `g-0e-` and `v-0e-`; only the cheer was left out of its list. The hand entry *Overlay `/y/` — zero-exp* goes.
- **O3, item 15** (`xramowal` `x+0e`, `xromowal` `x#0e`, `xrawubayamol` `x+0e-1`, `xruwubayamol` `x-0e-1`). Class: review later, *Meanings*. Three parts:
  - `x±0eK` with exponent digits. Recommendation (medium): `allowed` as accept witnesses, under the section's own *Whatever its role letter* sentence: item zero with its place stated, as `x+0` reads.
  - `x±0e` and `x±0e-`, a digitless exponent on an amount. Recommendation (medium): `closed` and rejected. On `/x/`, `ra` and `ru` say how item N stands toward the others (`number-roles.md`, *a number as a list label*), and a wiped amount numbers no item; the page's value table already says *not covered*.
  - `x#0e`, the rank annihilated. Recommendation (low): `allowed` as *Struck:*, a point taken off the list, the twin of `y#0e` *Disqualified!* and `h#0e` *for a struck turn*; the section says the rank annihilated *has a form in each of the other roles* and lists every letter but `/x/`. The other option is `closed` with the amounts, since the hand entry says a dropped point is `ur …`. What would settle it: whether `ur` says the same thing (then a second way costs nothing), and whether *struck* reads as *I withdraw the point that follows* or as *an unnumbered aside*.
- **O4, item 16** (`yruwal` `y-e`, `yruwam` `y~-e`). Class: review later, *Meanings*. Recommendation (medium): `allowed`, the cry at a drop with no floor (*Down without end!*; soft, *down a huge but finite way!*), the mirror of `yrawal` *To infinity!*. `number-roles.md` reads `y-N` as *N short, down by N, the mirror of `y+`*, and `vruwal` is *decrease without bound*; of the hand entry's three guesses, *never* is `hal` and *rock bottom* names a floor that −∞ lacks. The page's *five cheers* and *three groups* sentences change to six.
- **O5, item 17** (`yrawan`, `yrawar`). Class: review later, *Meanings*. Recommendation (medium): `allowed` as every number shout reads on those endings (`number-roles.md`, *a number as a shout*: `-n` named call, `-r` resume a prior shout's value): `yrawan` is the call to one named by the value (the engine reads a vocative), and `yrawar` says the earlier cheer again. `yrawar.` with nothing before it stays `numberResumeUnbound`, as any number resume does; that is no difference.
- **O6, item 18** (`xrawal` `x+e`, `xruwal` `x-e`, and with them `x+e-`, which the same hand entry covers). Class: review later (a closing with a new design decision). Recommendation (medium): `closed` and rejected, with the soft, named and resume forms. A list label places one point, and an unbounded amount places none; the last point is `xrowal`, the joke late point is `x#1e`, and `xruwul` (*just before that:*) stays the one `ra` / `ru` landmark on `/x/`. The other option is a reading by the list-label rule (*corroborating without end:*), which no page hints at.
- **O7, item 19** (`xruewal`, `x_-e`, `gruewal`, `g_-e`). Class: review later (a closing under an existing decision, widened by one marker). Recommendation (high): `closed` under D-61 and rejected: a label has no magnitude and takes no exponent, D-61 retired the landmark labels, and D-62 already gives `_-` no letters (`g_-b` is no word), so `_-e` is neither an exponent nor a code. `x#_e` is already rejected (`number.reserved.labelStackReversed`, D-92).

## Done items that hold

- D1: phase 1 ran every repro line, batched per tool (one `rejection-of`, one `parse.mjs`, one `reading.mjs` call, and one further `rejection-of` for the neighbouring forms); the outputs are under **Facts**.

## Closed files

None.

## Clusters left

1. **C1, the rows, the page and the engine** (~70k by `outline --cluster`; items 11, 13, 14, 15, 16, 17, 18 and 19; D2, D3, D4, D5, D6, D7, D8, D9). One cluster, since both rows sit in one file and one page. Files: `src/grammar/numbers/special-values.ts` (rows `number.exp.zero`, `number.exp.landmark`, new reservation rows), `src/grammar/numbers/markers.ts` (lines 200 to 330: `number.reserved.codeExponent`, `letterMarker`, `labelStackReversed`, for item 19), `src/parse/enforce-word.ts` (lines 297 to 430), `src/parse/word.peggy` and `src/generated/word-parser.js` only if `_-e` must fail in the word grammar, `docs/grammar/advanced/special-values.md` (`#special-number-as-interjection` 325 to 358, `#special-number-as-discourse` 359 to 400, `#zero-exponent` 401 to 534, the value table at 93 to 98, the agent summaries at 56 and 404), `docs/meta/unassigned-reserved.md` (the hand entries at lines 62 to 80), `docs/meta/design-decisions.md` (a new entry for each closing that no entry covers; the last id is D-95), `docs/backlog/agent-decisions.tsv`. Commit order: the autonomous part and each review-later decision in a commit of its own (`rulings-numbers-special-values: decide <topic> (agent, <confidence>)`), the zero × exponent row first, then the landmark row.
2. **C2, the generated views** (D10, D11): `npm run grammar-sets`, `npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write`, `npm run cheat-sheet-blocks -- --write` (`docs/grammar/cheat-sheets/numbers.md` reads the page's tables), `npm run grammar-exceptions`, then `npm run grammar-rows -- --confirm` for `special-values.md#special-values`, `#special-number-as-discourse`, `#zero-exponent` and any other section whose stamp fails. Each tool's output in a commit of its own.
3. **C3, the checks** (D12, D13, D14, D15, D16): `npm run round-trip -- --variants --lower` (`src/round-trip/variant-ratchet-ok.txt` holds variants a rejection removes, listed under **Facts**), `node scripts/find.mjs --from REV`, `npm run engine-diff -- --diff`, the full `verify`, `npm run build`.

## Open files

None: no file is open.

## Facts

**The start.** The verify baseline and the `engine-diff` record were saved at `f88ab8849` (`npm run verify -- --baseline --reuse --snapshot --harness`), before any change. `REV` for `find.mjs --from` is the commit before the first parser change; this phase made none, so the preflight commit of this handoff serves.

**Repro, `npm run -s rejection-of`** (2026-12-16, all on `f88ab8849`):

| Item | Sentence | Output |
|------|----------|--------|
| 11 | `zazozon g+0e0 vayebel.` | `accept [z-Azozon \| g-0e0] \| v-see` |
| 11 | `zazozon v+0e0.` / `zazozon vayebel h+0e0.` / `y+0e0.` | accept (`v-0e0`, `h-0e0`, `y-0e0`) |
| 11 | `zazozon g#0e0 vayebel.` | `accept [z-Azozon \| g-#-0e0] \| v-see` |
| 12 | `zazozon g+0e3 vayebel.` / `g-0e3` / `g+0e-1` / `g-0e-1` | accept (`g-0e3`, `g-minus-0e3`, `g-0e-1`, `g-minus-0e-1`) |
| 13 | `zazozon g#0e-1 vayebel.` (also `g#0e3`) | `accept [z-Azozon \| g-#-0e-1] \| v-see` |
| 14 | `yrumowul.` | `accept y---0e-` |
| 15 | `xramowal zazozon vayebel.` / `xromowal …` | accept (`x-+-0e`, `x-#-0e`) |
| 15 | `xrawubayamol zazozon vayebel.` / `xruwubayamol …` | accept (`x-0e-1.spelled`, `x-minus-0e-1.spelled`) |
| 16 | `yruwal.` / `y-e.` / `yruwam.` / `y~-e.` | accept (`y-minus-infinity`, `.short`, `.about`, `.about.short`) |
| 17 | `yrawan.` | `accept y-plus-infinity.named` (trace `sentence.turnWord.Vocative`; reading `frame call edge:vocative`) |
| 17 | `yrawar.` / `zazozon gragel vayebel. yrawar.` | `reject numberResumeUnbound` |
| 17 | `zazozon grawal vayebel. yrawar.` / `yrawal. yrawar.` | accept (`y-←plus-infinity`) |
| 18 | `xrawal zazozon vayebel.` / `x+e …` / `xruwal …` / `x-e …` | accept (`x-plus-infinity`, `x-minus-infinity`) |
| 19 | `xruewal zazozon vayebel.` (also `x_-e`, `gruewal`, `g_-e`) | accept (`x-_--e`; trace `number.exp.landmark`, `number.marker.negativeLabel`) |
| 19 | `x#_e zazozon vayebel.` | `reject WordParseError number.reserved.labelStackReversed` |

`parse.mjs --constructions`: every zero form traces `number.exp.zero` (with `number.exponent` when the exponent has digits), every special value `number.exp.landmark`, with its `number.marker.*` and `number.pos.*`. `reading.mjs` gives no form a reading of its own: a `/ɡ/` number is `lexReading:number`, a `/y/` word `frame attitude edge:interjection`, an `/x/` word `link linker unit:linker`. So a reading settled here lands on the page and the row, and `engine-diff` changes only where a form becomes rejected.

**Already settled.**

- Item 12: every `±0eK` is accepted and `special-values.md#zero-exponent` teaches it (D-94); nothing changes.
- Item 19's `x#_e`: rejected under `number.reserved.labelStackReversed` (D-92); nothing changes.
- Item 13's page sentence: *Only amounts take the engineering null `±0e-1`, so its marker is `ra` or `ru`.* left `special-values.md` in `ea7a89826` (2026-12-09, `simplify-numbers-magnitude-and-spelling`), with the engineering null it restricted; `grep -rn -i 'only amounts' docs/grammar src/grammar` prints nothing, and `prose.pending` of `special-values.ts` is empty. The form is still accepted, so the item is the user's decision 1.

**Neighbouring forms** (accepted today, named by no item; leave them unless a decision covers them): `gromowul`, `yromowul`, `xromowul` (`#0e-`), `g#-0e0`, `xrawul` (`x+e-`, covered by O6), `xruwam`, `xrawan`, `yramowan`, `yrowan`, `yragen`, `xragel`, `xrugel`, `x#1e`, `x+1e`; `g_e` and `x_e` are codes (`rulings-numbers`), `xrewal` is the code `_w`.

**Doc examples a rejection would break** (`node scripts/find.mjs … --count`): 0 for each of `--word role=x --construction number.exp.zero`; `--word 'role=x,marker=\+|ra|-|ru' --construction number.exp.landmark`; `--construction number.marker.negativeLabel --construction number.exp.landmark`; `--word 'marker=#|ro' --construction number.exp.zero --construction number.exponent`. The `/y/` zero cheers the pages teach number 9 (`--word role=y --construction number.exp.zero`).

**Files that hold a spelling a rejection would touch** (one `grep -rlE` over `src`, `scripts`, `data`, `docs`): `src/grammar/numbers/special-values.ts`, `docs/meta/unassigned-reserved.md`, `src/parse/word.peggy` and `src/generated/word-parser.js` (a comment at line 117 of the grammar), and `src/round-trip/variant-ratchet-ok.txt` (lines 5705 `xruwal`, 5707 `xruewal`, 5787 `xrawal`, 5797 and 5800 `gruewal`, 5825 `yruwal`).

**The engine.** A reservation row rejects through `enforceWordRow(ID, word, tables)` in `enforceWord` (`src/parse/enforce-word.ts`, lines 334 and 347): the row's `slots` pick the word and its `rejection` names the id. The slot fields in use on these rows are `letters` and `body: { markers, digits: { min, max }, special: true }`; whether a slot can tell `wa` from `wu`, or a zero mantissa from none, is not yet checked, and O3 and O6 need both. `digitlessExpClass` (`src/parse/construction-trace.ts`, line 51) names the classes `exp.landmark`, `exp.zero`, `exp.hyperbole`, `exp.shortfall`. `specialValueMarker` is the id of the two `ruo` rows (`number.reserved.fromEndSpecial`, `number.reserved.discourseFromEnd`); by rule 4 a closing takes a new id only where that message would mislead.

**The pages.** `number-roles.md` (intermediate), *a number as a list label*: on `/x/`, `ro` is a neutral point N, `ra` a corroborating item N, `ru` an independent item N, `re` a cited label. *A number as a shout*: `y+N` N more, `y-N` N short, `y#N` a place cheer; `-n` named call, `-r` resume. `generations.md#generation-counting`: on a rank, an exponent with digits is a generation and the mantissa is which member of that cohort; `e0` names the current generation outright. `special-values.md` line 515: `#0` is *numbered zeroth, still a place in the series*.

**The ledger.** No line yet; the ids run `rulings-numbers-special-values-1` on.

## Decisions settled

None yet.

## Decisions for the user

1. **A rank with a zero mantissa and an exponent with digits (items 11 and 13).** The story has item 13 reject `g#0e-1` by rule 1, and item 11 allow `g#0e0` with the zero-to-the-ones-place reading. Rule 1 needs a page sentence that rules the form out, and the one the item rests on (*Only amounts take the engineering null `±0e-1`*) left `special-values.md` on 2026-12-09 with the engineering null itself (D-94), so no sentence rules `g#0e-1` out. And on a rank an exponent with digits is a generation, not a place (`generations.md#generation-counting`), so neither form reads as zero to a place: both compose as the zeroth member of generation K, `#0` being *numbered zeroth, still a place in the series*. The parser accepts every `g#0eK`.
   - (a) Every `#0eK` stays accepted with the generation reading: `g#0e0` is the zeroth of the current generation and `g#0e-1` the zeroth of the generation above. Both become accept witnesses of `number.exp.zero`, `special-values.md#zero-exponent` gains a sentence that sends a rank's exponent to generations, the hand entry *Ordinal `#0e0`* goes, and item 13 rejects nothing.
   - (b) Only an amount takes a zero mantissa before an exponent with digits: every `#0eK` (`g#0e0`, `g#0e-1`, `g#0e3`, `x#0e1`) is `closed` under a new design decision and rejected, item 11's `g#0e0` with them.
   - (c) The story's letter: `g#0e0` is `allowed` and `g#0e-1` is rejected, with a rule stated for which exponents a zero rank takes.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). A learner who knows the generations page and `#0` reads `g#0e-1` with no new rule, and no page gives a cost for the form; (b) and (c) each add an exception the learner must learn, and (c) has no rule behind where it draws the line.
   **Settled by:** whether a zero-numbered member of a generation is wanted at all (a version 0 one level down, a point 0 under the current point); if it is not, (b) is the one consistent rejection.
