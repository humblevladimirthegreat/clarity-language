---
{
  "epic": "agent-ideas.md",
  "after": [
    "forms-trade-retie-gaps-11"
  ],
  "related": [],
  "effort": "high",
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
Has a family member that only its word shows state that word once, as a slot, and gives every reader the one tag the scope stage writes from it.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `family-member-by-its-word.md`, *A family member told by its word*:

  > **Problem.**
  >
  > A family row lists the members that some rule tells apart. A member that has its own classification key or tag is found by it. A member that only its word shows has neither, so each one has added a field to `MemberRow`, a line that copies it in `memberProfile`, and a reader that knows how to test it:
  >
  > - `856423e98` (scope-model U2): `feeling`, a sake word with its horizon moved mid-word (`isFeelingWord` in `carry.ts`);
  > - `b273d3e2e` (`rulings-claims-hope-should` C1): `roots`, the attitudes about something still open (`openAttitudeRoot`, called from `carry.ts` and `standing.ts`);
  > - `24fe87a44` (`rulings-claims-hope-should` C4): `stanceVowel`, the prescription among the sake words (`pairMember`, called from `scope.ts`, `equal.ts` and `scope-report.ts`).
  >
  > A reader sees only the members whose field it was written for: `isMember` tests `keys` and `feeling`, and takes a member told by `roots` or `stanceVowel` for the whole family. None of the member rows that reach it today is told that way, so nothing is misread yet.
  >
  > **Sketch.**
  >
  > A member states its word once, as a `Slot` (`word: { stanceVowel: … }`, `{ horizon: true }`, `{ roots: […], notEndings: […] }`), the shape other rows already use, and `slotMatches` tests it. The scope stage picks the member when it builds the frame and writes it on the frame. The pair table, carry, standing, the equality check and the scope report then read that one tag, and `isFeelingWord`, `openAttitudeRoot` and the choice in `pairMember` go. What the act word changes (`remarkUnder`) stays a rule of the pair table.
  >
  > `npm run engine-diff -- --diff` should show no changed parse, reading or answer beyond the new tag.

**Cases so far:** three (`feeling`, `roots`, `stanceVowel`), each a field, a copy and a reader of its own. **Cases still open:** `isMember`, which takes a member told by `roots` or `stanceVowel` for the whole family. No sentence shows it yet.

**Open stories it would trim:** none. `simplify-joins-front-joins` edits `src/parse/scope-profiles.ts` too, but has no date, so this story does not wait on it.

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **The general change, or one member at a time.**
   - (a) The general change: `word` as a `Slot` on the member row, tested by `slotMatches`, with one tag on the frame. About two phases.
   - (b) Case by case: the next member told by its word adds a field, a copy and a reader, about half a phase each, and `isMember` stays wrong until a sentence shows it.

   **Class:** autonomous, General fix or case by case. **Confidence:** high.
   **Pick:** (a). Other rows have the shape already, and a reader that was not told of a member misreads it with no error.
2. **Whether readings show the tag.**
   - (a) Every member tag is in the reading.
   - (b) The tag stays in the parse's scope, and the reading keeps the tags it has today.

   **Class:** autonomous, Code shape. **Confidence:** medium.
   **Pick:** (b). A reading changes only when a meaning does, and here none does.

**The change.** `isFeelingWord`, `openAttitudeRoot` and the choice in `pairMember` go. The pair table, carry, standing, the equality check and the scope report read the tag. What the act word changes (`remarkUnder`) stays a rule of the pair table.

**Files:** `src/grammar/types.ts`, `src/parse/scope-rows.ts`, `src/parse/scope-profiles.ts`, `src/parse/carry.ts`, `src/parse/slot-match.ts`, and the tests beside them

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason
- `MemberRow` has one field for a member told by its word, and `feeling`, `roots` and `stanceVowel` are gone from it
- `isMember` tells such a member from its family, in a test for each of the three
- `npm run engine-diff -- --diff` shows no changed parse, reading or answer beyond the new tag
- `npm run round-trip -- --check`
- `npm test`
- `npm run verify -- --changed`

**Audit:** moved to review: its `areas` name only `engine`, which owns none of the five files it lists; `src/grammar/types.ts` and the four under `src/parse/` are `language`'s, and the story changes the exported type `MemberRow` there, a major change by `backlog.md#areas`. Its kind rules and its effort hold.
