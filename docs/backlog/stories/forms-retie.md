---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-inventories"
  ],
  "related": [
    "forms-fragment-tags"
  ],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "tooling"
  ]
}
---
One command respells a closed form everywhere, as designed in `forms-from-rows.md#retie`, with fragments respelled by their tags as `forms-from-rows.md#fragments` designs them (decision 3 of `forms-from-rows.md#open-decisions`). Story `forms-fragment-tags` writes the tags on the pages and turns on their build check; this story reads them, and changes no grammar page.

Print `npm run -s procedure -- retie retie` first: the closed-form mode keeps the lexicon retie's dry run, its `blocking`, `warning` and `review` lines and its skip markers. The mode respells with the respeller of story `forms-drill`, by parse, so it needs no table of old and new strings beyond the two inventories.

Prove the mode on a trial the story then discards: trade two members of one set in a scratch worktree, run the mode, and check that the build passes there. No page carries a tag yet, so the trial shows whole words respelled and the untagged fragments listed.

## Definition of Done

- `npm run forms -- --map REV` writes the map between the inventories of `REV` and of the tree.
- `npm run retie-docs -- --forms MAP` respells row witnesses, grammar pages, data files that spell a form, and tests, with a dry run that prints its `blocking`, `warning` and `review` lines before `--write`.
- The handoff holds the count of fragment spans on the grammar pages, and how many resolve by their section's sets with no mark.
- A fragment tagged as `forms-from-rows.md#fragments` says is respelled as its tag's member under the map, and one tagged `none` is left as it is; a test covers a tagged span in prose, in a table cell, in a heading and in an agent summary.
- An untagged fragment that spells a moved member is left as it is and printed as a `review` line of the dry run.
- A trial in a scratch worktree trades two members of one set, runs the mode with `--write`, and builds clean; its result is in the phase report and nothing of it is merged.
- [Retie](../../meta/procedures/retie.md) states the closed-form mode and its limits, fragments respelled by their tags among them, in place of the line that closed grammar makes no map.
- `AGENTS.md` names the `forms` command where it lists what is never done by hand.
- `npm run build` is clean.
- `npm run verify -- --changed` passes.
