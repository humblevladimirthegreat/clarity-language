---
{
  "epic": "engine-gap-classes.md",
  "after": [
    "gap-classes-self-answer"
  ],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 1,
  "defer_until": null,
  "areas": [
    "engine"
  ]
}
---
Gives the solver one step that turns a reader detail naming a further member of a role into derived claims, as `engine-gap-classes.md#member-claims` designs it.

**Why `fable`:** it is a solver encoding, and a derived claim that is wrong in a corner gives wrong answers that no check reads.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-16 (`rulings-comparatives-relations`, phase 2): after `zazozon zalazun zal hewem vowurol.` the solver answers `yel zazozon hewem blalazun vowurol.` with *unknown*, though the reader now marks the `/h/` likeness `distribute` (each member to each other member, `relations.md#likeness`); and `zazozon zalazun zal gewem vowurol.` is left `unused shared:distribute`, since row 28 (`Translator.asOne`, `src/interpret/translate.ts`) writes its ordered pairs only for a list with no verb. Extend row 28's pattern to a claim with a verb, for the SHARED `/ɡ/` word and for a claim detail with key `overlay:likeness:h`, `overlay:exchange:h` or `overlay:proxy:h` and `values.role` `distribute`, by `docs/meta/solver.md`'s steps for a new row.
- 2026-12-16 (`rulings-comparatives-relations`, phase 3): after `zazozon abam zahelan vowurol.` the solver answers `zahelan vowurol.` with *unknown*, and after `zazozon vowurol abam vazuvol.` it answers `zazozon vazuvol.` the same, though the reader now marks a same-role word's B a second member of A's role (`same-role-words.md#same-role-words`: *Ahelan walks too*): a claim detail with key `lexReading:sameRole` or `overlay:likeness:cite`, `values.role` `member` and the role's letter in `values.part`, hosting B. Give the solver B's own claim (the clause with B in A's role, or as its verb), a new row by `docs/meta/solver.md`'s steps, its class by what it derives; the matcher's member step (`claimMemberLists`, `src/interpret/steps.ts`) reads only list terms.

## Definition of Done

- A claim detail with `values.role` `member` adds the derived claim `engine-gap-classes.md#member-claims` names: after `zazozon abam zahelan vowurol.` the solver answers `zahelan vowurol.` *yes*, and after `zazozon vowurol abam vazuvol.` it answers `zazozon vazuvol.` *yes* (`node scripts/reading.mjs probe`; both *unknown* today).
- A `distribute` detail adds a derived claim for each ordered pair of members: after `zazozon zalazun zal hewem vowurol.` the solver answers `yel zazozon hewem blalazun vowurol.` *yes* (*unknown* today), and `zazozon zalazun zal gewem vowurol.` leaves no `unused shared:distribute` (`npm run sweep -- --texts shared`).
- Row 28 (`Translator.asOne`, `src/interpret/translate.ts`) is the verbless case of the same step, and its tests pass unchanged.
- The step is a row of the translation table in `docs/meta/solver.md`, added by `solver.md#adding-a-row`, with its class key from `npm run class-row`.
- `npm run sweep -- --diff` shows no key's left, unused or self-answer count rising.
- `npm run engine-diff -- --diff` shows only the solver changes these items name.
- `npm run verify -- --changed` passes.
