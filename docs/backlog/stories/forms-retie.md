---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-inventories"
  ],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null,
  "areas": [
    "language",
    "tooling"
  ]
}
---
One command respells a closed form everywhere, as designed in `forms-from-rows.md#retie` and `forms-from-rows.md#fragments` (decision 2 of `forms-from-rows.md#open-decisions`).

Print `npm run -s procedure -- retie retie` first: the closed-form mode keeps the lexicon retie's dry run, its `blocking`, `warning` and `review` lines and its skip markers. The mode respells with the respeller of story `forms-drill`, by parse, so it needs no table of old and new strings beyond the two inventories.

Fragments come in three steps, in order: count them, resolve what the section's sets decide, mark the rest. Count before touching a page, and put the counts in the handoff. The page migration is the marks alone: no spelling on any page changes in this story. Prove the mode on a trial the story then discards: trade two members of one set in a scratch worktree, run the mode, and check that the build passes there.

## Definition of Done

- `npm run forms -- --map REV` writes the map between the inventories of `REV` and of the tree.
- `npm run retie-docs -- --forms MAP` respells row witnesses, grammar pages, data files that spell a form, and tests, with a dry run that prints its `blocking`, `warning` and `review` lines before `--write`.
- The handoff holds the count of fragment spans on the grammar pages, and how many resolve by their section's sets with no mark.
- A fragment that is a member of exactly one of its section's sets is respelled as that member.
- A fragment that fits two of its section's sets or none carries a mark, an HTML comment after the span naming its set and job, and the build fails an unmarked fragment that does not resolve.
- Every fragment on the grammar pages resolves or is marked, and no page's rendered text changes.
- A trial in a scratch worktree trades two members of one set, runs the mode with `--write`, and builds clean; its result is in the phase report and nothing of it is merged.
- [Retie](../../meta/procedures/retie.md) states the closed-form mode and its limits in place of the line that closed grammar makes no map, and [retie-safe writing](../../meta/grammar-docs.md#retie-safe-writing) states the fragment rule and the mark.
- `AGENTS.md` names the `forms` command where it lists what is never done by hand.
- `npm run build` is clean.
- `npm run verify -- --changed` passes.
