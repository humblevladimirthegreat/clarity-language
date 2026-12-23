---
{
  "epic": "knowledge-store.md",
  "after": [
    "store-slice"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
`knowledge-store.md#updating`: confirming an entry as a record someone says, the proposed layer, and the admission gate.

## Definition of Done

- Decision 1 of `knowledge-store.md#open-decisions` is built as its User decision says.
- A proposed entry is confirmed by a say record over its `@ id`, read as the permissions state reads a grant ([agent permissions](../../meta/agent-permissions.md)), and the confirmation is withdrawn by the forms that withdraw a grant. A test confirms, withdraws and confirms again, and the sidecar has no status field.
- The proposed layer sits over the confirmed store as `knowledge-store.md#updating` says, and a test drops a bad import batch whole.
- The gate refuses an entry that `sameReadings` finds `same` as a stored one, and flags one whose `commitment` is `denial` for a stored claim; an `unsettled` pair is reported, never refused.
- The gate runs `clashes` and `follows` on the entry's slice: a clash is reported with its core, and an entry that already follows is not stored. Each has a test on the wizard pack.
- `docs/meta/knowledge-store.md` owns confirmation, the proposed layer and the gate.
- `npm run verify -- --changed` passes.
