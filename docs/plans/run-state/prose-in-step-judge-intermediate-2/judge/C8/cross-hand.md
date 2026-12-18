# Cross-hand edits (leaf C8, evidentiality.md)

## `src/grammar/knowing/may.ts`, row `overlay.may.th`

Goes with the `cross.tsv` cite on this row (`evidentiality.md#evidence-clause`, "MAY is part of the claim and keeps text order."). Checked in this worktree with the cite applied: `grammar-rows --check src/grammar/knowing/may.ts` gives 0 findings, and then reverted.

1. A `differ` pair, appended to the row's `differ` list (it proves MAY keeps text order with a sake on the clause, where a channel commutes):

   ```ts
        // MAY keeps text order with a sake on the clause, where a channel commutes (evidentiality.md#evidence-clause)
        ["zalazun vezuyol th{member} thawetham.", "zalazun vezuyol thawetham th{member}."],
   ```

2. A `noTeaching` reason, since `#evidence-clause` shows no MAY example (placed after `cite`, before `accept`):

   ```ts
      noTeaching: {
        "evidentiality.md#evidence-clause": "The section names MAY only to set it apart from a channel, with no example of MAY; MAY's examples stand at knowing.md#may.",
      },
   ```

The `differ` pair changes the row hash, so `knowing.md#follow-up-endings-may` (the row's block) needs a confirm. It is listed in `confirm.txt`.
