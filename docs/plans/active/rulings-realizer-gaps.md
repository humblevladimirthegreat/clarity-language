# rulings-realizer-gaps: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 2 done (C4 and C3); C2, C1 and C5 are left.

Story `rulings-realizer-gaps.md`, of `idea-rulings.md` (**Decisions:** audited). Six entries were open under `docs/meta/realizer.md#gaps` at the story's start; the seventh the story names (`blaerl` after a channel) was already gone. They are E1 to E6 below, in the order of that section at the start.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1a | E1, reach on a role pointer on `-l` (`dwodel`, `zwozel`), ruled on its row | C1 | open |
| D1b | E2, a role pointer that names the event's unsaid part (`zwuzur` with no filler), ruled on its row | C1 | open |
| D1c | E3, a calendar date with a digitless exponent (`groewal`, `g_#e`), ruled on its row | C3 | holds |
| D1d | E4, a rank amount in a channel's offset measure (`thebam blugorum grogel`), ruled on its row | C2 | open |
| D1e | E5, the hostless ability word on `-r` (`hodaxor`), ruled on its row | C4 | holds |
| D1f | E6, a date on PLAN, LIVE or a holder seam's channel (`thagom bl_#22,7`, `thugem bl_#22,7`), ruled on its row | C2 | open |
| D2 | each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in its cluster's commit | C1, C2 | open (C4's and C3's lines are in) |
| D3 | each new reader field has its `interpreter.md` sentence, each new `equal.ts` rule its cited grammar sentence | C1, C2 | open (C4 and C3 added neither) |
| D4 | each move of the round-trip ratchets is one the rulings name, listed in this handoff | C1, C2 | open (C4's moves are under Facts; C3 moved none) |
| D5 | `npm run engine-diff -- --diff` shows only the differences the rulings name | C5 | open |
| D6 | `grammar-rows -- --check`, `unassigned-rows -- --check` pass; `grammar-rows -- --rulings` reads the ledger lines | C5 | open |
| D7 | `npm run round-trip -- --check` passes | C5 | open |
| D8 | `npm run build` clean, each broken stamp confirmed | C5 | open |
| D9 | `npm run verify -- --changed` passes | C5 | open |

## Done items that hold

- D1e: phase 1, C4 (`rulings-realizer-gaps C4: …`); `src/parse/morph-gloss.test.ts` holds the two glosses, the rows `overlay.odam.h` and `overlay.odam.v` hold the witnesses, and the phase's full `verify` passed.
- D1c: phase 2, C3 (`rulings-realizer-gaps C3: …`); the row `number.reserved.dateSpecial` holds twelve reject witnesses, `src/parse/invalid-forms.test.ts` two of them, and the phase's full `verify` passed.

## Closed files

- `src/parse/morph-gloss-labels.ts`
- `src/parse/morph-gloss.test.ts`
- `src/grammar/intention/ability.ts`
- `docs/grammar/beginner/can-and-cant.md`
- `src/grammar/numbers/special-values.ts`
- `docs/grammar/advanced/special-values.md`
- `src/parse/number-body.ts`
- `src/parse/number-body.test.ts`
- `src/parse/enforce-word.ts`

## Clusters left

Every cluster appends its own line to `src/grammar/agent-rulings.tsv`, removes its own entries from `docs/meta/realizer.md` (*Gaps*), lowers the ratchet files under `src/round-trip/` with `npm run round-trip -- --lower`, and regenerates the views (`npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write`, `npm run page-readers -- --write`); those files are shared by tools and by appending, so no leaf takes a cluster. C4 cost about 60k of context with its checks and C3 about 75k, much of it hook text (the first Read in the worktree brings in `AGENTS.md` again, about 20k), so take one cluster a phase. `outline --cluster` sizes C2's six code and page paths at about 45k, before `intention/core.ts`, `interpreter.md` and the tests.

1. **C2, the dated channel** (D1d, D1f, D2, D3, D4). `src/grammar/knowing/core.ts:125-290`, `src/grammar/intention/core.ts` (PLAN's rows), `docs/grammar/intermediate/dated-channel.md:34-236`, `src/interpret/read.ts:225-260` (the date on a channel), `src/parse/enforce-structure.ts:210-250` (the offset rows; line 242 already says a rank number in the `/b/` a channel hosts is no offset), `src/realize/grounds-offset.ts`, `src/realize/frames-stance.ts`, `docs/meta/interpreter.md`, their tests.
2. **C1, role pointers** (D1a, D1b, D2, D3, D4). `src/grammar/roles/parts.ts:108-232`, the role pointer rows of `src/grammar/pronouns/` (find by `pronouns.md#role-pointers`), `docs/grammar/intermediate/role-parts.md:34-62`, `docs/grammar/beginner/pronouns.md` (*role pointers*, *a new one*), `src/interpret/read-terms.ts:30-50`, `src/interpret/equal.ts:520-560`, `src/realize/terms-pronoun.ts:40-125`, `docs/meta/interpreter.md`, their tests.
3. **C5, the story's checks** (D5, D6, D7, D8, D9). What is left of *Gaps* in `docs/meta/realizer.md`, the generated views, the ratchet files; the engine diff, the build with its stamps, the full verify.

## Open files

- `docs/meta/realizer.md`: four entries are left under *Gaps* (E1, E2, E4, E6); each cluster deletes its own bullet. E4's bullet misspells `blugorum` as `blagorum`; it goes with the bullet.
- `src/grammar/agent-rulings.tsv`: each cluster appends one line per ruling (cells: date, plan, target, rule, confidence, marks, reviewed, note; C3's line is the last one, a model).
- `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/variant-ratchet-ok.txt`: each cluster lowers them (see Facts for the variant list).
- `src/parse/invalid-forms.test.ts`: a cluster whose ruling rejects a form adds its rows (`{ invalid, rejection, valid }`) beside the rejection's others; C3's two are after `g_-5e3`.
- `docs/meta/unassigned-reserved.md`, `scripts/lib/test-doc-reads.json`: tool-written; each cluster runs `npm run unassigned-rows -- --write` after a reservation row changes and `npm run test-doc-reads -- --write FILE…` for each test it edits.

## Facts

- The start baseline ran with `--harness`, so the engine-diff record is of the branch's fork from `main` (`809a4e07`). After C4 and C3 the diff holds only `added` entries (10): the new example `zazozon vodaxol. zalazun vodaxor.` (parse, read, solve, realize) and its variants. C3 moved nothing, since no doc example or corpus text held a date with a digitless exponent.
- **C4's ruling (E5).** `-r` on the hostless ability word is the resume it is on a verb. The parser already bound `hodaxor` to an earlier `oda` word; only the gloss changed (`abilityReadingPieces`, `src/parse/morph-gloss-labels.ts`): `hodaxor` is `h-←ABIL-unable-temporary` with or without an earlier one, `vodaxor` `v-←ABIL-…`, `wodaxar` `w-←ABIL-able`. The page teaches it on `/v/` (`zazozon vodaxol. zalazun vodaxor.`), since a verbless second sentence (`zalazun hodaxor.`) trips the learning-order lint as `reading.shortReply`.
- **C3's ruling (E3).** A date, `roe`, takes no digitless exponent, with digits before it or not: the reservation row `number.reserved.dateSpecial` (`src/grammar/numbers/special-values.ts`, open) raises `specialValueMarker` from the free-number site (`enforce-word.ts`), and special-values.md#special-values says *A date, `roe`, takes no digitless exponent, so `groewal` is not a word either.* A date's parsed stem holds the marker `_` with `calendarOrdinal: true`, so a slot's `body.markers` matched it only as `re`; `bodyMatches` (`src/parse/number-body.ts`) now also takes `roe` for a date alone, and `re` still picks a date out with every label. A date with an exponent of digits (`g_#5e3`, `h_#22,7e3`) stays accepted and does not spell (`follow-ups.md`).
- **Ratchet moves so far (D4).** C3 moved none (`round-trip -- --check`: 2434 → 2434). Doc ok list: +1, `can-and-cant.md` `zazozon vodaxol. zalazun vodaxor.` (2433 → 2434). Variant ok list: +6, that example's variants (`vodaxul`, `vodaxal`, `vodaxel` before `vodaxor`; `vodaxer`, `vodaxar`, `vodaxur` after `vodaxol`). No key count moved.
- **The variant ratchet is behind on `main`.** `npm run round-trip -- --variants --lower` also drops 12 `numeric-derivation.md` lines as gone from the corpus (`druewaxazulam` and the like) and reports `joinSeries:u:standalone` as new (1); neither is this story's (`follow-ups.md`, 2026-12-17). Phase 1 put the 12 lines back and kept only its own six, so the diff of `variant-ratchet-ok.txt` holds this story's moves alone; do the same after each `--variants --lower` (take `git show HEAD:` of the file and insert the new lines where the tool placed them). `npm run round-trip -- --check` covers the doc ratchet only.
- **Checks a page edit needs**, beyond the scoped verify: `npm run -s lint:ageben -- PAGE`, `npm run -s grammar-rows -- --prose PAGE`, `npm run -s lint:agent-summaries`, `npm run grammar-rows -- --confirm PAGE#ID` for the stamp, and `npm run page-readers -- --write` when verify says a read-by block is stale.
- Probes at the start (`npm run realize -- view`), for the entries still open:
  - E1: `zazozon dugedel vayebel. zahelan dwodel vayebel.` and the same with `dwudel` both realize as `zahelan dugedel vayebel.` (trip `ok`): the view holds `reach` `o` or `u` on the `-l` pointer, and the realizer writes the copied noun. After a name (`zazozon vowurol. zwuzel veruvol.`) the trip is `gap:noRule slot:newMember: a new one after a name` (`pronounLeaf`, `terms-pronoun.ts:113`). The glosses are `d-←episode-patient.same.new` and `d-←role-patient.same.new`.
  - E2: `dugedel vayebel. zwuzur veruvol.` reads the pointer with the verb (`eye`) as its antecedent, `values` `{ending: r, part: z, pointer: u, reach: u}`; `zwudur` there does not read (the `/d/` part is filled); `zayeber` has `bind: content` and the same antecedent. `equal.ts:553` keeps a pointer's reach only when it is not `u`.
  - E4: `zazozon thebam blugorum grogel vowurol.` parses, glosses `[th-REPORTED | [bl-hour | g-3rd]]` and round-trips; the view holds the measure as a thing with a number adjective, not as an offset.
  - E6: `zazozon thagom bl_#22,7 vowurol.` and `zazozon thugem bl_#22,7 vowurol.` both round-trip; the LIVE view (and MEMORY's, REPORTED's) holds the date as a claim detail (`adverb`, `lexReading:number`), PLAN's view holds it only as the frame's hosted number. The rows of `knowing/core.ts` hold both as plain accept witnesses (lines 152 and 168), so a ruling that rejects the date on LIVE moves a witness from accept to reject.

## Decisions settled

- **E5, the hostless ability word on `-r`** (phase 1, C4): `rule-covers`, medium, flagged; ledger line `overlay.odam.h`. can-and-cant.md#ability-fallback says to write `oda` *with the same `x`, vowel, and ending as a verb*, and a verb with the ability vowel takes `-r` as a resume, which the parser already resolved. Not taken: no reading for `-r`.
- **E3, a calendar date with a digitless exponent** (phase 2, C3): `no-reading`, low, flagged; ledger line `number.reserved.dateSpecial`. The page names three markers for the six special values and no page reads `roe` with a digitless exponent; no doc example held one (`find.mjs --count`: 0 of 102 date words), so nothing was rewritten. Low with nothing in the repo to settle it, so no researcher ran and the reservation, open, is the option cheapest to reverse. Not taken: a reading (the last day, a far date), which no taught rule gives.

The four rulings left are the owner's under the audited-runs rules, each a line of `src/grammar/agent-rulings.tsv`; none meets a blocking test as written. The classes expected, to confirm when each cluster reads its row and page:

- E1 (low): `rule-covers` (role-parts.md#reach says role pointers take reach, so `zwozel` keeps it) or a `same` pair with `zwuzel`; flagged.
- E2 (medium): `rule-covers`, a reader view value; no page change expected.
- E4 (low): `rule-covers` (*the third hour*) or `no-reading`; flagged.
- E6 (medium): `rule-covers` for PLAN; `page-wins` or `loosen-page` for LIVE.
