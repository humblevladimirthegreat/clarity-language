---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-no-copied-tables"
  ],
  "related": [
    "forms-drill-moves-by-parts"
  ],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Split on 2026-12-23 from `forms-drill-moves-by-parts`, the second of its three parts. It waits on `forms-no-copied-tables`, which gives the join series the jobs these lists name. It builds toward `forms-from-rows.md#inventories`.

## Problem

Many form tables spell nothing: each member names another set's member through `same`. They come in two kinds, and `same` does not tell them apart:

- **Subsets**, where the job stays the same. They are lists of jobs, which rows and readers test against, yet each gets codes and a drill entry of its own.
  - Of the join series: `parser.BAR_SERIES`, `BINDER_SERIES`, `KIND_SERIES`, `RANK_SERIES`, `SCALE_SERIES`, `SEQUENCE_SERIES`, `STACKED_R_EXEMPT_VOWELS`, and `form.forceVowel`, which the word grammar's generated blocks may read.
  - Of the word endings: `parser.ENDINGS`, `RESPECTIVELY_ENDINGS`.
  - Of the role letters: `parser.JOIN_BY_POS`, `STACKED_JOIN_R_POS`, `WORD_PLURAL_CONSTRUCTIONS`.
  - Of the hooks (`parser.HOOK_EXTRA_NOUN`): `parser.HOOK_FORM_CONSTRUCTIONS`, `EXTRA_NOUN_HOOKS`, `POINT_BACK_HOOKS`, `TIME_HOOKS`. The hooks are made of parts, so several are filters on one part: `POINT_BACK_HOOKS` is the extra-noun hooks on the resume ending, `EXTRA_NOUN_HOOKS` those on the concrete and abstract endings, and `HOOK_FORM_CONSTRUCTIONS` all but those on the named ending.
  - Of `overlay.evidential`: `parser.LIVE_CHANNELS`, `MEMORY_CHANNELS`, `REPORTED_CHANNELS`, one grid of channel by strength.
  - Of the linkers (`parser.LINKER_ENGLISH`): `parser.CLEARING_LINKERS`.
  - Of two sets at once: `parser.DIRECTIVE_ACTS`, four jobs of `closed.stance` and two of `closed.turn`. One `of` cannot state it, so its list names the set with each group of jobs.
- **Shared spellings with a reading of their own**, where the job differs: `parser.STAND_IN_CONSTRUCTIONS` (`that` is the join series' `and`), `JOIN_JOB_STANDALONE` and `HOOK_IN_CLAUSE`. These are real members and stay as they are.

## The change

A table that spells nothing and keeps its base set's jobs becomes a list of jobs, `{ name, of: SET, jobs: [...] }`, or a filter on a part, `{ name, of: SET, where: { ending: "resume" } }`. It holds no codes, has no drill entry, and its readers test the base set's job.

`same` stays on a member whose job differs from its target's. It also stays, with an equal job, where the table is no subset: a table that spells some members itself (`parser.RANGE_MEMBER_CONSTRUCTIONS`, `form.numberEndingMark`), and one that takes part of a word (`parser.LINKER_ENGLISH`, `part: "rootEnding"`).

**The joiner letter.** `cutStartMembers` (`src/forms/drill-sets.ts`) holds the joiner `x` out of the trades of `parser.JOIN_BY_POS`, `STACKED_JOIN_R_POS` and `WORD_PLURAL_CONSTRUCTIONS`, only because the baseline does: every text reads the same when it trades. `form.roleLetter` has no baseline entry. So once the three are lists, `cutStartMembers` goes and no other entry changes.

**Design authority:** none. No spelling, reading, rejection or message changes.

## Definition of Done

- Each form table under *Subsets* is a list of its base set's jobs or a filter on a part, with no codes and no drill entry of its own.
- `npm run grammar-sets` fails a form table whose every member is another set's whole member under the same job, with a test.
- `cutStartMembers` is gone.
- `docs/meta/grammar-tables.md` states the list of jobs and the filter, and when a member is `same`.
- `npm run forms -- --drill --compare` passes, and `src/forms/drill-baseline.json` changes only by the entries of the sets this story turns into lists, by the new entry of `form.roleLetter` (settled by the user, see the open decisions), and where another entry's `madeOf` names or counts one of them; the commit names each set.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.

## Open decisions

1. **How the drill goes on trading the role letters.** The forms drill trades each set's spellings and checks that every example still reads the same. It trades the role letters only through `parser.JOIN_BY_POS`, `parser.STACKED_JOIN_R_POS` and `parser.WORD_PLURAL_CONSTRUCTIONS`, and so does `src/forms/boundary.test.ts`. The story turns all three into lists with no drill entry, so both checks would stop trading role letters. The story says no other baseline entry changes, so it leaves no room for one that takes their place. Two tests would still trade role letters, on sample sentences: `z` with `d` and `b` with `g`. In a trial, since undone, `form.roleLetter` drilled as a set of its own read every one of 8,369 texts the same, with all ten letters traded, `x` included.
   - (a) Drill `form.roleLetter` as a set of its own: add it to `FORM_SETS`, let `closedWordMoves` move the closed words for it, and point the role-letter tests at it. The baseline gains that one entry, which the story's Done item on the baseline would then allow.
   - (b) Keep the story as written: the baseline gains no entry, the role-letter cases in `src/forms/drill.test.ts` and `src/forms/inventory.test.ts` go, and only the two sample trades still cover role letters.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). The epic's goal is a drill that proves each set can be respelled with every example reading as before, and the role letters start nearly every word. Under (b), a later change could make a role letter's respelling alter a reading without the drill showing it, and `forms-drill-moves-by-parts`, which rewrites the drill's move rule next, would have no role-letter result to compare with. It is not high because (a) changes a Done item you set.

   **User decision (2026-12-23):** (a). The epic's goal is a drill that proves each set can be respelled with every example reading as before, and the role letters start nearly every word. Under (b), a later change could make a role letter's respelling alter a reading without the drill showing it, and `forms-drill-moves-by-parts`, which rewrites the drill's move rule next, would have no role-letter result to compare with. It is not high because (a) changes a Done item you set.
