# simplify-clause-words-grammar

**Status:** IN PROGRESS, 2026-12-11, phase 1 preflight. *Decided by agent:* none.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 `role-parts.md#content-of-the-event` states what each quality pointer reads, no skip list | C2 | open |
| D2 hostless `gorel` with no earlier noun checked; hostless `gorem` reads the same there | C1 | checked (see Facts); teaching open |
| D3 hostless `gorem` parses through the parser rule and its row with its key | C1 | open |
| D4 `label-reach.md#identity-endings` and `predication.md#identity` teach it; `unassigned-reserved.md` entry leaves open | C1, C4 | open |
| D5 conversation-length cross-link to ability | C3 | open |
| D6 `npm test` for the parser files | C1 | open |
| D7 `npm run verify -- --changed` | every cluster | open |
| D8 `npm run build` clean | phase end | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1 hostless `gorem`** (D2, D3, D4, D6): `src/grammar/predication/core.ts` (identity rows, 95-240), `src/parse/enforce-word.ts` (`enforceLooseIdentity`, 230-236), `src/parse/enforce.ts` (its call, 136), `src/parse/invalid-forms.test.ts` (row at 102), `src/grammar/ids.generated.ts` (regenerated), `docs/grammar/intermediate/label-reach.md` (104-171 and practice 172-325), `docs/grammar/beginner/predication.md` (221-306, generated rows block only). ~16k.
2. **C2 pointer reads** (D1): `docs/grammar/intermediate/role-parts.md` (agent summary 169, lines 256 and 290). ~6k.
3. **C3 bid cross-link** (D5): `docs/grammar/intermediate/conversation-length.md` (28-108). ~3k.
4. **C4 meta, one commit at the story's end** (D4): `docs/meta/unassigned-reserved.md` (`npm run unassigned-rows -- --write`, the predication block at 169-171), and `docs/meta/design-decisions.md` only if an edit turns out needed (none found while mapping).

## Open files

None.

## Facts

- Probe (2026-12-11): `zalazun gorel.`, `zodozel gorel.` and `zalazun danal gorel varuyol.` with no earlier noun of that kind all parse; `reading.mjs` reads hostless `gorel` as the identity overlay only (`overlay:identity:g`), with no antecedent link, in a passage or alone. No page states another reading for the no-antecedent case.
- `gorem` is no overlay: the ordinary root `ore` on `-m`, gloss `g-same`, read as `slot:adj`. Today `zalazun gorem.` and `zalazun danal gorem varuyol.` fail with `looseIdentityNoLabel` (row `reserved.looseIdentityNoLabel`, site `enforceLooseIdentity`).
- `label-reach.md` practice line ~303 uses `zahelan gorem.` as an error to fix (`<!-- lint: error -->`); it must change once the form parses.
- The `h` / `th` pointer code (`bindContentPointer`, `src/parse/resolve.ts`) reads the clause's `/h/` or `/th/` filler; the skip lists are wording only, so C2 changes no code.
- Reading order: `can-and-cant.md` (beginner) comes before `conversation-length.md`; `predication.md` (beginner) before `label-reach.md` (intermediate).

## Decisions settled

- **No-antecedent case** (autonomous, following the user's epic decision 2): a hostless `gorel` with no earlier noun of that kind parses and links to nothing; a hostless `gorem` gets the same, with no extra rule.
- **Where hostless `gorem` is taught** (autonomous, pages in line, high): `gorem` enters at `label-reach.md`, so the teaching and examples go on `label-reach.md#identity-endings`, which points back to `predication.md#identity`'s hostless `gorel`; the beginner page gains no `gorem` (only its generated rows block may change).
