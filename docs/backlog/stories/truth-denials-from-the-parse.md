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
    "tooling"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Has the truth check read what a rule's sentence denies from its parse, in place of four patterns over its words.

**Why `xhigh`:** a denial read wrongly makes a wrong right answer, which the truth check then holds the solver to.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `denials-read-from-a-pattern.md`, *What a truth rule denies, read from its parse*:

  > **Problem.**
  >
  > The truth check puts one rule's phrase in a gap of another, and the truth of the pair turns on what the outer rule's sentence denies: a whole clause, its act, or one item. It finds that by matching the rule's pattern with a regular expression, and each new kind of rule with a denial in it has needed one more:
  >
  > - `WHOLE_DENIALS`, the words that deny a clause as a whole (`xul`, `vuorn`), by `pair-truth-by-reach`;
  > - `DENIED_WITH`, a denied act with a word after the join (`vul hual`), by `solver-follow-ups-2027-01-01`;
  > - `DENIED_ACT`, a denied act at the end of a clause after a hinge or after *always*, by the same story;
  > - `ACT_DENIAL`, a word before a clause that denies its act (`xun`), by the same story.
  >
  > Until its case was written, each gave wrong right answers: more than a third of the 106 differences that story settled were a denial the count had not seen.

  > **Sketch.**
  >
  > `truthRules` already has each pattern filled and can parse it. Read from that parse, once per rule, which join denies what: the act, one role, or the clause, and where the clause ends. Then `wordOf`, `inside` and `refusedBy` ask that record, and the four patterns go. A rule with a denial in a new place then needs no line of its own, and `DENIED_WITH` no longer depends on where in the phrase the join stands.
  >
  > The list of every pair with its truth (`pairsOf`) before and after shows what the change moved: it should move nothing that a page does not explain.

**Fixes so far:** `WHOLE_DENIALS`, `DENIED_WITH`, `DENIED_ACT` and `ACT_DENIAL`. **Cases still open:** the next rule with a denial in a new place.

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **Whether `phraseOf` and `itemPlace` move to the record too.**
   - (a) Yes, where they read a fact that the record holds.
   - (b) No: they keep reading the pattern's words.

   **Class:** autonomous, Code shape. **Confidence:** medium.
   **Pick:** (a). Two readers of one fact can differ. What only they read stays with them.
2. **A pair whose truth the change moves.**
   - (a) It stands when a page's sentence explains it, and otherwise the record is wrong and is fixed.
   - (b) The old truth stands as a listed exception.

   **Class:** autonomous, Following the design. **Confidence:** high.
   **Pick:** (a).

**The change.** As the Sketch has it. The list of every pair with its truth is saved before the first edit and compared after the last.

**Files:** `src/truth-check/reach.ts`, `src/truth-check/pairs.ts`, `docs/meta/truth-check.md`, and the tests beside them

## Open decisions

1. **Whether the truth check may read a denial from the parser's tree.** The check finds the solver's wrong answers by working the right one out another way. So `src/truth-check/reach.ts` reads the rows' spellings "and no code of the parser or the solver, so that both cannot share a mistake", and `src/truth-check/pairs.ts` says that no parser has a part in a truth. The solver works from the same parse. Where the parser gives a denial the wrong reach, the solver and the count would then agree on the wrong answer, and the check would say nothing. The price of the four patterns is the other way round: until a pattern is written for a new kind of denial, the check holds the solver to a wrong answer, as in more than a third of the 106 differences that one story settled.
   - (a) One record for each rule, read from its parse. About two phases, once. The comments and `truth-check.md` then say that a fault of the parser in a denial's reach can go unseen.
   - (b) One record for each rule, read from the words of its pattern by one function in `src/truth-check/`, with no code of the parser. The four patterns go, and the check stays apart from the parser.
   - (c) Go on as before, with one more pattern for each new kind of denial.

   **Class:** blocking, Weaker checks.
   **Recommendation (low):** (b). It keeps the check able to catch a wrong answer that a learner would get from a fault of the parser, and still has one place for every denial.
   **Settled by:** whether one function over a pattern's words can tell where a clause ends and what a denial reaches in every rule there is now, without growing into a second parser.

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason.
- The four patterns are gone, and `wordOf`, `inside` and `refusedBy` ask the record.
- A test shows a denial of each kind the record tells apart: a clause, its act, and one role.
- The handoff names each pair whose truth moved, with the page's sentence that explains it, or says that none did.
- `npm run truth-check` lists no wrong answer but one that a moved pair explains.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` shows no change.
- `npm run round-trip -- --check` and `npm test` pass.
- `npm run verify -- --changed` passes.

**Audit:** moved to review: its first settled decision has the truth check read denials from the parse, though `src/truth-check/reach.ts` and `src/truth-check/pairs.ts` keep the parser out of a truth so that the check and the solver cannot share a mistake. That may weaken a check, which is on the always-review list and of the blocking class (`decisions.md#decision-classes`, *Weaker checks*), so the decision now stands under **Open decisions**. Its areas and its effort hold.
