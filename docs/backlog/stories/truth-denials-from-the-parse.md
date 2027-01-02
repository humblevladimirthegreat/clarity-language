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
  "audit": "auto"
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

1. **The general change, or case by case.**
   - (a) One record for each rule, read from its parse. About two phases, once.
   - (b) Go on as before. Each pattern is a small edit, but until it is written the check holds the solver to wrong answers: more than a third of the 106 differences that one story settled were a denial the count had not seen.

   **Class:** autonomous, General fix or case by case. **Confidence:** high.
   **Pick:** (a).
2. **Whether `phraseOf` and `itemPlace` move to the record too.**
   - (a) Yes, where they read a fact that the record holds.
   - (b) No: they keep reading the pattern's words.

   **Class:** autonomous, Code shape. **Confidence:** medium.
   **Pick:** (a). Two readers of one fact can differ. What only they read stays with them.
3. **A pair whose truth the change moves.**
   - (a) It stands when a page's sentence explains it, and otherwise the record is wrong and is fixed.
   - (b) The old truth stands as a listed exception.

   **Class:** autonomous, Following the design. **Confidence:** high.
   **Pick:** (a).

**The change.** As the Sketch has it. The list of every pair with its truth is saved before the first edit and compared after the last.

**Files:** `src/truth-check/reach.ts`, `src/truth-check/pairs.ts`, `docs/meta/truth-check.md`, and the tests beside them

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason.
- The four patterns are gone, and `wordOf`, `inside` and `refusedBy` ask the record.
- A test shows a denial of each kind the record tells apart: a clause, its act, and one role.
- The handoff names each pair whose truth moved, with the page's sentence that explains it, or says that none did.
- `npm run truth-check` lists no wrong answer but one that a moved pair explains.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` shows no change.
- `npm run round-trip -- --check` and `npm test` pass.
- `npm run verify -- --changed` passes.
