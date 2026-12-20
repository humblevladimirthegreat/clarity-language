---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-drill-follow-ups-2026-12-20",
    "forms-fragment-check"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling"
  ]
}
---
Split from `forms-fragment-check` on 2026-12-20, by the user's decision 1 of that story (*the trial has no set the engines can judge*): the trial retie that proves fragment tags carry a trade of two members, once story `forms-drill-follow-ups-2026-12-20` makes the word-ending set one the oracle builds.

The tags and the build check are `forms-from-rows.md#fragments` (decisions 3 and 6 of `forms-from-rows.md#open-decisions`), which `forms-fragment-hand-tags` and `forms-fragment-check` landed. A trial needs a set that sequence tags name and that `npm run engine-diff -- --forms FILE` builds. On 2026-12-20 none was: `form.roleLetter` is refused by its pin in `data/design-search-pins.json`, the `form.*` part tables are undrilled, and the word endings' trades were broken. The ending set (`parser.WORD_ENDING_CONSTRUCTIONS`) is the one such set a story makes buildable: its sequence tags pair `concrete`, `named` and `resume` with `form.pluralMark.plural`.

The trial runs in a scratch worktree (`git worktree add --detach tmp/scratch/trial HEAD`, with a `node_modules` symlink): the trade in the set's form table under `src/grammar/forms/`, committed there, `npm run forms -- --map HEAD~1`, `npm run retie-docs -- --forms <map> --write`, `npm run build`, and `npm run engine-diff -- --forms FILE` for the engines. The worktree is removed after; nothing of it is merged. The follow-ups of 2026-12-20 from `forms-fragment-hand-tags` in `docs/backlog/follow-ups.md` list tags that name the wrong one of two members spelled alike; a fragment the trial respells wrongly for that reason is named as such, not counted against the tags.

## Definition of Done

- A trial in a scratch worktree trades `concrete` and `named` of `parser.WORD_ENDING_CONSTRUCTIONS` (both carry sequence tags with the plural) and runs `npm run retie-docs -- --forms MAP --write`. Under the traded inventory, the engines read every respelled doc example and row witness as the original reads under the default (`npm run engine-diff -- --forms FILE`), and the build fails only on checks of the trade itself, each named in the phase report; nothing of it is merged.
