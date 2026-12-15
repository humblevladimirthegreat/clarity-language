---
{
  "epic": "idea-rulings.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Settle the two kinds of clause list the solver still leaves: a group as one option of an *or* list or one item of a denial, and `xual` / `xuel` / `-r` with clause items. From the idea `clause-list-gaps.md` (2026-12-14), split from `clause-set-join-rows.md`, which gave the solver row 62 for set joins between clauses.

**Design authority:** `joins.md#clause-joins`, `scope-islands.md#clause-groups`, `set-joins.md`; `docs/meta/solver.md#adding-a-row`; `clauseList` in `src/interpret/translate-links.ts`; `docs/meta/unassigned-reserved.md`.

**Why `xhigh`:** the owner settles rulings that land on grammar rows with their parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, which an audited epic leaves to it. It also adds a predicate to the solver's encoding.

## Items

Both reach the solver with no row today (`noRow clauseJoin` in `npm run sweep`).

1. **A group as one option of an *or* list, or as one item of a denial.** The grammar teaches it: `zazozon vowurol xel { zalazun veruvol xal zahelan vezuvel }.` (*Either Azozon walks, or Alazun runs and Ahelan sleeps*), `zalazun veruvol xal zahelan vezuvel xel zazozon vowurol.`, and `zazozon vehohel xan zalazun vowurol xel zahelan veruvol.` (*(A and then B) or C*). Row 8's *or* list joins each item on one term (`fits(i(Id, K), P)`), and a group has none. Ruling: the idea's recommendation (a, low, so *flagged*): a group item gets a term the *or* bounds can join on, a new predicate `grp(Id, K)`, held when every member of the group holds (and, for a sequence, its `then` steps). It adds to `RESERVED` and keeps row 8's join unchanged; under an audited epic it is a review-later solver row, so a ledger line. The option not taken: expand the *or* list into one choice per group, with the group's members tied to it. The sweep had three such texts on 2026-12-14.
2. **`xual`, `xuel` and `-r` with clause items** (`zazozon vowurol xual zalazun veruvol.`, `… xuel …`, `… xar …`). The parser accepts them, the gloss reads *everything but* / *anything but* / *something*, and no page states what they claim between clauses; `sequenceSeries` already says *everything but* and *anything but* "have no clause job". Ruling: the idea's recommendation (a, medium), `no-reading` (settling rule 3): reserve them, *open* (no natural reading yet), as the sequence `-n` forms are: a parser rejection, a reservation row with its reject witness, and a grammar sentence. A learner has `xel` and `xael` for the clause choices that come up. Breakage: the idea found no doc example joining clauses with them; `node scripts/find.mjs --word 'role=x,raw=xual|xuel|xar' --count` matches 14, each a lone citation or a phrase or verb join, and the owner confirms none joins two clauses before the rejection lands.

## Definition of Done

- The solver reads a group as an option of an *or* list and as an item of a denial through `grp(Id, K)`: `npm run sweep -- --diff` no longer lists item 1's three sentences as `noRow clauseJoin`, and the row's fixture asks a question of each; the ruling is a ledger line.
- `xual`, `xuel` and `-r` joining two clauses are reject witnesses of an `open` reservation row, rendered into `unassigned-reserved.md`, and `joins.md#clause-joins` says they join no clauses.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
