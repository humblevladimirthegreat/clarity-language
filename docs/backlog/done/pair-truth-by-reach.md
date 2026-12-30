---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Has the truth check work out what a sentence built from two rules should answer from what each rule's word reaches, stated once per word.

**Why `xhigh`:** a wrong reach makes the check agree with a wrong answer of the solver, and nothing else would see it.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `pair-truth-by-reach.md`, *A pair's truth from what each word reaches*:

  > **Problem.**
  >
  > The truth check counts what a sentence built from two rules should answer. `inside` works the truth out from the shapes of the two patterns, one branch for each kind of pair, and a pair no branch was written for falls to a default that is often too weak. Each story that settled a reading added branches, and the shapes beside them came out wrong later:
  >
  > - `solver-truth-rest` C16 (`2475d7a37`, `1dacd0d0e`, `d99b64f76`): a stance over the list it stands in, before a *because*, and after a denied list of people;
  > - `rulings-lists-before-instead` (`192acbdad`, `74b8b4f09`, `51689b693`, `be473c347`): a list, a denial and *not yet* beside *instead* or a same-role word, for a plain pair only;
  > - `rulings-claims-hope-should` C1 (`8e745fcd3`): a hope over a denied list;
  > - `truth-check-count-lists-and-same-role` C1 (`96ff01b2f`): the 40 sentences the ruling's branches had left out (a second word, a third person, a later sentence).
  >
  > A wrong count costs a full run to find, and a story to tell apart from a fault of the solver.
  >
  > **Sketch.**
  >
  > State once what each rule's word is about, and work out the truth of every pair from that:
  >
  > - the whole claim (a stance, a remark);
  > - the clause, in text order (*never*, *everyone*);
  > - the part it stands on (a denial or a closed list of one role, *almost*);
  > - the first phrase of its chain (*instead*, *before*).
  >
  > A word with the wider reach covers one with the narrower. What a chain or a list then says of its members is the same for any number of them. The rows hold part of this already (`traits.order`, `reads.reach`), and the page of each word states the rest. The count must stay apart from the solver, so it may read the rows but no code of the parser or the solver.
  >
  > The branches go once the new count gives the same answers. `npm run full-check -- --check truth-check` compares all of them in about a minute while the solver's answers are kept.

**Cases so far:** the four stories the idea lists. **Cases still open:** each pair no branch was written for, which falls to a default.

**Open stories it would trim:** none. The five `rulings-*` stories written beside this one add truths of their own: whichever lands second runs the truth check again.

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **The general change, or one shape at a time.**
   - (a) The general change: each word's reach once, and the truth of every pair from the two. About two phases.
   - (b) Case by case: each settled reading adds its branches to `inside`, and the shapes beside them are found wrong later, at a full run and part of a story each.

   **Class:** autonomous, General fix or case by case. **Confidence:** high.
   **Pick:** (a). A count that is wrong hides a wrong answer or sends an owner after a right one.
2. **Where a word's reach is stated for the count.**
   - (a) In the grammar rows, beside the `truth`.
   - (b) In a table of `src/truth-check/`, each line with the page sentence it rests on.

   **Class:** autonomous, Code shape. **Confidence:** medium.
   **Pick:** (b). The rows feed the solver too, so a wrong reach there would make both sides agree on a wrong answer.
3. **What to do where the new count differs from the old.**
   - (a) The page decides, pair by pair: the old branch was wrong, or the table is, or no page settles the pair and it is listed under *questions of reach* as today.
   - (b) Keep the old answer wherever they differ.

   **Class:** autonomous, Following the design. **Confidence:** high.
   **Pick:** (a). Under (b) the branches would stay.

**The change.** The table has the four reaches of the idea. The count reads it and no code of the parser or the solver. The branches of `inside` go once each difference is settled.

**Files:** `src/truth-check/pairs.ts`, a new table beside it, `docs/meta/truth-check.md`, and the tests beside them

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason
- `inside` has no branch for a kind of pair, and each line of the table quotes its page
- `npm run full-check -- --check truth-check` passes, and each pair whose truth changed has the page sentence that settles it
- No pair that was counted before is left out
- `npm run engine-diff -- --diff` shows no changed parse, reading or answer
- `npm run round-trip -- --check`
- `npm test`
- `npm run verify -- --changed`

**Audit:** moved to review: its `areas` name only `engine`, which owns none of the files it lists; `src/truth-check/` and `docs/meta/truth-check.md` are `tooling`'s by `.runner/project.json`, and the story rewrites how the count works there and adds a table to it, a major change by `backlog.md#areas`. Its kind rules and its effort hold.
