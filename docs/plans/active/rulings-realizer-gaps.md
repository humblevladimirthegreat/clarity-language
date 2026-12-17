# rulings-realizer-gaps: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight: the map, no edit yet).

Story `rulings-realizer-gaps.md`, of `idea-rulings.md` (**Decisions:** audited). Six entries were open under `docs/meta/realizer.md#gaps` at the story's start; the seventh the story names (`blaerl` after a channel) was already gone. They are E1 to E6 below, in the order of that section.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1a | E1, reach on a role pointer on `-l` (`dwodel`, `zwozel`), ruled on its row | C1 | open |
| D1b | E2, a role pointer that names the event's unsaid part (`zwuzur` with no filler), ruled on its row | C1 | open |
| D1c | E3, a calendar date with a digitless exponent (`groewal`, `g_#e`), ruled on its row | C3 | open |
| D1d | E4, a rank amount in a channel's offset measure (`thebam blugorum grogel`), ruled on its row | C2 | open |
| D1e | E5, the hostless ability word on `-r` (`hodaxor`), ruled on its row | C4 | open |
| D1f | E6, a date on PLAN, LIVE or a holder seam's channel (`thagom bl_#22,7`, `thugem bl_#22,7`), ruled on its row | C2 | open |
| D2 | each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in its cluster's commit | C1, C2, C3, C4 | open |
| D3 | each new reader field has its `interpreter.md` sentence, each new `equal.ts` rule its cited grammar sentence | C1, C2 | open |
| D4 | each move of the round-trip ratchets is one the rulings name, listed in this handoff | C1, C2, C3, C4 | open |
| D5 | `npm run engine-diff -- --diff` shows only the differences the rulings name | C5 | open |
| D6 | `grammar-rows -- --check`, `unassigned-rows -- --check` pass; `grammar-rows -- --rulings` reads the ledger lines | C5 | open |
| D7 | `npm run round-trip -- --check` passes | C5 | open |
| D8 | `npm run build` clean, each broken stamp confirmed | C5 | open |
| D9 | `npm run verify -- --changed` passes | C5 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

Every cluster appends its own line to `src/grammar/agent-rulings.tsv`, removes its own entries from `docs/meta/realizer.md` (*Gaps*, lines 105-115), lowers the ratchet files under `src/round-trip/` with `npm run round-trip -- --lower`, and regenerates the views (`npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write`); those files are shared by tools and by appending, so no leaf takes a cluster. Order: the two small ones first, then the two that may add a reader field.

1. **C4, the hostless ability word on `-r`** (D1e, D2, D4). `src/grammar/intention/ability.ts:60-140` (rows `overlay.odam.h` and the ability rows), `docs/grammar/beginner/can-and-cant.md:207-309`, `src/parse/morph-gloss-labels.ts:535-550` (the gloss of `hodaxor`), `src/realize/frames-ability.ts`, their tests.
2. **C3, a calendar date with a digitless exponent** (D1c, D2, D4). `src/grammar/numbers/special-values.ts`, `docs/grammar/advanced/special-values.md`, `src/parse/number-body.ts`, the number enforcement that rejects `#-` with a digitless exponent (find it by that rejection's id), `docs/meta/unassigned-reserved.md` (generated), their tests.
3. **C2, the dated channel** (D1d, D1f, D2, D3, D4). `src/grammar/knowing/core.ts:125-290`, `src/grammar/intention/core.ts` (PLAN's rows), `docs/grammar/intermediate/dated-channel.md:34-236`, `src/interpret/read.ts:225-260` (the date on a channel), `src/parse/enforce-structure.ts:210-250` (the offset rows), `src/realize/grounds-offset.ts`, `src/realize/frames-stance.ts`, `docs/meta/interpreter.md`, their tests.
4. **C1, role pointers** (D1a, D1b, D2, D3, D4). `src/grammar/roles/parts.ts:108-232`, the role pointer rows of `src/grammar/pronouns/` (find by `pronouns.md#role-pointers`), `docs/grammar/intermediate/role-parts.md:34-62`, `docs/grammar/beginner/pronouns.md` (*role pointers*, *a new one*), `src/interpret/read-terms.ts:30-50`, `src/interpret/equal.ts:520-560`, `src/realize/terms-pronoun.ts:40-125`, `docs/meta/interpreter.md`, their tests.
5. **C5, the story's checks** (D5, D6, D7, D8, D9). `docs/meta/realizer.md:105-115` (what is left of *Gaps*), the generated views, the ratchet files; the engine diff, the build with its stamps, the full verify.

## Open files

None.

## Facts

- The start baseline ran with `--harness`, so the engine-diff record is of the branch's fork from `main`.
- Probes at the start (`npm run realize -- view`):
  - E1: `zazozon dugedel vayebel. zahelan dwodel vayebel.` and the same with `dwudel` both realize as `zahelan dugedel vayebel.` (trip `ok`): the view holds `reach` `o` or `u` on the `-l` pointer, and the realizer writes the copied noun. After a name (`zazozon vowurol. zwuzel veruvol.`) the trip is `gap:noRule slot:newMember: a new one after a name`.
  - E2: `dugedel vayebel. zwuzur veruvol.` reads the pointer with the verb (`eye`) as its antecedent, `values` `{ending: r, part: z, pointer: u, reach: u}`; `zwudur` there does not read (the `/d/` part is filled); `zayeber` has `bind: content` and the same antecedent.
  - E3: `zazozon groewal vayebel.` parses with the gloss `g-_#.spelled` and the view number `_#e`; the realizer's gloss `g-_#e` does not spell. `h_#22,7e` parses, glosses `h-_#22,7` (the exponent dropped) and its view number `_#22,7e` does not spell.
  - E4: the entry's `blagorum` is a misspelling of `blugorum` (hour). `zazozon thebam blugorum grogel vowurol.` parses, glosses `[th-REPORTED | [bl-hour | g-3rd]]` and round-trips; the view holds the measure as a thing with a number adjective, not as an offset.
  - E5: `zazozon hodaxor.` glosses `h-ABIL-unable-temporary`, the same as `hodaxol`, so its realization is `hodaxol` and the trip is `different` at `frames.0.values.ending`; `hodaxom` glosses `…-temporary.abstract` and round-trips.
  - E6: `zazozon thagom bl_#22,7 vowurol.` and `zazozon thugem bl_#22,7 vowurol.` both round-trip; the LIVE view (and MEMORY's, REPORTED's) holds the date as a claim detail (`adverb`, `lexReading:number`), PLAN's view holds it only as the frame's hosted number.

## Decisions settled

None yet. The six rulings are the owner's under the audited-runs rules, each a line of `src/grammar/agent-rulings.tsv`; none meets a blocking test as written. The classes expected, to confirm when each cluster reads its row and page:

- E1 (low): `rule-covers` (role-parts.md#reach says role pointers take reach, so `zwozel` keeps it) or a `same` pair with `zwuzel`; flagged.
- E2 (medium): `rule-covers`, a reader view value; no page change expected.
- E3 (low): `page-wins` or `no-reading`, a reservation row beside `#-` with a digitless exponent; flagged.
- E4 (low): `rule-covers` (*the third hour*) or `no-reading`; flagged.
- E5 (low): `rule-covers` (a plain ending, the gloss marked) or `no-reading`; flagged.
- E6 (medium): `rule-covers` for PLAN; `page-wins` or `loosen-page` for LIVE.
