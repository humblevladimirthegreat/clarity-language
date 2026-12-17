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

## Open decisions

1. **How many fragments take a mark.** There are 9,056 fragment spans on the grammar pages (6,450 in prose, 2,606 in agent summaries). Only 633 resolve by their section's sets, so about 8,400 would take a hand mark. Decision 2 of `forms-from-rows.md` chose (a) before the count was taken. Its *Settled by* line said a count in the thousands would favour (b). Of the 8,423 unresolved, 5,446 spell exactly one form of any set, and 1,644 spell no set member at all (`bl-` 538, `gl-`, `the`).
   - (a) Keep decision 2 (a) as written: widen a section's sets (rows' `endings` and `letters` fields), resolve a fragment that spells one form of any set when its section's sets hold none, and mark every other fragment, `<!-- form: none -->` included. That is about 3,000 marks.
   - (b) Switch to decision 2 (b): every fragment becomes a reference to its set and job, and the site renders the spelling. A script writes the references from the resolution, and a person handles only the fragments it cannot resolve.
   - (c) As (a), but a fragment that spells no set member takes no mark, since no forms retie can move it. That is about 1,300 marks, and the retie's dry run lists each fragment resolved by the any-set fallback as `review`.

   **Class:** blocking, Process.
   **Recommendation (medium):** (c). Pages stay readable in source, as decision 2 wanted, and the build still fails an unmarked fragment that names a form ambiguously. Hand marks drop to the cases where the set is truly in doubt. (b) is safer against staleness but changes how every page that names an ending is written.

   **User decision (2026-12-17):** Neither (a) nor (c): every fragment is tagged, decision 3 of forms-from-rows.md#open-decisions. Each fragment keeps its spelling and carries a tag naming its set and job; this story's mode respells a fragment by its tag and lists an untagged one as review. The tagger, the hand tags, the page migration and the build check move to story forms-fragment-tags. The Definition of Done is rewritten from D4 on (D1 to D3 unchanged), so redo the work map from it.

2. **The trial cannot build clean.** Every set whose trade reaches the engines is an overlay set. An overlay's sense form starts with its host root and ends in a graded ending, so any trade of two members either breaks the hosted-overlay check or swaps endings that the grammar grades. Three trials respelled everything correctly and failed only on those checks.
   - (a) Close D6 on the trials as run. The mode's output broke nothing, and retie.md now states the failures as the trade's own.
   - (b) Move D6 to after story `forms-word-grammar`, when a trade of a non-overlay set reaches the engines, and land the rest now.
   - (c) Run a fourth trial with the hand edits the trade needs (grades, flashcard order, learning-order rewrites) until the build passes.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). The trial was meant to prove the mode, and it did. (c) would test the design of a trade rather than the retie, and (b) holds a finished story open.

   **User decision (2026-12-17):** (a) Close D6 on the trials as run. The mode's output broke nothing, and retie.md now states the failures as the trade's own.
