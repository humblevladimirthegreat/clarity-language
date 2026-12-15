---
{
  "epic": "grammar-rulings.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 4,
  "defer_until": null
}
---
The roles and intention settled on their rows: each item of `grammar-rulings.md#roles-intention` by the rule it names, worked as `grammar-rulings.md#how` says, with decisions 6, 7 and 9 of `grammar-rulings.md#decisions` built as settled.

**Why `xhigh`:** item 7 encodes a reading in the solver to match the verb's ability, and decision 9 changes which sentences count as turns for every pointer.

Save an `engine-diff` record before the first change. Measure each rejection's doc examples with `node scripts/find.mjs … --count` before the parser change and rewrite with `--from REV` after it.

## Definition of Done

- Every item's repro line ran first, batched per tool, and the handoff records each item found already settled with the output that shows it.
- Item 1 (rule 1): `zodozwuzeduyol vezuvel.` is rejected, a reject witness of the row citing `roles.md#role-compounds`.
- Item 2 (rule 3): the retired role words of `design-decisions.md#hooked-parts-and-the-result` are a reservation with `noSpelling`, and the hand entry is generated.
- Item 3 (rule 6): `ywozebebun.` reads as calling the doctor, not a name.
- Item 5 (rule 3): `reserved.roleNonPart` is `closed` with § *Kind indefinites* as its decision.
- Item 7 (rules 6 and 7): `zalazun gwuzaruyoxam.` gets the ability reading, encoded as the verb's ability is, with a `same` pair.
- Item 9 (Page): `pointerOtherState` and `pointerOtherExtent` are on a row cited on `role-parts.md`'s sentence, with a `site`, and have a status.
- Item 10 (Page): `zwavowurel` is a witness of a row: cited if `roles.md` states the rule, else `open` with its note.
- Decision 6 (`grammar-rulings.md#decisions`) is built: `zazozon vodaxol.` and `zazozon hodaxol.` are a `same` pair, and the hostless `oda` on every other letter is rejected.
- Decision 7 (`grammar-rulings.md#decisions`) is built: a time-offset `/b/` on WANT is accepted and `stance-bars.md#who-sets-the-bar` names the exception.
- Decision 9 (`grammar-rulings.md#decisions`) is built: `dwuyer` after a plain statement points to it.
- `npm run grammar-rows -- --check` passes for `src/grammar/roles/` and `src/grammar/intention/`, and `npm run unassigned-rows -- --write` leaves no diff.
- Each section whose rows changed has its stamp confirmed with `npm run grammar-rows -- --confirm`.
- `node scripts/find.mjs --from REV`, `REV` the commit before the first parser change, lists no broken doc example.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the changes of the items settled.
- The phase report names, for each item, the rule that settled it, or that it was already settled.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
