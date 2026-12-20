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

## Open decisions

1. **The trial has no set the engines can judge.** D2 asks for a trade of two members of a set that sequence tags name, judged on the engines. The oracle (`engine-diff --forms`) refuses each such set today: the role letters by their pin, the `form.*` part tables as undrilled, the word endings because the drill finds their trades broken.
   - (a) Move D2 to a new story after `forms-drill-follow-ups-2026-12-20`, which makes the ending set row-driven: it trades `concrete` and `named` (both carry sequence tags with the plural) and judges them with the oracle. The next phase writes that story, takes D2 out of this one, and lands D1 and D3 to D6.
   - (b) Run the trial now on the role letters `b` and `g` (the `bl-` and `gl-` sequence tags): `retie-docs --forms --write` and the build in a scratch worktree, the engines judged only as far as they go, each difference reported as the trade's or the parser's.
   - (c) Run two trials now: the role letters for the retie of sequence tags and the build, and a row-driven set that tags name (such as `parser.JOIN_SERIES`) for the engines' judgement.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). Only a set the oracle builds shows the engines read a respelled page as the original, and the ending set is the one sequence-tag set a story already in the backlog makes buildable; the check and the notes land now, so writers get the build's message without waiting. (b) cannot show the engines' half, since the parser still reads some role letters by letter, and (c) proves the two halves on different sets.

   **User decision (2026-12-20):** (a). Only a set the oracle builds shows the engines read a respelled page as the original, and the ending set is the one sequence-tag set a story already in the backlog makes buildable; the check and the notes land now, so writers get the build's message without waiting. (b) cannot show the engines' half, since the parser still reads some role letters by letter, and (c) proves the two halves on different sets.
