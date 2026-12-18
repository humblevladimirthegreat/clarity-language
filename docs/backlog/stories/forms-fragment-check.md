---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-fragment-hand-tags"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "language",
    "tooling"
  ]
}
---
The build check on fragment tags, as `forms-from-rows.md#fragments` designs it (decision 3 of `forms-from-rows.md#open-decisions`), turned on last, once story `forms-fragment-hand-tags` leaves every fragment on the grammar pages tagged; a trial retie that proves the tags carry a trade of two members; and the notes that teach writers the tag and the tagger.

## Definition of Done

- The build fails a fragment with no tag, a tag that names no member of the inventory, and a fragment whose letters differ from its tag's member's spelling, and its message for an untagged fragment names the tagger and the candidate tags; a test covers each.
- A trial in a scratch worktree trades two members of a set that tagged fragments on the pages name and runs `npm run retie-docs -- --forms MAP --write`. Under the traded inventory, the engines read every respelled doc example and row witness as the original reads under the default, and the build fails only on checks of the trade itself, each named in the phase report; nothing of it is merged.
- [Retie-safe writing](../../meta/grammar-docs.md#retie-safe-writing) states the fragment rule, the tag and the tagger, and the paragraph above it names the tag beside the comments a retie reads.
- `AGENTS.md` names the tagger where it lists what is never done by hand.
- `npm run build` is clean.
- `npm run verify -- --changed` passes.
