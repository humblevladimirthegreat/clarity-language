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
The build check on fragment tags, as `forms-from-rows.md#fragments` designs it (decisions 3 and 6 of `forms-from-rows.md#open-decisions`), turned on last, once story `forms-fragment-hand-tags` leaves every fragment on the grammar pages tagged; a trial retie that proves the tags carry a trade of two members; and the notes that teach writers the tag, the sequence tag and the tagger.

The check starts from `fragmentIssues` in `src/forms/fragments.ts`. It judges a page by its path, as the tagger does (`grammarFile(page) === file` in `tagFragments`, `scripts/forms.ts`): a Claritish lesson or a cheat sheet that shares a stage page's name (`claritish/feelings.md`) takes none of that page's sets. The follow-up of 2026-12-19 (`forms-fragment-tags`, phase 1) in `docs/backlog/follow-ups.md` names `judgedSets`, `fragmentIssues` and `reportFragments` (`scripts/lint-ageben-docs.ts`); this story settles it for the check.

## Definition of Done

- The build fails a fragment with no tag, a tag that names no member of the inventory, a fragment whose letters differ from its tag's member's spelling, and a sequence tag whose parts' joined spelling differs from the fragment's letters. Its message for an untagged fragment names the tagger and the candidate tags. A test covers each.
- A trial in a scratch worktree trades two members of a set that tagged fragments on the pages name, sequence tags among them (such as `form.roleLetter`, which `bl-` names), and runs `npm run retie-docs -- --forms MAP --write`. Under the traded inventory, the engines read every respelled doc example and row witness as the original reads under the default, and the build fails only on checks of the trade itself, each named in the phase report; nothing of it is merged.
- [Retie-safe writing](../../meta/grammar-docs.md#retie-safe-writing) states the fragment rule, the tag, the sequence tag, the tagger and its `--apply`, and the paragraph above it names the tag beside the comments a retie reads.
- `AGENTS.md` names the tagger where it lists what is never done by hand.
- `npm run build` is clean.
- `npm run verify -- --changed` passes.
