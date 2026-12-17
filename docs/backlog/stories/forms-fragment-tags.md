---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-retie",
    "forms-word-grammar"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "areas": [
    "language",
    "tooling"
  ]
}
---
Every fragment on the grammar pages carries a tag naming its set and job, as `forms-from-rows.md#fragments` designs it (decision 3 of `forms-from-rows.md#open-decisions`), and the build fails a fragment whose tag is missing or disagrees with its spelling. Story `forms-retie` left the fragment finder in `src/forms/fragments.ts` and its report, `npx --no-install tsx scripts/lint-ageben-docs.ts --fragments`; the epic's section holds its counts.

Work in this order, so that no step breaks the build:

1. Every tool that reads grammar pages learns the tag before any page carries one.
2. The tagger runs with `--write` as a commit of its own ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)).
3. What the tagger leaves is tagged by hand, by leaves that each take a group of pages sharing no file.
4. The build check is turned on last.

Effort is `xhigh` because a hand tag that names the wrong one of two members spelled alike passes every check until the two move apart.

## Definition of Done

- Every script and test that reads Ageben spans from a grammar page reads a tagged span as its letters, and the handoff lists them; a test shows a page with tagged spans in prose, in a table cell, in a heading and in an agent summary reading as the same page untagged.
- The site renders a tagged span as the text of the untagged span, heading permalink labels included.
- `npm run forms -- --tag-fragments` tags each untagged fragment its section's sets decide, else the one form of any set it spells, with a dry run before `--write` that prints each tag by the any-set rule as a `review` line and lists each fragment it leaves with its page.
- The tagger tags no fragment on a page no family file judges.
- Each fragment the tagger leaves is tagged by hand from its sentence, `none` when it names no form, and the handoff gives the count of hand tags per page.
- The build fails a fragment with no tag, a tag that names no member of the inventory, and a fragment whose letters differ from its tag's member's spelling, and its message for an untagged fragment names the tagger and the candidate tags; a test covers each.
- Every fragment on the grammar pages carries a tag, and no page's rendered text changes.
- A trial in a scratch worktree trades two members of a set that tagged fragments on the pages name and runs `npm run retie-docs -- --forms MAP --write`. Under the traded inventory, the engines read every respelled doc example and row witness as the original reads under the default, and the build fails only on checks of the trade itself, each named in the phase report; nothing of it is merged.
- [Retie-safe writing](../../meta/grammar-docs.md#retie-safe-writing) states the fragment rule, the tag and the tagger, and the paragraph above it names the tag beside the comments a retie reads.
- `AGENTS.md` names the tagger where it lists what is never done by hand.
- `npm run build` is clean.
- `npm run verify -- --changed` passes.
