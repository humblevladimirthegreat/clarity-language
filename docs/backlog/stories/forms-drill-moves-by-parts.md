---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-composed-members"
  ],
  "related": [
    "forms-vowel-series-codes"
  ],
  "effort": "xhigh",
  "size": 5,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Written on 2026-12-22, split from `forms-composed-members`, on which it waits: once a member names its parts, the drill can move what a trade moves by one rule, and the form tables that spell nothing can say what they are. It builds toward `forms-from-rows.md#drill` and `forms-from-rows.md#inventories`, and the idea `drill-trade-moves-one-word.md`.

## Problem

**The drill moves a part one rule a case.** A trade moves the traded set's members. Every other word that holds a moved part needs a rule of its own. In `src/forms/drill-sets.ts`: `composedMembers` finds composed endings by `member.startsWith(other)` and holds them back; `cutStartMembers` holds back what `dropStart` cut; `closedWordMoves` moves closed words by `word.startsWith(letter)`; `writtenMembers` tells a written member by its having no letter. In `src/forms/drill.ts`: `hookWordMoves`, `recomposedPlaced` and `contentWordSet`. The idea `drill-trade-moves-one-word.md` counts five of these and expects a sixth with the next set.

**28 of the 50 form tables spell nothing.** Each member names another set's member through `same`. They come in two kinds, and `same` does not tell them apart:

- **Subsets**, where the job stays the same: `parser.BAR_SERIES`, `BINDER_SERIES`, `KIND_SERIES`, `RANK_SERIES`, `SCALE_SERIES`, `SEQUENCE_SERIES`, `STACKED_R_EXEMPT_VOWELS`, `ENDINGS`, `RESPECTIVELY_ENDINGS`, `JOIN_BY_POS`, `STACKED_JOIN_R_POS`, `WORD_PLURAL_CONSTRUCTIONS`, `DIRECTIVE_ACTS`, `CLEARING_LINKERS`, the three `*_CHANNELS`, `HOOK_FORM_CONSTRUCTIONS`, `EXTRA_NOUN_HOOKS`, `POINT_BACK_HOOKS` and `TIME_HOOKS`. These are lists of jobs, which rows and readers test against. Each still gets codes, a drill entry and often a second spelling of each job (`rankMore` for `rank/more`). Several are filters on one part once the hooks are made of parts. `POINT_BACK_HOOKS` is the extra-noun hooks on the resume ending, `EXTRA_NOUN_HOOKS` those on the concrete and abstract endings, and `HOOK_FORM_CONSTRUCTIONS` all but those on the named ending. The three channel sets are one grid of channel by strength over `overlay.evidential`.
- **Shared spellings with a reading of their own**, where the job differs: `parser.STAND_IN_CONSTRUCTIONS` (`that` is the join series' `and`), `JOIN_JOB_STANDALONE` and `HOOK_IN_CLAUSE`. These are real members.

**Two tables that copy another.** `parser.JOIN_SERIES_CONSTRUCTIONS` copies `parser.JOIN_SERIES` member for member, only to give camelCase jobs. `parser.JOIN_SERIES` breaks the epic's camelCase rule for jobs (`rank/more`, `in-order`, `and/or`), and `SERIES_SET` in `src/parse/series-jobs.ts` names the copy. `parser.SPAN_ENDPOINT_KIND` spells the glyphs of `form.writtenMarker` (`+`, `#-`, `_-`) a second time, and doubles each job as `…Spoken`. Decision 5 of `forms-from-rows.md#open-decisions` makes the spoken-written twin a member value.

## The change

1. **One drill rule.** A trade of a set moves every member made of its parts, in every set, and every closed word whose parse holds a traded part. The trade still cycles only members that differ in the one job (`forms-from-rows.md#drill`). A member made of parts follows its parts and is never itself in a cycle.
2. **Subsets are lists of jobs.** A table that spells nothing and keeps its base set's jobs becomes `{ name, of: SET, jobs: [...] }`, or a filter on a part (`{ name, of: SET, where: { ending: "resume" } }`). It holds no codes of its own, has no drill entry, and its readers test the base set's job. `same` is kept only for a member whose job differs from the one it names.
3. **No copies.** `parser.JOIN_SERIES` takes camelCase jobs and its copy goes. `parser.SPAN_ENDPOINT_KIND` names the markers by job, and their written and spoken twins come from the marker tables.

**What `forms-composed-members` left (2026-12-23).** `partsOfMember` (`src/forms/tables.ts`) gives a member's parts by job, `partsOf` and `stemParts` (`src/forms/series-parts.ts`) a closed word's by its parse, and `movedFormInventory` spells each member again from its parts, so the one rule has its lookups. Where this changes the text above:

- `dropStart` is gone, a linker being `same` with `part: "rootEnding"`. `cutStartMembers` still holds the joiner letter `x` back, though every text reads the same when it trades, only because the baseline does. It is held back in `parser.JOIN_BY_POS`, `parser.STACKED_JOIN_R_POS` and `parser.WORD_PLURAL_CONSTRUCTIONS`, and with it released their three baseline entries change. All three are subsets, so make them lists of jobs before `cutStartMembers` goes, and the baseline loses their entries and changes no other.
- Two more functions carry a traded part to other words: `closedHookMoves` (`src/forms/drill.ts`) to the closed hooks, and `recomposedPlaced` to the act, stance and polar words. The one rule takes both in.
- `recomposedPlaced` still moves `parser.TIME_JOINS` under a trade of `parser.JOIN_SERIES`, which the time joins do not name as a part: they name `form.vowelSeries`.
- `composedMembers` still holds the composed endings out of the cycle, by their spelling and not by their parts.

**Design authority:** none. No spelling, reading, rejection or message changes, and `npm run engine-diff -- --diff` gives zero differences.

**Why `xhigh`:** the drill is the check every other story of the epic leans on. A move rule that misses a word makes the drill pass on a trade that changes readings, and nothing else would show it.

## Definition of Done

- The drill moves every member made of a traded set's parts, and every closed word whose parse holds one, by one rule.
- `composedMembers`, `cutStartMembers`, `closedWordMoves`, `hookWordMoves`, `recomposedPlaced` and `contentWordSet` are gone, and the idea `drill-trade-moves-one-word.md` is deleted.
- The drill's `writtenMembers` holds members back by the `written` flag of the table that spells them, with no letter test.
- Each form table that spells nothing and keeps its base set's jobs is a list of the base set's jobs or a filter on a part, with no codes and no drill entry of its own.
- `same` remains only on members whose job differs from the member they name, and `npm run grammar-sets` fails a `same` member whose job equals its target's.
- `parser.JOIN_SERIES`' jobs are camelCase, `parser.JOIN_SERIES_CONSTRUCTIONS` is gone, and `npm run grammar-sets` fails a job that is not camelCase.
- `parser.SPAN_ENDPOINT_KIND` names `form.writtenMarker` and `form.numberMarker` members by job, spells no glyph of its own, and has no `…Spoken` job.
- `docs/meta/grammar-tables.md` states the list of jobs and the filter, and what the drill moves along with a traded set.
- `npm run forms -- --drill --compare` passes, and `src/forms/drill-baseline.json` changes only by the sets this story removes, each named in the commit.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
