# P5b: rows per page, and the share that fits (question 2)

Written by the orchestrator after the P5b merge, from the unit files `r5-join-relations.md`, `r6-discourse-hooks.md`,
`r7-holder.md` and `r8-numeric-prefixes.md` (each has the detail and repros). Every count is `grammar-rows --check`
on the merged tree: 8 files, 106 rows before, 157 after (expanded), 0 findings; `--lint` 0; `engine-diff --diff` 0;
`sweep --diff` no change.

## Rows per file

| file | before | after: written | after: expanded | `--page` ids named by no row, before → after |
|---|---|---|---|---|
| `join-relations.ts` | 26 | 9 | 27 | join-relations.md: 0 of 29 → 0 of 29 |
| `discourse-hooks.ts` | 26 | 22 | 29 | discourse-hooks.md: anchors no id (its rules cite `hooks.md`) |
| `holder.ts` | 18 | 25 | 25 | holder.md: 23 of 43 → 0 of 43 |
| `every-program.ts` | 28 | 28 | 28 | (solver.md; 12 rules gained `trace`) |
| `numeric-prefixes.ts` | 0 | 40 | 40 | numeric-derivation.md: 2 of 2 → 1 of 2 (`class xFamily:numeric`, never reached by the reader, M5 D7) |
| `say.ts`, `hinge.ts`, `may.ts` | 8 | 8 | 8 | unchanged |

The set rows did what decision 7 asked on join-relations: 20 member rows became 2 (`memberId` names the member rows
`overlay.<member>.<g|h>`, as the parser's ids put the member first). On discourse-hooks, 8 of the 16 hook members come
from one set row; the other 8 stay written out, because their `reach`, `reads.to` or solver set differs by member.

## Share of each page's rules that fits a row

- **join-relations.md:** every rule fits a row; no named function. J1 (`/th/`…`-n`) has no row: the parser accepts it
  (`zazozon than vowurol.` → `th-and.named`), a difference for the sitting (decision 5).
- **discourse-hooks.md:** 29 rows, 25 pure data, 4 resting on kept functions (`hookJob` on 2 rows, `excepted` on 2).
  The left-edge template is stated with the combinators but no engine or check runs it yet; it cannot name the `-n`
  hooks (not in `closed.discourseHook`) or *an act word* (written as turn | stance | polar `yem`), and `reads.to`
  cannot vary by member on a set row.
- **holder.md:** all 43 ids named. The 23 seam-word pairs are named by 3 pair rows (`data` / `noRow`) **derived from the
  holder's own pairs, not probed per pair** (R7, medium): C1 should confirm each against the solver. Kept functions as
  before (`isHolderSeamW`, `orderPair`). Missing: a rules value for *composes through the holder's own pair* (a MAY
  seam over polarity, occasion, binder).
- **numeric-derivation.md** (the word-internal family, question 3): word rules 4 of 4; construction rules 6 of 11 fully,
  5 partly (N8 to N12, N15: their bodies differ only by digit value or put digits after the tail, which `NumberBody`
  cannot state); reservations 5 of 5 as rows (Q1, Q2 closed on D-58, D-57 with `noWord`); 13 `unruled` rows for what
  the parser accepts beyond the page (the 7 open cells, D1 to D5, D9). No row: the solver (drops the number), the
  realizer's and glosser's `NUMERIC_KIND` tables (the 8 body rows carry `reads.label`, unread), the reader's key.

## Fields still missing (for the P5c types edit, or the full plan)

- `NumberBody.digit` (the digit syllables allowed) and an exponent part with its own digits (R8 fields 1, 2).
- `bl` / `gl` in `Letter` (R8); a `note` on an `unruled` row (R8: the seven open cells).
- A slot for *an act word*, a hook slot that takes the `-n` hooks, `reads.to` per member (R6).
- A site for a reservation row with only a note (`rowSite`: R6's H1, H2 are placed on no page).
- A `{member}` template cannot name a second member, so member-against-member `differ` pairs sit on the token or
  left-edge row (R5, R6).
- Done in P5b by the orchestrator: `noWord` (status or ruled row), `WordRule.rejection` optional, `memberId`,
  `NumberBody` / `Slot.body`, the `word` template scope, `Reads.values` (partial record) and `Reads.label`,
  `PairException.in`, `MemberRow.wrap` / `composesWith`, `FrameRef` in `composesWith`, per-form `inShortReply`,
  `Wrap.term`; the check reads a D-id as a row of the `design-decisions.md` table.

## Differences for the sitting (logged, not settled)

- join-relations: J1 above.
- discourse-hooks (R6): a hook before a call parses (`al yazozon zalazun vowurol.`; decision 3 already loosens the page);
  `uor` gives `stackedHookResume`, not the page's `hookDiscourseStack`; a second hook after a clause join reads
  in-clause, while `al el …` at the front gives two discourse links (decision 3 rules on it in P5d).
- holder (R7): D-56's spelling `theyemwar` / `theyemwuzer` (in `design-decisions.md` and `unassigned-reserved.md`)
  uses `theyem`, no holder host, and fails as `resumeUnbound`; the rows use `theyom…`.
- numeric-derivation (R8): M5's D1 to D10 recheck as before, and D11: `/w/`, `/y/`, `bl-`, `gl-` and `x` numeric
  prefixes are words, failing only on placement.
